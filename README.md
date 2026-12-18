# drewclark.io

Source for [drewclark.io](https://drewclark.io), Drew Clark's portfolio. Besides the project write-ups, the site has a chat that answers questions about each project from its current source code on GitHub.

## Stack

- **Frontend:** React and Vite (`app/`)
- **API:** Express (`server.js`, `api/`)
- **AI:** OpenAI `gpt-4o-mini` for answers and `text-embedding-3-small` for code search
- **Data:** MongoDB Atlas for contact messages and the code index (Atlas Vector Search)
- **Hosting:** Docker image on Azure Container Apps, deployed by GitHub Actions

## Running locally

```bash
npm run setup   # installs root and app dependencies
npm run dev     # API on http://localhost:3000, site on http://localhost:5173
```

Create a `.env` file in the project root:

```env
OPENAI_API_KEY=sk-...
MONGODB_URI=mongodb+srv://...
ADMIN_PASSWORD="a-long-password"
```

Put quotes around any value that contains `#`. Without `MONGODB_URI`, contact messages are saved to a local file and the chat answers from the project descriptions only.

Optional settings: `MONGODB_DB` (default `portfolio`), `OPENAI_CHAT_MODEL` (default `gpt-4o-mini`), `CHAT_LIMIT_PER_MINUTE` (default 10 per visitor), `CHAT_LIMIT_PER_DAY` (default 500 for the whole site) and `ALLOWED_REPOS`.

## How the chat knows the code

1. **Indexing.** `scripts/index-repos.js` shallow-clones each repo in `repositories.allowed` (`api/config.js`), splits the source files into overlapping chunks of about 60 lines, and stores their embeddings in the `code_chunks` collection. It skips lockfiles, build output, env files and binaries, and blanks out anything that looks like a credential. `code_index_state` remembers each repo's commit and file hashes, so later runs skip repos with no new commits and only re-embed files that changed.
2. **Staying current.** The *Index repos for the chat* workflow (`.github/workflows/index-repos.yml`) runs the indexer every hour, on every push to `main`, and on demand from the Actions tab, with an option to rebuild everything. A run where nothing changed embeds nothing.
3. **Answering.** Visitors send only their question and, optionally, a project id. The server embeds the question, uses Atlas Vector Search to find the closest code in that project's repo (or in every repo, for general questions), and builds the prompt from the project descriptions plus those excerpts. Responses include `sources` that link to the exact lines on GitHub. If the search is unavailable, the chat falls back to the descriptions.

To run the indexer yourself:

```bash
npm run index:repos                          # update whatever changed
npm run index:repos -- --dry-run             # show what would change, without embedding or writing
npm run index:repos -- --full                # re-embed everything
npm run index:repos -- life423/ascend-avoid  # one repo only
```

The first portfolio project is CudaRL-Arena, replacing AI Platform Trainer. Its
overview uses the repository's `docs/images/tadpole-learning.png` screenshot, copied
to `app/public/projects/cudarl-arena.png`. Project descriptions and chat context
share `app/src/data/projects.json`.

The default chat allowlist includes this website and all four project repositories.
The indexer includes C++, CUDA, GDScript and CMake sources as well as web and Python
files. Within CudaRL-Arena's `assets/research-evidence/` and
`assets/ppo-four-axis-checkpoints/` archives, it indexes Markdown reports only.
Training receipts, datasets and frozen source snapshots in those folders consume
space in the index. The first incremental
run with this filter clears matching chunks, including leftovers from partial runs.
After deployment, the index workflow adds CudaRL-Arena automatically;
AI Platform Trainer is excluded from searches. If `ALLOWED_REPOS` is overridden,
update that environment setting too. Indexing requires `MONGODB_URI` and
`OPENAI_API_KEY`; a local preview without MongoDB answers from project descriptions.

**Adding a project repo:** add it to `repositories.allowed` in `api/config.js`, set `"repo"` on the project in `app/src/data/projects.json`, and run the indexer.

**Updates within minutes (optional):** the hourly run picks up pushes to the project repos within an hour. To have a project repo trigger the indexer as soon as you push, add this workflow to it (change `main` if the repo's default branch is different) and give it a `PORTFOLIO_DISPATCH_TOKEN` secret: a fine-grained token with read and write access to Contents on this repo only.

```yaml
name: Update portfolio chat
on:
  push:
    branches: [main]
jobs:
  notify:
    runs-on: ubuntu-latest
    steps:
      - env:
          GH_TOKEN: ${{ secrets.PORTFOLIO_DISPATCH_TOKEN }}
          REPO: ${{ github.repository }}
        run: |
          if [ -z "$GH_TOKEN" ]; then echo "PORTFOLIO_DISPATCH_TOKEN is not set"; exit 0; fi
          gh api repos/life423/drewclark.io-portfolio/dispatches \
            -f event_type=repo-updated -f "client_payload[repo]=$REPO"
```

## Portfolio presentation

Start UI work with the [design-basics checklist](docs/design-basics.md), distilled
from the user's reference PDFs. [AGENTS.md](AGENTS.md) records the working rules:
clear fundamentals and the user's quiet visual direction come before effects.

The navbar's **About** link opens a separate `/about/` page in the same tab.
Home and the DC mark return to `/`; About is also available in the phone Menu.
Keep the current page indicated with an underline and `aria-current`. Navigation
links and Contact retain at least 44px targets, including on touch tablets.

The About page uses the user's supplied portrait, existing Lato typography and
neutral charcoal background. Its short personal story draws on actual portfolio
projects, without invented credentials or life events. The portrait is vertically
centered beside the bio paragraphs on tablet and the full text column on desktop;
on phones it follows the introduction and precedes the story. Preserve that alignment, natural square
proportions and reserved image space. The two responsive WebP copies are resized
and compressed from the supplied photo; the face and background are unaltered.
See [the About implementation and validation record](docs/about-page-validation.md).

The portfolio introduction sits directly on the continuous section background;
the user rejected the separate dark rectangle behind the heading and summary.
Keep 32px of space before the Explorer on phones and 40px from 640px upward,
with 16px between the orange-underlined heading and its summary. This spacing
belongs to the overview introduction; preserve the Explorer-to-gallery spacing.

Project gallery cards expand 3.5% and rise 4px over 220ms on pointer hover, with
a soft, two-layer shadow. The grid stays in place, and the active card paints
above its neighbors. Clicking the artwork or card body still opens its case
study; visit, download and source links remain independent native links. Keep
the keyboard focus ring visible alongside the shadow. Touch opens a case study
in one tap; reduced motion keeps shadow feedback without movement or transitions.

All overview and related project cards share a neutral charcoal gradient from
top left to bottom right, with the deepest shading at the top right. This is the
user's requested gradient treatment, replacing the earlier flat charcoal fill.
The user rejected both #292f2c and #303733; keep green for accents rather than
tinting the card surface.

The case-study build Explorer sits beside the reading column from 900px wide and
700px high. Its neutral charcoal, mint exploration accents, orange Send action
and three project-specific questions follow the user's selected sidebar reference.
Keep the CSS grid and CaseStudyExplorer media queries synchronized. Below 900px,
the **Open project chat** launcher opens a right-hand drawer distinct from the
left-hand site Menu. A circular X closes it; short
desktop windows retain a centered dialog. In single-column layouts, title,
image and prose share a centered 38rem reading width. The same Explorer stays
mounted across layout changes: drafts survive, passive resizing preserves
article focus, and closing returns focus to its launcher. A short green rail
segment and brief reduced-motion-aware header emphasis mark desktop docking, 24px
below navigation. The divider stays attached to the column; the outer desktop
scrollbar stays hidden while wheel and keyboard scrolling remain available.
The approved mint background parallax travels at most 48px inside its own paint
clip, with no control movement. Reduced motion keeps the accent static; drawer
layouts omit it. Keep the depth hook's layout query aligned with the grid and
Explorer. See the
[behavior and validation record](docs/build-explorer-validation.md). CipherCraft's
gallery and case-study frames now trial a subtle 6% mint multiply wash; the
original screenshot, framing and readable labels are preserved.

The navbar's Blog link opens `https://blog.drewclark.io` in a new tab, using the
same text styling and hover treatment as Home and GitHub. On phones it appears
in the existing navigation drawer with a 44px touch target and closes the drawer
when selected. Keep it a plain navigation link, without a separate button style.

The navbar's height comes from its content. It measures its expanded height before
paint and observes resizing/text enlargement; the hero reserves that height plus
the shared `--hero-nav-clearance` spacing. Keep the expanded reservation stable
while the bar compacts on scroll, so content does not jump. Do not restore an
assumed header height or a smaller independent top padding on the hero.
See `docs/ios-header-validation.md` for the iPhone clipping regression and checks.

Project detail views show each project's main image at full content width,
using its natural aspect ratio rather than a fixed-height frame. Explicit source
dimensions reserve space before loading. Images link to the original in a new tab.
Both the mobile/tablet view and the desktop cards use `ProjectImage`. On desktop,
the selected project, a row of three short image cards and the chat follow one
vertical flow. Do not restore a tall sidebar beside shorter project details: it
creates a large empty column. Compact cards retain uncropped thumbnails; clicking
the preview opens that project's details, while the featured image opens at full
size. Compact cards also support Enter and Space with a visible focus indicator.

Ascend-Avoid keeps the user's `BEST.png`, copied unchanged to
`app/public/projects/ascend-avoid-cover-best.png`, in project details and the
full-image link. The latest user choice is to try emerald/teal artwork on the
overview and smaller cards, using the optional `cardImage` source, dimensions
and alt text in `projects.json`. The full-resolution 1122 × 1402 emerald artwork
is saved at `app/public/projects/ascend-avoid-best-emerald-master.png` for a
possible future detail-view switch. Preserve the natural proportions. Generation
prompt and provenance are in `docs/ascend-avoid-emerald-art.md`.

The two hero links, Featured Projects and Play Ascend-Avoid, rise 3px on pointer
hover and press down 1px on activation. Their hit areas stay fixed, and reduced
motion keeps the feedback stationary.
The gallery puts a GitHub mark in the bottom-right corner of each project tile,
aligned with the footer actions and inset by the tile's content padding.
It opens that project's repository. The artwork opens the case study, where
the repository link has a visible View code label.
The hero also offers a direct Play Ascend-Avoid link. It
starts with a green outline, then a green-to-teal-to-blue gradient rises into it over
420ms on hover, keyboard focus or press. One subtle shine follows the fill.
Dark lettering is revealed with the fill to preserve contrast throughout the
transition. Buttons stack on small phones; reduced motion removes the transitions
and shine. The Play button has no orange accent or play icon.
Keep the overview introduction short so visitors reach the apps quickly.

The hero tagline types once and stays visible. Below the existing 768px breakpoint
it reads “Software that solves real problems.”; wider layouts read “Building
elegant solutions to complex problems.” Both copies share one typing progression,
so resizing, rotation and browser-toolbar changes do not restart the entrance.
Mouse movement affects only the decorative spotlight. The animation pauses when
offscreen or when the document is hidden, and reduced motion shows the complete
sentence. Full text is reserved in the layout before typing to keep the actions
steady; assistive technology receives the complete sentence without character
announcements. The caret disappears on completion. Preserve this behavior instead
of restoring rotating copy or mouse-zone-triggered sentences.

CudaRL-Arena has a Visit the site link to `https://cudarl.drewclark.io` and a
Download preview action in both the overview and detail views. The download
targets the verified Windows installer for `v0.1.0-preview.2`; it is a prerelease,
so do not replace it with GitHub's `/releases/latest` URL. The downloaded preview
includes CPU learning; an NVIDIA GPU is optional. Project actions retain at least
44px touch targets and wrap within the available card width.

Each detail header has a keyboard-accessible Next control that cycles through
all four projects and wraps to the first. Keep the bottom Previous/Next controls
available too. Selecting a project scrolls its header below the fixed site nav,
and the selection survives phone/tablet/desktop breakpoint changes.
All projects and Next share the same 48px outlined navigation treatment, with
stable targets, pointer press feedback, visible keyboard focus and reduced-motion
support. See [navigation validation](docs/case-study-navigation-validation.md).

## Browser verification

Run `npm run build`, install test browsers with
`npx playwright install --with-deps chrome msedge firefox webkit`, then run
`npm run test:ui`. The tests start an isolated production-build preview on port
3201. Chat requests are intercepted with success/failure fixtures; no API key or
database is required. To test an existing server, set `UI_TEST_URL` first.

The suite covers nine phone, landscape, tablet and desktop dimensions, artwork
selection/proportions, overflow, project cycling/wrapping, bottom navigation,
keyboard focus, touch/rotation, reduced motion, hero interaction states, chat
loading/source links/recovery and contact dialog opening/closing. Header regression
checks also cover short viewports, both sides of the tablet breakpoint, return to
top, rotation, natural header growth and 200% root text size.

Artwork checks measure the visible image frame. CipherCraft intentionally trims
the screenshot's blank margins; its checks also require the actual application
controls to remain visible, centered and proportional. They reject incorrect
zoom, offsets and stretching rather than requiring an oversized source image to
have the same bounds as its clipping frame.

Pull requests and pushes to main run Chrome, Edge and Firefox on Linux. A separate
macOS job runs the full WebKit suite and a focused smoke check in actual desktop
Safari through SafariDriver, with screenshots, versions and logs as artifacts.
The macOS job avoids the Ubuntu font/media downloads that previously timed out.
WebKit supplies exact phone viewports, but physical iPhone Safari and embedded
browser testing remain necessary. See `docs/safari-ci.md` for the setup,
`docs/ios-header-validation.md` for this header regression, and
`docs/portfolio-ui-validation.md` for earlier release evidence.

## Admin inbox

Contact form messages are at `/admin`. Sign in with `ADMIN_PASSWORD`. The session is an HttpOnly cookie that lasts 8 hours, and five wrong passwords lock sign-in for 15 minutes.

## Contact email notifications

New contact submissions are saved in the inbox and queued for email to
`drew@drewclark.io`. The request attempts delivery of its own message before
returning; an SMTP failure leaves the saved message queued. The admin inbox
shows whether the notification was sent or is waiting.

For local development, see `.env.example`: set `SMTP_HOST`, `SMTP_PORT`,
`SMTP_USER`, `SMTP_PASSWORD`, and an authorized `CONTACT_EMAIL_FROM`. The
recipient defaults to `drew@drewclark.io`; `CONTACT_EMAIL_TO` can override it
for an isolated test environment. Credentials stay on the server. Use an app
password or a sending-provider credential, not your normal mailbox password.

The Azure deployment workflow reads the repository secret
`CONTACT_SMTP_PASSWORD`. Optional repository variables `CONTACT_SMTP_HOST`,
`CONTACT_SMTP_PORT`, `CONTACT_SMTP_USER`, and `CONTACT_EMAIL_FROM` select another
SMTP service; otherwise it uses Google SMTP on port 465 as `drew@drewclark.io`.
The password becomes an Azure Container Apps secret reference. No credential is
included in the browser bundle or image. Node 20 or later is required.

`/api/health` reports `components.contactEmail.status` as `configured` or
`unconfigured`; this checks settings, not provider acceptance or inbox delivery.
See [setup, retry behavior and verification limits](docs/contact-email.md).

## Deployment

Pushes to `main` build the Docker image and deploy it to Azure Container Apps (`.github/workflows/landingpage-AutoDeployTrigger-*.yml`). No secrets are baked into the image. On every deploy the workflow copies the `OPENAI_API_KEY`, `MONGODB_URI` and `ADMIN_PASSWORD` repository secrets into the Container App's secrets, deploys the new image with them as environment variables, and then confirms the app runs a single container on that image and that the public site reports the new commit from `/api/health`.

The index workflow needs the `OPENAI_API_KEY` and `MONGODB_URI` repository secrets. GitHub's runners don't have fixed IP addresses, so Atlas network access has to allow connections from anywhere; give the database user a long generated password and access to the `portfolio` database only.

## License

MIT
