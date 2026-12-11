# Santhosh Prakash M — Portfolio + Admin Panel

Your portfolio now has an admin panel at **`/admin`**. From it you can change every text, link, image, project, skill, the resume PDF, the colours, the SEO settings, and you can turn each page and section on or off. When you click **Publish**, your live site on Vercel updates in about a minute.

```
content.json      ← all of your site's content (the admin edits this file)
admin/            ← the admin panel (yoursite.com/admin)
api/              ← small server functions that handle login and publishing
lib/              ← core.js + templates/ (classic, aurora, editorial, bento) turn content.json into the page
build.js          ← Vercel runs this to build the site into dist/
assets/           ← CSS per template, JS, images, resume PDF; files you upload go to assets/uploads/
vercel.json       ← tells Vercel how to build the site
dev-server.js     ← run the site and admin on your own computer (optional)
```

---

## 1. Replace the old files (one time)

1. In the GitHub repository that Vercel deploys from, delete the old `index.html`, `assets/` and other site files.
2. Copy **everything in this folder** into the repo, in the same place the old files were. Include the hidden files `.gitignore` and `.env.example`.
3. Commit and push. Vercel will build the new version automatically.

> Is your site inside a sub-folder of the repo (for example `Santhosh Personal Portfolio/`)? Put these files in that folder, and in step 2 also add `GITHUB_DIR` set to that folder name.

If Vercel's **Project → Settings → Build & Development** has custom values filled in, clear them. `vercel.json` already sets the build command (`node build.js`) and the output folder (`dist`).

## 2. Set the admin password and connect publishing (one time)

### a) Create a GitHub token so the admin can save changes
GitHub → your profile photo → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**
- **Repository access:** Only select repositories → choose your portfolio repo
- **Permissions → Repository permissions → Contents:** Read and write
- Generate the token and copy it (it starts with `github_pat_`)

### b) Add the environment variables in Vercel
Vercel → your project → **Settings → Environment Variables**. Add these for **Production** (and Preview, if you like):

| Name | Value |
|---|---|
| `ADMIN_PASSWORD` | a strong password for logging in to `/admin` |
| `GITHUB_TOKEN` | the token from step a |
| `GITHUB_REPO` | `your-github-username/your-repo-name` |
| `GITHUB_BRANCH` | only needed if your branch is not `main` (e.g. `master`) |
| `GITHUB_DIR` | only needed if the site is in a sub-folder of the repo |

### c) Redeploy
Vercel → **Deployments** → the ⋯ menu on the latest deployment → **Redeploy**. Environment variables take effect only after a redeploy.

## 3. Use the admin panel

Open **https://your-site.vercel.app/admin** and enter your password.

### Theme & Design
- **16 complete templates.** Click one and the whole site changes; your content carries over.
  | Template | Style |
  |---|---|
  | **Classic** | Your original card layout: profile sidebar and tabbed pages |
  | **Aurora** | Modern one-page site with glass cards, glowing gradients, an orbiting photo and floating chips |
  | **Editorial** | Magazine look: huge serif headlines, numbered sections, a scrolling ticker, project images that follow the cursor |
  | **Bento** | A grid of tiles with skill rings, a live local clock, scrolling tech-stack rows and a project mosaic |
  | **Terminal** | Developer style: code-editor tabs, command-line prompts, a git-log timeline and JSON stats |
  | **Neo-Brutal** | Bold and playful: thick outlines, hard shadows, colour blocks, stickers and a spinning badge |
  | **Swiss** | Poster style: strict grid, giant type, bold colour blocks and duotone images |
  | **Glassmorphism** | Frosted glass panels over a moving colour mesh, with an app-style dock menu (bottom tab bar on phones) |
  | **Skeuomorphism** | Real-world materials: linen, paper cards, brushed metal header, glossy buttons, taped polaroid photo |
  | **Brutalism (raw)** | Stark black and white, monospace type, hard rules, underlined links, zero decoration |
  | **Bauhaus** | Primary-colour blocks and pure geometry: circles, squares and triangles |
  | **Retro-Futurism** | The 70s future: striped sunset, rounded TV frame, starbursts, stripes |
  | **Cyberpunk** | Neon on black, HUD frames, cut corners, scanlines and a glitching name |
  | **IDE (Code Editor)** | The site is a VS Code-style editor: file explorer, tabs, breadcrumbs, a code file that types itself, foldable JSON resume, a git-branch project filter and a **Ctrl/⌘+K command palette** for searching the site |
  | **Hacker Shell** | Matrix code rain, a boot-up sequence (first visit only), CRT scanlines and a **working terminal**: visitors type `help`, `about`, `skills`, `projects`, `contact`, `sudo hire-me` and more, with Tab-complete and ↑/↓ history |
  | **Blueprint** | An engineering drawing: grid paper and rulers, a **crosshair cursor with live X/Y coordinates**, circuit traces that draw themselves with moving signals, dimension lines, skill gauges and title-block project cards |
- **10 colour palettes** (Gold, Ocean, Emerald, Violet, Sunset, Rose, Lime, Crimson, Royal, Mono), or pick any two colours yourself.
- **Dark / Light / Auto mode.** Auto follows the visitor's device setting. You can also show a light/dark switch to visitors; their choice is remembered.
- **Interactive extras** on many templates: 3D tilt cards, magnetic buttons, animated counters and bars, scroll-reveal. They turn off automatically when *Animations* is off or the visitor's device asks for reduced motion.
- **Font pairs**, corner style (Rounded / Soft / Sharp), animations on or off, and a Custom CSS box.

### Content tabs
| Tab | What you can change |
|---|---|
| **Inbox** | Every contact-form message, with **unread badge**, mark read/unread, **Reply by email**, copy email, delete, plus **Notification setup** and a **Send test notification** button |
| **Site & SEO** | Title, Google description, keywords, site address, favicon, share image, Google Analytics |
| **Profile & Hero** | Photo, name, title, tagline, **typing-animation roles**, **availability badge**, button texts, time zone, contacts, socials |
| **Menu & Pages** | Use the switch on each row to show or hide a section (e.g. **Blog**), and rename the menu items |
| **About** | Text, **number counters**, services, highlights, testimonials, client logos |
| **Resume** | Experience, education, skills, **tech stack**, **certifications**, resume PDF |
| **Portfolio** | Projects with screenshot, link, **description, tech tags, year, Featured** (Featured projects show bigger) |
| **Blog** | Posts with cover, date and link |
| **Contact** | Big call-to-action line, header button text, map, contact form, **success title / message / “Send another” text** |
| **Features** | **WhatsApp chat button**, back-to-top button, reading progress bar, footer text |
| **Backup & History** | **Version history** (bring back any earlier Publish), download or restore a backup, undo all changes |

- The live preview updates as you type, and jumps to the section you are editing.
- Menu links scroll smoothly to each section and keep the address clean (no `#portfolio` in the URL).
- The Blog starts with 3 sample posts. Edit or replace them under **Blog**, or hide the Blog in **Menu & Pages**.
- Uploaded images are compressed to WebP automatically.
- **Publish** (or Ctrl/Cmd + S) saves everything in one commit, and Vercel updates the site in about a minute.

## 4. Contact form notifications (WhatsApp, email, Admin)

Every message sent from your contact form goes to up to 3 places at once:

| Where | How to turn it on | Cost |
|---|---|---|
| **Admin → Inbox** (with a bell badge, sound and browser pop-up while the Admin is open) | Vercel → your project → **Storage** → **Create Database** → **Upstash for Redis** → connect it to this project. Vercel adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` itself. **Redeploy**. | Free |
| **WhatsApp**, option A: **Meta WhatsApp Cloud API** (official) | developers.facebook.com → Create app → Business → add WhatsApp. Add your own number as a recipient and create a permanent System User token. Set `WHATSAPP_PHONE`, `WA_CLOUD_TOKEN`, `WA_PHONE_NUMBER_ID`. For alerts at any time, create an approved *Utility* template with 3 variables (name, email, message) and set `WA_TEMPLATE` to its name. | Meta charges a small fee per template message |
| **WhatsApp**, option B: **Green-API** | Free *Developer* instance at green-api.com, linked by QR to a **spare** WhatsApp number, which then messages your main number. Set `WHATSAPP_PHONE`, `GREEN_API_INSTANCE`, `GREEN_API_TOKEN`, `GREEN_API_URL`. | Free (3 chats) |
| **WhatsApp**, option C: **CallMeBot** | Only when its sign-up numbers are available. Set `WHATSAPP_PHONE`, `CALLMEBOT_API_KEY`. | Free |
| **Telegram** (recommended backup) | Telegram → **@BotFather** → `/newbot` → put the token in `TELEGRAM_BOT_TOKEN` and redeploy. Send “hi” to your bot, then Admin → Inbox → **Find my Telegram chat ID** → put it in `TELEGRAM_CHAT_ID` and redeploy. | Free |
| **Email** | Your **Web3Forms access key** in Admin → Contact → Contact form (already set up). Optional server-side backup: `RESEND_API_KEY` + `NOTIFY_EMAIL` from [resend.com](https://resend.com). | Free |

Then open **Admin → Inbox → Send test notification** to check WhatsApp, Telegram and email. If you fill in more than one WhatsApp option, the first one in the order A, B, C is used.

- After sending, visitors see a **“Message sent, Priya!”** panel inside the form, drawn in the current template’s own colours, fonts and buttons (a red one if it fails).
- Spam protection: a hidden bot-trap field and a limit of 5 messages per visitor per 10 minutes.
- The messages are stored in your private Redis database, not in GitHub, so they never appear in your public repo.

## 5. Edit on your own computer (optional)

```bash
npm run dev
# Site:  http://localhost:3000/
# Admin: http://localhost:3000/admin/   (password: admin)
```
In this mode, Publish writes directly into `content.json` and `assets/uploads/`. Commit and push to put the changes live. You only need Node.js 18 or newer; nothing else to install.

## Also included
- Every template is tested on phones (320–430px), tablets (768–1024px), laptops and wide screens (1920px), in light and dark mode, with no sideways scrolling.
- Fade-in animations, animated counters, skill bars and rings. These are switched off automatically for visitors who prefer reduced motion.
- Structured data for Google (`Person` schema), a themed 404 page, a sitemap and `robots.txt`.

## What was fixed earlier
- **Menu bug fixed:** the old code matched menu buttons to pages by their position. Because the Blog button was commented out, clicking **Contact** caused a script error and the button was never highlighted.
- **Contact form** now sends in the background and shows a real success or error message, instead of leaving your site for the Web3Forms page. It also has spam protection (honeypot).
- **Images:** project screenshots were 0.7–2.7 MB PNGs each (about 18 MB in total). They are now WebP files of 30–80 KB with the same look, so the Portfolio page loads much faster.
- **SEO:** added a meta description, keywords, Open Graph and Twitter share tags, a canonical link, `robots.txt`, and `sitemap.xml` (once you fill in the site address).
- Links to the page work: `yoursite.com/#portfolio` opens the Portfolio page directly.
- Removed the duplicate "The Butler Cafe" project.
- The admin is hidden from Google (`noindex`), and every save needs the password. Login sessions expire after 12 hours.

## Troubleshooting
| Problem | Fix |
|---|---|
| `/admin` says "One-time setup needed" | `ADMIN_PASSWORD` is not set, or you didn't redeploy after adding it. |
| "Publishing not set up" | Add `GITHUB_TOKEN` and `GITHUB_REPO`, then redeploy. |
| Publish fails with GitHub 401/403 | The token is wrong, expired, or doesn't have **Contents: Read and write** on this repo. |
| Publish fails with GitHub 404 | Check the spelling of `GITHUB_REPO`, `GITHUB_BRANCH` (main or master?) and `GITHUB_DIR`. |
| The live site didn't change | Wait about a minute. Vercel → Deployments should show a new build from the "(via admin)" commit. |
| WhatsApp test says “failed: … APIKey is invalid” | Check `CALLMEBOT_API_KEY` and that `WHATSAPP_PHONE` is the same number you activated (with country code), then redeploy. |
| WhatsApp (Meta) “outside the 24-hour window” | Free-form messages only go through within 24 h of you messaging the business number. Create a Utility template and set `WA_TEMPLATE`. |
| WhatsApp (Meta) “token expired” | The 24-hour test token was used. Create a permanent System User token. |
| Telegram “chat not found” | Send “hi” to your bot first, then use **Find my Telegram chat ID**. |
| Inbox says “Not set up: add Upstash Redis” | Connect Upstash for Redis to the project (Storage tab) and redeploy. |
| "The admin API could not be reached" | The `api/` folder or `vercel.json` didn't get pushed, or the Vercel Root Directory points to the wrong folder. |
