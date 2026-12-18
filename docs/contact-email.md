# Contact email notifications

## User direction and current status

The user requested a separate personal About page using their supplied portrait,
and email whenever someone contacts them through the site. They confirmed the
destination is `drew@drewclark.io`. The public MX records point to Google mail.

The About page and notification implementation are on `codex/about-contact-email`.
The user created a Google app password named `Portfolio Contact`. It is saved in
the ignored local server configuration and GitHub's `CONTACT_SMTP_PASSWORD`
deployment secret. The credential is never committed or displayed in logs.

Google SMTP authentication was verified. A test sent through the running local
contact endpoint was marked sent on its first attempt and found in the confirmed
recipient's Gmail inbox. The test is labeled `Portfolio email setup test`; no
visitor contact information was used. Hosted rollout must also check the deployed
version, configured health state and receipt of a fresh production-form test.

## Setup

Local `.env` has the Google SMTP settings and the user-created app password.
For a fresh installation, use the mailbox's Google app password if the account permits
it, or the credentials of an existing transactional SMTP service. Do not use a
normal Google account password or paste secrets into chat.

- `SMTP_HOST`: `smtp.gmail.com` for Google mail.
- `SMTP_PORT`: `465` for implicit TLS or `587` for required STARTTLS.
- `SMTP_USER`: the authenticated mailbox or provider username.
- `SMTP_PASSWORD`: the app password/provider credential, server-side only.
- `CONTACT_EMAIL_FROM`: an address the provider permits this account to send as.
- `CONTACT_EMAIL_TO`: defaults to the confirmed `drew@drewclark.io` recipient.

Restart the local API after changing `.env`. For production, put the credential
in GitHub's `CONTACT_SMTP_PASSWORD` repository secret; the deployment workflow
copies it to an Azure secret and sets only a secret reference in the app's
environment. Optional repository variables `CONTACT_SMTP_HOST`,
`CONTACT_SMTP_PORT`, `CONTACT_SMTP_USER` and `CONTACT_EMAIL_FROM` override the
Google defaults. Missing credentials do not disable contact storage. The health
endpoint reports mail as unconfigured, and new notifications remain queued.

Official setup references: [Google SMTP](https://developers.google.com/workspace/gmail/imap/imap-smtp),
[Google app passwords](https://support.google.com/accounts/answer/185833),
[Nodemailer SMTP transport](https://nodemailer.com/smtp).

## Delivery behavior

- Validation, honeypot and existing rate limits run before anything is stored.
  Honeypot and invalid requests never generate an email.
- The contact document and its pending notification are inserted together.
  Previous messages without a notification are not sent retroactively.
- Each request attempts its new notification before responding. SMTP failures
  still return contact success because the visitor's message is saved; they
  do not encourage duplicate submissions or discard the message.
- Failed notifications retry after 1 minute, 5 minutes, 30 minutes, then every
  6 hours while an app instance runs. Startup also recovers pending work.
- The current Azure app can scale to zero. While stopped, retries wait for a
  later wake-up; this implementation does not change hosting costs or promise
  a continuously running scheduler. A scheduled worker would be needed for
  guaranteed retry timing without traffic.
- MongoDB atomically claims each message with a two-minute lease. A crashed
  process's lease can be recovered; stale workers cannot overwrite another
  lease's result. Local JSON storage is for one development process only.
- Delivery is at least once. If a mail server accepts a message but its reply
  is lost, retrying can produce a duplicate. A stable Message-ID helps identify
  such copies but does not establish exactly-once delivery.
- Notifications use a fixed subject and configured sender/recipient. The
  visitor becomes Reply-To. Message content is plain text, TLS is required,
  and SMTP diagnostics, credentials and contact text stay out of logs.
- The admin inbox shows pending/sent status. Sent means the SMTP server accepted
  the recipient; inbox receipt, spam filtering and bounces require provider or
  mailbox verification.

## Verification

`node --test tests/contact-notifications.test.cjs` passes eight cases covering
storage-before-success, invalid/spam rejection, safe MIME headers, fixed
recipient/sender, overlapping workers, retry persistence, abandoned-lease
recovery, recipient rejection, unconfigured delivery, immediate delivery of a
new message, and preservation of old messages. These use isolated temporary
storage and simulated SMTP responses. The automated tests send no real email and
do not exercise a live MongoDB. Separately, real Google SMTP authentication,
the local form's notification status and actual receipt in `drew@drewclark.io`
were checked as described above.

The production build and 90 existing About/header Chrome/Edge/WebKit browser
cases passed after integration. After strengthening the email action, the build
and all 21 About cases passed again; the header-only rules were unchanged.
The rendered local page was inspected at 390x844, 768x1024 and 1440x1000; portrait,
native About navigation, Contact opening/initial focus and Escape closing were
checked. The closed phone menu's React 18 `inert` attribute was corrected to a
string after a development-browser warning revealed the boolean was ignored.

Conservative design-review heuristics: usability 9, hierarchy 9, consistency 9,
responsiveness 9, feedback 9, accessibility 8, performance 8. Priorities are the
older contact dialog's full keyboard focus trapping/restoration and physical
screen-reader checks, then production performance measurements. No complete
WCAG or field Core Web Vitals claim is made from the scoped checks.
