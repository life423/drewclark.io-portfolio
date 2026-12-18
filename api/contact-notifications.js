const nodemailer = require('nodemailer');
const contactStore = require('./contact-handler');

const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const RETRY_DELAYS = [60000, 300000, 1800000, 21600000];

function createContactNotifications({ store = contactStore, env = process.env,
    createTransport = nodemailer.createTransport, logger = console } = {}) {
    const to = env.CONTACT_EMAIL_TO || 'drew@drewclark.io';
    const from = env.CONTACT_EMAIL_FROM || env.SMTP_USER;
    const port = Number(env.SMTP_PORT || 465);
    const configured = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD &&
        EMAIL.test(to) && EMAIL.test(from || '') && Number.isInteger(port) && port > 0 && port <= 65535);
    let transport;
    let running = false;

    async function flush(messageId) {
        const background = !messageId;
        if (!configured || (background && running)) return;
        if (background) running = true;
        try {
            transport ||= createTransport({
                host: env.SMTP_HOST, port, secure: port === 465, requireTLS: true,
                auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
                connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
                dnsTimeout: 10000, disableFileAccess: true, disableUrlAccess: true,
            });
            for (let index = 0; index < (background ? 5 : 1); index++) {
                const message = await store.claimPendingNotification(messageId);
                if (!message) break;
                const { leaseToken, attempts } = message.notification;
                let notification;
                try {
                    const result = await transport.sendMail({
                        from: { name: 'Drew Clark portfolio', address: from }, to,
                        replyTo: { name: message.name, address: message.email },
                        subject: 'New contact message from drewclark.io',
                        messageId: `<contact-${message.id}@drewclark.io>`,
                        text: [
                            'New contact message from drewclark.io', '',
                            `Name: ${message.name}`, `Email: ${message.email}`,
                            `Received: ${new Date(message.timestamp).toISOString()}`, '',
                            message.message, '', 'Reply to this email to respond to the sender.',
                        ].join('\n'),
                        disableFileAccess: true, disableUrlAccess: true,
                    });
                    if (!result.accepted?.length) throw new Error('Recipient not accepted');
                    notification = { status: 'sent', attempts, sentAt: new Date() };
                } catch {
                    // Keep message bodies, addresses, credentials and SMTP responses out of logs.
                    logger.warn('Contact email delivery failed; the saved message is queued for retry.');
                    const delay = RETRY_DELAYS[Math.min(attempts - 1, RETRY_DELAYS.length - 1)];
                    notification = { status: 'pending', attempts, nextAttemptAt: new Date(Date.now() + delay) };
                }
                await store.finishNotification(message.id, leaseToken, notification);
            }
        } catch {
            logger.error('Contact email queue unavailable; saved messages will be retried.');
        } finally {
            if (background) running = false;
        }
    }

    function start() {
        // New submissions also wake the worker. The interval recovers retries/restarts.
        const timer = setInterval(() => { void flush(); }, 30000);
        timer.unref();
        void flush();
        return () => { clearInterval(timer); transport?.close(); };
    }

    return { isConfigured: () => configured, flush, start };
}

module.exports = { createContactNotifications, ...createContactNotifications() };
