import { createServer, defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import dotenv from 'dotenv'
import { ABOUT_METADATA } from './src/content/about.js'

function aboutPageHtml(html, { markup, year }, styles) {
    const values = {
        description: ABOUT_METADATA.description,
        'og:title': ABOUT_METADATA.title,
        'og:description': ABOUT_METADATA.description,
        'og:url': ABOUT_METADATA.url,
        'og:image': ABOUT_METADATA.image,
        'og:image:alt': ABOUT_METADATA.imageAlt,
        'og:image:width': '800',
        'og:image:height': '800',
        'twitter:title': ABOUT_METADATA.title,
        'twitter:description': ABOUT_METADATA.description,
        'twitter:image': ABOUT_METADATA.image,
    }
    let page = html.replace(/<title>[^<]*<\/title>/, `<title>${ABOUT_METADATA.title}</title>`)
    for (const [name, content] of Object.entries(values)) {
        page = page.replace(new RegExp(`(<meta (?:name|property)="${name}" content=")[^"]*(")`), (_, start, end) => `${start}${content}${end}`)
    }
    page = page.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${ABOUT_METADATA.url}$2`)
        .replace(/<link\b(?=[^>]*rel="preload")(?=[^>]*href="\/assets\/(?:sprout-mobile|portfolio-sprout-wide)\.webp")[^>]*>\s*/g, '')
        .replace('</head>', '<link rel="preload" as="image" href="/images/drew-clark-800.webp" imagesrcset="/images/drew-clark-480.webp 480w, /images/drew-clark-800.webp 800w" imagesizes="(min-width: 60rem) 360px, (min-width: 48rem) 288px, (min-width: 25rem) 360px, calc(100vw - 2rem)" fetchpriority="high" />\n</head>')
    page = page.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, open, source, close) => {
        const data = JSON.parse(source)
        data['@graph'].push({
            '@type': 'AboutPage', '@id': ABOUT_METADATA.url, url: ABOUT_METADATA.url,
            name: ABOUT_METADATA.title, description: ABOUT_METADATA.description,
            mainEntity: { '@id': 'https://drewclark.io/#person' }, primaryImageOfPage: ABOUT_METADATA.image,
        })
        return `${open}${JSON.stringify(data)}${close}`
    })
    if (!page.includes('<div id="root"></div>')) throw new Error('Missing About prerender outlet')
    return page
        .replace('<div id="root"></div>', () => `<div id="root" data-prerendered="about" data-year="${year}">${markup}</div>`)
        // Reserve the navbar's 44px targets + 40px padding before hydration.
        .replace('<html ', '<html style="--site-nav-rest-height:5.25rem" ')
        .replace('</head>', `${styles.map(href => `<link rel="stylesheet" crossorigin href="/${href}">`).join('\n')}\n</head>`)
}

// Load environment variables based on mode
export default defineConfig(({ mode }) => {
    // Load env file based on `mode` in the current directory.
    // Set the third parameter to '' to load all env regardless of the `VITE_` prefix.
    const env = loadEnv(mode, process.cwd(), '')
    
    // Load from dotenv as well (belt and suspenders approach)
    dotenv.config({
        path: path.resolve(process.cwd(), `.env.${mode}`)
    })
    
    console.log(`Building for mode: ${mode}`)
    console.log(`VITE_API_URL: ${env.VITE_API_URL}`)
    
    return {
        root: './src', // if your index.html is in src/
        publicDir: '../public', // Specify the public directory at project root
        base: '/', // Use absolute paths
        server: {
            port: 5173, // Explicit Vite port to avoid conflicts
            host: '0.0.0.0', // Bind to all interfaces instead of just localhost
            proxy: {
                '/api': {
                    target: 'http://localhost:3000',
                    changeOrigin: true
                }
            }
        },
        build: {
            outDir: '../dist', // puts the final build in app/dist
            emptyOutDir: true, // Clean the output directory before build
            assetsInlineLimit: 0, // Don't inline any assets
        },
        plugins: [
            react(),
            {
                name: 'about-page',
                apply: 'build',
                enforce: 'post',
                async generateBundle(_, bundle) {
                    const home = bundle['index.html']
                    if (!home || typeof home.source !== 'string') this.error('Missing index.html for the About page')
                    const aboutChunk = Object.values(bundle).find(file => file.type === 'chunk'
                        && file.facadeModuleId?.replaceAll('\\', '/').endsWith('/pages/AboutPage.jsx'))
                    const styles = [...(aboutChunk?.viteMetadata?.importedCss || [])]
                    if (!styles.length) this.error('Missing About stylesheet for the prerender')
                    // Transform the existing JSX at build time; no browser binary
                    // or production rendering server is required.
                    const renderer = await createServer({
                        configFile: false,
                        root: path.resolve(process.cwd(), 'src'),
                        plugins: [react()],
                        optimizeDeps: { noDiscovery: true, include: [] },
                        server: { middlewareMode: true, hmr: false },
                        appType: 'custom',
                    })
                    try {
                        const { renderAbout } = await renderer.ssrLoadModule('/entry-prerender.jsx')
                        const rendered = renderAbout()
                        if (!rendered.markup.includes('id="about-title"')) this.error('About prerender did not produce its content')
                        this.emitFile({ type: 'asset', fileName: 'about/index.html', source: aboutPageHtml(home.source, rendered, styles) })
                    } finally {
                        await renderer.close()
                    }
                },
            },
            {
                name: 'html-transform',
                transformIndexHtml(html) {
                    // Ensure the title is preserved
                    if (html.indexOf('<title>My App</title>') !== -1) {
                        html = html.replace('<title>My App</title>', '<title>drewclark.io</title>');
                    }
                    
                    return html;
                }
            }
        ],
    // Make all env variables available in Vite under import.meta.env
    define: {
        // Properly define for import.meta.env access
        'import.meta.env.VITE_API_URL': JSON.stringify(env.VITE_API_URL || '/api/askGPT'),
        'import.meta.env.MODE': JSON.stringify(mode),
        // Keep backward compatibility with process.env if needed
        'process.env.VITE_API_URL': JSON.stringify(env.VITE_API_URL || '/api/askGPT'),
        'process.env.VITE_NODE_ENV': JSON.stringify(env.VITE_NODE_ENV)
    }
    }
})
