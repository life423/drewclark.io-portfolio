const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const nodemailer = require('nodemailer');

const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-contact-test-'));
process.env.CONTACT_DATA_DIR = directory;
process.env.MONGODB_URI = '';
const store = require('../api/contact-handler');
const { createContactNotifications } = require('../api/contact-notifications');
const file = path.join(directory, 'messages.json');
const env = { SMTP_HOST: 'smtp.example.com', SMTP_PORT: '587', SMTP_USER: 'site@example.com',
    SMTP_PASSWORD: 'fixture-password', CONTACT_EMAIL_TO: 'drew@example.com' };
const logger = { warn() {}, error() {} };
const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
const write = messages => fs.writeFileSync(file, JSON.stringify(messages));
test.beforeEach(() => write([]));
test.after(() => fs.rmSync(directory, { recursive: true, force: true }));

test('unconfigured email preserves queued messages without claiming or sending them', async () => {
    const message = await store.addMessage('Visitor', 'visitor@example.com', 'A project question');
    let created = false;
    const notifications = createContactNotifications({ store, env: {}, logger,
        createTransport: () => { created = true; } });
    await notifications.flush();
    assert.equal(notifications.isConfigured(), false);
    assert.equal(created, false);
    assert.equal(read()[0].id, message.id);
    assert.equal(read()[0].notification.attempts, 0);
    assert.equal(read()[0].notification.status, 'pending');
});

test('overlapping workers claim only once and use a fixed recipient, sender and safe MIME headers', async () => {
    await store.addMessage('Visitor\r\nBcc: attacker@example.com', 'visitor@example.com',
        '<script>alert(1)</script>\nMy project needs help.');
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    let sends = 0;
    let mime;
    let options;
    const createTransport = settings => {
        options = settings;
        return { async sendMail(message) {
            sends++;
            await gate;
            const result = await nodemailer.createTransport({ streamTransport: true, buffer: true }).sendMail(message);
            mime = result.message.toString();
            return { accepted: [env.CONTACT_EMAIL_TO] };
        } };
    };
    const first = createContactNotifications({ store, env, logger, createTransport });
    const second = createContactNotifications({ store, env, logger, createTransport });
    const processing = first.flush();
    await second.flush();
    await first.flush();
    assert.equal(sends, 1);
    release();
    await processing;
    assert.equal(options.requireTLS, true);
    assert.equal(options.secure, false);
    assert.equal(options.auth.user, env.SMTP_USER);
    const headers = mime.split('\r\n\r\n')[0].replace(/\r\n[ \t]+/g, ' ');
    assert.match(headers, /To: drew@example.com/);
    assert.match(headers, /From: Drew Clark portfolio <site@example.com>/);
    assert.match(headers, /Reply-To: .*<visitor@example.com>/);
    assert.doesNotMatch(headers, /^Bcc:/mi);
    assert.match(headers, /Content-Type: text\/plain/);
    assert.equal(read()[0].notification.status, 'sent');
    await second.flush();
    assert.equal(sends, 1);
});

test('failed sends survive restart and retry later without losing the contact message', async () => {
    await store.addMessage('Visitor', 'visitor@example.com', 'Please help with my project.');
    let sends = 0;
    const failing = createContactNotifications({ store, env, logger,
        createTransport: () => ({ sendMail: async () => { sends++; throw new Error('SMTP unavailable'); } }) });
    await failing.flush();
    const saved = read();
    assert.equal(saved[0].message, 'Please help with my project.');
    assert.equal(saved[0].notification.status, 'pending');
    assert.equal(saved[0].notification.attempts, 1);
    assert.ok(new Date(saved[0].notification.nextAttemptAt) > new Date());
    await failing.flush();
    assert.equal(sends, 1);
    // Advance the persisted job's due time, then construct a fresh worker.
    saved[0].notification.nextAttemptAt = new Date(0).toISOString();
    write(saved);
    const restarted = createContactNotifications({ store, env, logger,
        createTransport: () => ({ sendMail: async () => { sends++; return { accepted: [env.CONTACT_EMAIL_TO] }; } }) });
    await restarted.flush();
    assert.equal(sends, 2);
    assert.equal(read()[0].notification.status, 'sent');
    assert.equal(read()[0].notification.attempts, 2);
});

test('expired leases recover abandoned messages and reject stale worker updates', async () => {
    const message = await store.addMessage('Visitor', 'visitor@example.com', 'Hello');
    const first = await store.claimPendingNotification();
    assert.equal(await store.claimPendingNotification(), null);
    const saved = read();
    saved[0].notification.leaseUntil = new Date(0).toISOString();
    write(saved);
    const recovered = await store.claimPendingNotification();
    assert.equal(recovered.id, message.id);
    assert.notEqual(recovered.notification.leaseToken, first.notification.leaseToken);
    assert.equal(await store.finishNotification(message.id, first.notification.leaseToken, { status: 'sent' }), false);
    assert.equal(await store.finishNotification(message.id, recovered.notification.leaseToken, { status: 'sent', attempts: 2 }), true);
});

test('a provider that accepts no recipients leaves the notification queued', async () => {
    await store.addMessage('Visitor', 'visitor@example.com', 'Hello');
    const notifications = createContactNotifications({ store, env, logger,
        createTransport: () => ({ sendMail: async () => ({ accepted: [], rejected: [env.CONTACT_EMAIL_TO] }) }) });
    await notifications.flush();
    assert.equal(read()[0].notification.status, 'pending');
});

test('the contact endpoint stores valid submissions before success and ignores spam and invalid data', async t => {
    const express = require('express');
    const app = express();
    app.use(express.json());
    app.use('/api', require('../api/routes'));
    const server = app.listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    t.after(() => { server.closeAllConnections(); server.close(); });
    const endpoint = `http://127.0.0.1:${server.address().port}/api/contact`;
    const post = body => fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    assert.equal((await post({ name: 'Visitor', email: 'invalid', message: 'Hello' })).status, 400);
    assert.equal((await post({ website: 'spam', name: 'Bot', email: 'bot@example.com', message: 'Spam' })).status, 200);
    assert.deepEqual(read(), []);
    const response = await post({ name: ' Visitor ', email: 'visitor@example.com', message: ' A hiring question ' });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { success: true });
    assert.equal(read().length, 1);
    assert.equal(read()[0].message, 'A hiring question');
    assert.equal(read()[0].notification.status, 'pending');
});

test('older saved messages are not emailed retroactively', async () => {
    write([{ id: 'old', name: 'Earlier visitor', email: 'earlier@example.com', message: 'Old message' }]);
    assert.equal(await store.claimPendingNotification(), null);
});

test('a new submission can be delivered immediately while older messages remain queued', async () => {
    const older = await store.addMessage('Earlier visitor', 'earlier@example.com', 'Earlier question');
    const current = await store.addMessage('Current visitor', 'current@example.com', 'New question');
    let recipient;
    const notifications = createContactNotifications({ store, env, logger,
        createTransport: () => ({ sendMail: async message => {
            recipient = message.replyTo.address;
            return { accepted: [env.CONTACT_EMAIL_TO] };
        } }) });
    await notifications.flush(current.id);
    assert.equal(recipient, 'current@example.com');
    assert.equal(read().find(message => message.id === older.id).notification.status, 'pending');
    assert.equal(read().find(message => message.id === current.id).notification.status, 'sent');
});
