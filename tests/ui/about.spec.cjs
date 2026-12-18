/* global document, innerWidth, getComputedStyle, DOMParser */
const { test, expect } = require('@playwright/test');
const { URL } = require('node:url');
const projects = require('../../app/src/data/projects.json');

const portrait = page => page.getByRole('img', { name: /Drew Clark/ });
const siteNav = page => page.getByRole('navigation').first();

async function aboutReady(page, path = '/about/') {
    const response = await page.goto(path);
    // Firefox can expose a valid 304 when revalidating the cached About document.
    // The rendered-content checks below still verify that the page really loaded.
    expect([200, 304], 'About should load or revalidate its cached document').toContain(response.status());
    await expect(page.locator('#root')).toHaveAttribute('data-ready', 'true');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Drew');
    await expect(page.locator('#hero-cta')).toHaveCount(0);
    await expect(page.locator('.work-studio-overview')).toHaveCount(0);
}

async function homeReady(page) {
    // The hero correctly fades out once an incoming #projects link lands below it.
    if (new URL(page.url()).hash !== '#projects') await expect(page.locator('#hero-cta')).toHaveClass(/pe-visible/);
    await expect(page.getByRole('heading', { name: 'My Portfolio Projects', exact: true })).toBeVisible();
}

async function noOverflow(page) {
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

test('About has a direct address and native navigation survives refresh, history and Home links', async ({ page, context }) => {
    const errors = [];
    const onError = error => errors.push(error.message);
    const onConsole = message => { if (message.type() === 'error') errors.push(message.text()); };
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await homeReady(page);
    const aboutLink = siteNav(page).getByRole('link', { name: 'About', exact: true });
    await expect(aboutLink).toHaveAttribute('href', '/about/');
    // The complete styled page must remain readable before its JS arrives.
    // Once released, React must reuse the prerendered heading, not replace it.
    let releaseModule;
    const moduleGate = new Promise(resolve => { releaseModule = resolve; });
    const modulePattern = /\/assets\/AboutPage-[^/]+\.js$/;
    await page.route(modulePattern, async route => { await moduleGate; await route.continue(); });
    let staticHeading;
    try {
        await aboutLink.click({ noWaitAfter: true });
        const heading = page.locator('#about-title');
        await expect(heading).toBeVisible();
        staticHeading = await heading.elementHandle();
        page.on('pageerror', onError);
        page.on('console', onConsole);
        await expect(page.locator('.about-story')).toContainText('I’m happiest somewhere');
        await expect(page.locator('.about-story')).toHaveCSS('font-size', '18px');
        await expect(page.getByRole('link', { name: 'Say hello by email', exact: true })).toHaveAttribute('href', 'mailto:drew@drewclark.io');
        await expect(page.getByRole('status')).toHaveCount(0);
        await expect(siteNav(page).getByRole('link', { name: 'Home', exact: true })).toBeVisible();
        await expect.poll(() => page.getByRole('contentinfo').evaluate(node =>
            node.getBoundingClientRect().top - document.documentElement.clientHeight)).toBeGreaterThanOrEqual(-1);
        // Starting hydration after a reader has scrolled must still reuse the
        // same HTML rather than produce a server/client navbar mismatch.
        await page.locator('.about-actions').scrollIntoViewIfNeeded();
    } finally {
        releaseModule();
    }
    await expect(page).toHaveURL(/\/about\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Drew');
    await expect(siteNav(page).getByRole('link', { name: 'About', exact: true })).toHaveAttribute('aria-current', 'page');
    await expect(portrait(page)).toBeVisible();
    await expect(page.locator('#root')).toHaveAttribute('data-ready', 'true');
    await siteNav(page).getByRole('button', { name: 'Contact', exact: true }).click();
    const contact = page.getByRole('dialog', { name: 'Get in Touch', exact: true });
    await expect(contact).toBeVisible();
    expect(await staticHeading.evaluate(node => node.isConnected)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(contact).toBeHidden();
    expect(errors).toEqual([]);
    page.off('pageerror', onError);
    page.off('console', onConsole);
    expect(context.pages()).toHaveLength(1);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Drew');
    await page.goBack();
    await homeReady(page);
    await page.goForward();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Drew');
    await siteNav(page).getByRole('link', { name: 'Home', exact: true }).click();
    expect(new URL(page.url()).pathname).toBe('/');
    await homeReady(page);
    await aboutReady(page, '/about');
    await expect(page).toHaveURL(/\/about\/?$/);
    await siteNav(page).getByRole('link', { name: 'DC', exact: true }).click();
    expect(new URL(page.url()).pathname).toBe('/');
    await homeReady(page);
});

test('About serves the complete styled biography and native links without JavaScript', async ({ browser, baseURL }, info) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
    try {
        const page = await context.newPage();
        // Fetch the raw response independently of browser revalidation: Firefox
        // can report 304 documents whose cached body Playwright cannot expose.
        const rawResponse = await context.request.get('/about/');
        expect(rawResponse.ok()).toBe(true);
        const html = await rawResponse.text();
        expect(html).toContain('data-prerendered="about"');
        expect(html).toContain('I’m happiest somewhere');
        expect(html).toContain('mailto:drew@drewclark.io');
        for (const [width, height] of [[390, 844], [768, 1024], [1440, 900]]) {
            await page.setViewportSize({ width, height });
            const response = await page.goto('/about/');
            expect([200, 304]).toContain(response.status());
            await expect(page.locator('#about-title')).toHaveText('Hi, I’m Drew.');
            await expect(page.locator('.about-story p')).toHaveCount(3);
            await expect(page.locator('.about-story')).toHaveCSS('font-size', '18px');
            await expect(page.locator('.about-lede strong')).toHaveCSS('color', 'rgb(167, 243, 208)');
            await expect(page.getByRole('link', { name: 'Explore my projects', exact: true })).toHaveAttribute('href', '/#projects');
            await expect(page.getByRole('link', { name: 'Say hello by email', exact: true })).toHaveAttribute('href', 'mailto:drew@drewclark.io');
            await expect(siteNav(page).getByRole('link', { name: 'DC', exact: true })).toHaveAttribute('href', '/');
            await expect(portrait(page)).toBeVisible();
            await expect.poll(() => portrait(page).evaluate(node => node.complete && node.naturalWidth > 0)).toBe(true);
            const clearance = await page.locator('.about-eyebrow').evaluate(node =>
                node.getBoundingClientRect().top - document.querySelector('header nav').getBoundingClientRect().bottom);
            expect(clearance).toBeGreaterThanOrEqual(0);
            await noOverflow(page);
            await page.screenshot({ path: info.outputPath(`prerender-nojs-${width}.png`) });
        }
    } finally {
        await context.close();
    }
});

test('About hydrates an older build year without replacing the page', async ({ page }) => {
    const currentYear = new Date().getFullYear();
    const buildYear = currentYear - 1;
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.route('**/about/', async route => {
        const response = await route.fetch();
        const body = (await response.text())
            .replace(/data-year="\d{4}"/, `data-year="${buildYear}"`)
            .replace(/© <!-- -->\d{4}<!-- --> Drew Clark/, `© <!-- -->${buildYear}<!-- --> Drew Clark`);
        await route.fulfill({ response, body });
    });
    await aboutReady(page);
    await expect(page.locator('#root')).toHaveAttribute('data-year', String(buildYear));
    await expect(page.getByRole('contentinfo')).toContainText(`© ${currentYear} Drew Clark`);
    expect(errors).toEqual([]);
});

test('admin routes retain their separate client-rendered sign-in screen', async ({ page }) => {
    await page.route('**/api/admin/session', route => route.fulfill({ json: { authenticated: false } }));
    for (const path of ['/admin', '/admin-messages']) {
        await page.goto(path);
        await expect(page.getByRole('heading', { name: 'Admin sign in', exact: true })).toBeVisible();
        await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
        await expect(page.locator('#about-title')).toHaveCount(0);
        await expect(page.locator('#root')).not.toHaveAttribute('data-prerendered', 'about');
    }
});

test('the phone menu exposes Home, About and Blog as independent comfortable links', async ({ page, context }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await context.route('https://blog.drewclark.io/**', route => route.fulfill({
        contentType: 'text/html', body: '<!doctype html><title>Blog destination fixture</title>',
    }));
    await aboutReady(page);
    const menuButton = page.getByRole('button', { name: 'Open Menu', exact: true });
    await menuButton.click();
    const menu = page.getByRole('dialog', { name: 'Navigation Menu', exact: true });
    for (const name of ['Home', 'About', 'Blog']) {
        const link = menu.getByRole('link', { name, exact: true });
        await expect(link).toBeInViewport();
        const bounds = await link.boundingBox();
        expect(bounds.width).toBeGreaterThanOrEqual(44);
        expect(bounds.height).toBeGreaterThanOrEqual(44);
    }
    await expect(menu.getByRole('link', { name: 'About', exact: true })).toHaveAttribute('aria-current', 'page');
    const blog = menu.getByRole('link', { name: 'Blog', exact: true });
    await expect(blog).toHaveAttribute('href', 'https://blog.drewclark.io');
    await expect(blog).toHaveAttribute('target', '_blank');
    const popupPromise = page.waitForEvent('popup');
    await blog.click();
    const popup = await popupPromise;
    await expect(popup).toHaveURL(/^https:\/\/blog\.drewclark\.io\/?$/);
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/\/about\/$/);
    await popup.close();

    await menuButton.click();
    await menu.getByRole('link', { name: 'Home', exact: true }).click();
    await homeReady(page);
    await expect(menu).toBeHidden();
    await menuButton.click();
    await menu.getByRole('link', { name: 'About', exact: true }).click();
    await expect(page).toHaveURL(/\/about\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Drew');
    await expect(menu).toBeHidden();
    const questions = [];
    await page.route('**/api/askGPT', route => {
        questions.push(route.request().postDataJSON());
        return route.fulfill({ json: { answer: 'Portfolio fixture: React and Vite.', sources: [] } });
    });
    await menuButton.click();
    await menu.getByRole('button', { name: /How was this site built\?/ }).click();
    await expect(page).toHaveURL(/\/#projects$/);
    await expect(page.getByText('Portfolio fixture: React and Vite.', { exact: true })).toBeVisible();
    expect(questions.map(body => body.question)).toEqual(['How was this site built?']);
    expect(questions[0]).not.toHaveProperty('projectId');
    await expect(page.locator('#project-chat textarea')).toBeVisible();
    await noOverflow(page);
});

test('About remains readable with a reserved portrait at phone, tablet, desktop and enlarged text', async ({ page }, info) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1440, 900], [1440, 1400]]) {
        await page.setViewportSize({ width, height });
        await aboutReady(page);
        await page.evaluate(() => document.fonts.ready);
        const image = portrait(page);
        await expect.poll(() => image.evaluate(node => node.complete && node.naturalWidth > 0)).toBe(true);
        await expect(image).toHaveAttribute('width', '800');
        await expect(image).toHaveAttribute('height', '800');
        const geometry = await image.boundingBox();
        expect(Math.abs(geometry.width - geometry.height)).toBeLessThan(1);
        const headingClearance = await page.getByRole('heading', { level: 1 }).evaluate(node =>
            node.getBoundingClientRect().top - document.querySelector('header nav').getBoundingClientRect().bottom);
        expect(headingClearance).toBeGreaterThanOrEqual(0);
        if (width >= 768) {
            const alignment = await page.locator('.about-portrait').evaluate((node, viewportWidth) => {
                const photo = node.getBoundingClientRect();
                const top = document.querySelector(viewportWidth >= 960 ? '.about-intro' : '.about-story').getBoundingClientRect();
                const bottom = document.querySelector(viewportWidth >= 960 ? '.about-contact' : '.about-story').getBoundingClientRect();
                return Math.abs(photo.top + photo.height / 2 - (top.top + bottom.bottom) / 2);
            }, width);
            expect(alignment).toBeLessThan(2);
            for (const name of ['Home', 'About', 'Blog', 'GitHub']) {
                const target = await siteNav(page).getByRole('link', { name, exact: true }).boundingBox();
                expect(target.width).toBeGreaterThanOrEqual(44);
                expect(target.height).toBeGreaterThanOrEqual(44);
            }
            const contact = await siteNav(page).getByRole('button', { name: 'Contact', exact: true }).boundingBox();
            expect(contact.width).toBeGreaterThanOrEqual(44);
            expect(contact.height).toBeGreaterThanOrEqual(44);
            const about = siteNav(page).getByRole('link', { name: 'About', exact: true });
            await about.focus();
            await expect(about).toBeFocused();
            expect(await about.evaluate(node => getComputedStyle(node).outlineStyle)).toBe('solid');
        }
        for (const link of await page.locator('.about-actions a').all()) {
            const bounds = await link.boundingBox();
            expect(bounds.height).toBeGreaterThanOrEqual(44);
            expect(bounds.width).toBeGreaterThanOrEqual(44);
        }
        expect(await page.locator('body').evaluate(node => getComputedStyle(node).fontFamily)).toContain('Lato');
        if (height === 1400) await expect(page.locator('#content')).toHaveCSS('background-color', 'rgb(24, 24, 27)');
        expect(await page.locator('#content').evaluate(node => node.getAnimations({ subtree: true })
            .some(animation => animation.effect.getTiming().iterations === Infinity))).toBe(false);
        await noOverflow(page);
        await page.screenshot({ path: info.outputPath(`about-${width}${height === 1400 ? '-tall' : ''}.png`) });
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await aboutReady(page);
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect.poll(() => page.getByRole('heading', { level: 1 }).evaluate(node =>
        node.getBoundingClientRect().top - document.querySelector('header nav').getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(0);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.screenshot({ path: info.outputPath('about-390-text-200-top.png') });
    await page.getByRole('link', { name: 'Explore my projects', exact: true }).scrollIntoViewIfNeeded();
    await expect(page.getByRole('link', { name: 'Explore my projects', exact: true })).toBeInViewport();
    await page.screenshot({ path: info.outputPath('about-390-text-200.png') });
    expect(errors).toEqual([]);
});

test('Contact remains available on About without submitting a message', async ({ page }) => {
    let submissions = 0;
    await page.route('**/api/contact', route => { submissions++; return route.abort(); });
    await page.setViewportSize({ width: 1440, height: 900 });
    await aboutReady(page);
    await siteNav(page).getByRole('button', { name: 'Contact', exact: true }).press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Get in Touch', exact: true });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByPlaceholder('Your name')).toBeFocused();
    await expect(dialog.getByRole('button', { name: 'Send Message', exact: true })).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/about\/$/);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Open Menu', exact: true }).click();
    await page.getByRole('dialog', { name: 'Navigation Menu', exact: true }).getByRole('button', { name: 'Get in touch', exact: true }).click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByPlaceholder('Your name')).toBeFocused();
    await dialog.getByRole('button', { name: 'Close Modal', exact: true }).click();
    await expect(dialog).toBeHidden();
    expect(submissions).toBe(0);
});

test('the work link reaches the homepage gallery and existing project navigation still works', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await aboutReady(page);
    await expect(page.getByRole('link', { name: 'Say hello by email', exact: true })).toHaveAttribute('href', 'mailto:drew@drewclark.io');
    await page.getByRole('link', { name: 'Explore my projects', exact: true }).click();
    await expect(page).toHaveURL(/\/#projects$/);
    await homeReady(page);
    const section = page.getByRole('heading', { name: 'My Portfolio Projects', exact: true });
    await expect.poll(() => section.evaluate(node => {
        const nav = document.querySelector('header nav').getBoundingClientRect(), heading = node.getBoundingClientRect();
        return heading.top >= nav.bottom && heading.top < nav.bottom + 200;
    })).toBe(true);
    await page.getByRole('button', { name: 'Read case study: ' + projects[0].title, exact: true }).click();
    await expect(page.getByRole('heading', { name: projects[0].title, level: 2, exact: true })).toBeVisible();
    await page.getByRole('button', { name: /^Next project:/ }).click();
    await expect(page.getByRole('heading', { name: projects[1].title, level: 2, exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'All projects', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Read case study: ' + projects[1].title, exact: true })).toBeFocused();
    await siteNav(page).getByRole('link', { name: 'About', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Drew');
    await noOverflow(page);
});

test('the direct About response has its own metadata and lightweight responsive portrait assets', async ({ page, request }) => {
    await aboutReady(page);
    const response = await request.get('/about/');
    expect(response.ok()).toBe(true);
    const metadata = await page.evaluate(html => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const meta = name => doc.querySelector(`meta[property="${name}"],meta[name="${name}"]`)?.content;
        return {
            title: doc.title, canonical: doc.querySelector('link[rel=canonical]')?.getAttribute('href'),
            description: meta('description'), ogTitle: meta('og:title'), ogImage: meta('og:image'),
            ogUrl: meta('og:url'),
            imagePreloads: [...doc.querySelectorAll('link[rel=preload][as=image]')]
                .map(node => ({ href: node.getAttribute('href') || '', srcset: node.getAttribute('imagesrcset') || '' })),
        };
    }, await response.text());
    expect(metadata.title).toMatch(/About.*Drew Clark|Drew Clark.*About/);
    expect(metadata.canonical).toBe('https://drewclark.io/about/');
    expect(metadata.ogUrl).toBe(metadata.canonical);
    expect(metadata.description.length).toBeGreaterThan(40);
    expect(metadata.ogTitle).toMatch(/About.*Drew Clark|Drew Clark.*About/);
    expect(metadata.ogImage).toMatch(/^https:\/\/drewclark\.io\/images\/drew-clark-800\.webp$/);
    expect(metadata.imagePreloads.some(link => (link.href + link.srcset).includes('drew-clark'))).toBe(true);
    expect(metadata.imagePreloads.every(link => !/sprout|portfolio-sprout/i.test(link.href + link.srcset))).toBe(true);
    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.ok()).toBe(true);
    expect(await sitemap.text()).toContain('<loc>https://drewclark.io/about/</loc>');

    const candidates = (await portrait(page).getAttribute('srcset')).split(',').map(value => value.trim().split(/\s+/));
    expect(candidates.map(([, width]) => width)).toEqual(['480w', '800w']);
    for (const [url] of candidates) {
        const image = await request.get(url);
        expect(image.ok()).toBe(true);
        expect(image.headers()['content-type']).toContain('image/webp');
        expect((await image.body()).length).toBeLessThanOrEqual(42 * 1024);
    }
});

test('a missing portrait keeps the reading layout and next actions usable', async ({ page, browser, baseURL }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await aboutReady(page);
    await expect.poll(() => portrait(page).evaluate(node => node.complete && node.naturalWidth > 0)).toBe(true);
    const reserved = await page.locator('.about-portrait').boundingBox();
    // Install the failure before the first preload in a fresh context. WebKit
    // can reuse a decoded portrait on reload even after routing is installed.
    const blockedContext = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    try {
        let blocked = 0;
        await blockedContext.route('**/images/drew-clark-*.webp', route => { blocked++; return route.abort(); });
        const unavailablePage = await blockedContext.newPage();
        await aboutReady(unavailablePage);
        await expect.poll(() => blocked).toBeGreaterThan(0);
        await expect.poll(() => portrait(unavailablePage).evaluate(node => node.complete && node.naturalWidth === 0)).toBe(true);
        const unavailable = await unavailablePage.locator('.about-portrait').boundingBox();
        expect(Math.abs(unavailable.width - reserved.width)).toBeLessThan(1);
        expect(Math.abs(unavailable.height - reserved.height)).toBeLessThan(1);
        await expect(unavailablePage.locator('.about-story')).toBeVisible();
        const work = unavailablePage.getByRole('link', { name: 'Explore my projects', exact: true });
        await work.scrollIntoViewIfNeeded();
        await expect(work).toBeInViewport();
        await expect(unavailablePage.getByRole('link', { name: 'Say hello by email', exact: true })).toHaveAttribute('href', 'mailto:drew@drewclark.io');
        await noOverflow(unavailablePage);
    } finally {
        await blockedContext.close();
    }
});
