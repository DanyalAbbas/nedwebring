# NED CSIT Webring — Joining Guide for AI Agents

This file is for AI agents (Claude, Codex, Cursor, Gemini, Copilot, etc.) acting on behalf of a student who wants to join the NED CSIT Webring. It covers exactly two things:

1. How to submit to the webring (one-time PR to this repo)
2. How to add and maintain the webring widget on the student's own site

Do not touch anything else in this repository. No refactoring, no style changes, no dependency updates.

---

## What you are allowed to change in this repo

Only one thing: add a single entry to `webringData.sites` in `index.html`.

Everything else — CSS, JavaScript, HTML structure, demo portfolios, other members' entries — is off limits.

---

## Step 1 — Fork and clone

```bash
# Fork https://github.com/DanyalAbbas/nedwebring on GitHub first, then:
git clone https://github.com/YOUR-USERNAME/nedwebring.git
cd nedwebring
git checkout -b add-YOUR-NAME
```

---

## Step 2 — Add the entry to index.html

Open `index.html`. Find the `webringData.sites` array. It looks like this:

```js
const webringData = {
  "sites": [
    { "name": "Danyal Abbas", "year": 2028, "website": "https://danyalabbas.dev" },
    // ↓↓↓ DEMO ENTRIES — replace with real student websites ↓↓↓
    { "name": "Example 1", "year": 2028, "website": "portfolios/example-1/" },
    { "name": "Example 2", "year": 2029, "website": "portfolios/example-2/" },
    { "name": "Example 3", "year": 2024, "website": "portfolios/example-3/" },
    { "name": "Example 4", "year": 2029, "website": "portfolios/example-4/" },
    { "name": "Example 5", "year": 2024, "website": "portfolios/example-5/" }
    // ↑ ADD YOUR SITE ABOVE THIS LINE ↑
  ]
};
```

Insert one line **above** the `↑ ADD YOUR SITE ABOVE THIS LINE ↑` comment:

```js
{ "name": "Your Name", "year": 20XX, "website": "https://your-website.com" }
```

Rules:
- `name` — the student's real name, as they want it displayed
- `year` — graduation year as a **number** (e.g. `2027`), not a string
- `website` — the full URL of their personal site, starting with `https://`
- Add a trailing comma after the previous last entry if needed to keep the array valid JSON-compatible JS
- Do not touch any other entry, including the demo entries above yours

---

## Step 3 — Commit and open a PR

```bash
git add index.html
git commit -m "feat: add [Your Name] to webring"
git push origin add-YOUR-NAME
```

Then open a pull request from your fork to `DanyalAbbas/nedwebring` targeting the `main` branch.

PR title format: `feat: add [Your Name] to webring`

Do not include anything else in this PR — no widget files, no CSS, no extra commits.

---

## Step 4 — Add the widget to the student's own website

This step happens in the **student's own repo**, not this one. The widget must be on their site before the PR is merged.

The widget goes in the footer of every page (or at minimum the homepage). Replace `your-site-here` with the exact URL value used in the `website` field of the entry added in Step 2.

### HTML

```html
<div style="display: flex; align-items: center; gap: 8px;">
  <a href="https://nedwebring.danyalabbas.dev/#your-site-here?nav=prev" aria-label="Previous site in the NED Webring">←</a>
  <a href="https://nedwebring.danyalabbas.dev/#your-site-here" target="_blank" rel="noopener" aria-label="NED CSIT Webring">
    <img src="https://nedwebring.danyalabbas.dev/icon.black.svg" alt="NED CSIT Webring" style="width: 24px; height: auto; opacity: 0.8;" />
  </a>
  <a href="https://nedwebring.danyalabbas.dev/#your-site-here?nav=next" aria-label="Next site in the NED Webring">→</a>
</div>
```

### JSX (React / Next.js)

```jsx
<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
  <a href="https://nedwebring.danyalabbas.dev/#your-site-here?nav=prev" aria-label="Previous site in the NED Webring">←</a>
  <a href="https://nedwebring.danyalabbas.dev/#your-site-here" target="_blank" rel="noopener" aria-label="NED CSIT Webring">
    <img
      src="https://nedwebring.danyalabbas.dev/icon.black.svg"
      alt="NED CSIT Webring"
      style={{ width: '24px', height: 'auto', opacity: 0.8 }}
    />
  </a>
  <a href="https://nedwebring.danyalabbas.dev/#your-site-here?nav=next" aria-label="Next site in the NED Webring">→</a>
</div>
```

**Icon choice:**
- Light background → use `icon.black.svg`
- Dark background → use `icon.white.svg`
- Both are hosted at `https://nedwebring.danyalabbas.dev/`. If you prefer to self-host, download the file and serve it from your own domain.

---

## How the widget links work

Each arrow navigates to the previous or next site in the ring. The webring site reads the URL hash to figure out which site you're coming from, then redirects to the neighbour.

The hash value must exactly match (after URL normalization) the `website` field in `webringData.sites`. If the student's site URL is `https://yourname.dev`, the links should be:

```
https://nedwebring.danyalabbas.dev/#yourname.dev?nav=prev
https://nedwebring.danyalabbas.dev/#yourname.dev
https://nedwebring.danyalabbas.dev/#yourname.dev?nav=next
```

The webring strips `https://`, `www.`, trailing slashes, and `index.html` before comparing, so minor variations are tolerated. When in doubt, use the URL exactly as written in `webringData.sites`.

---

## Updating the student's portfolio later

When making changes to the student's own site, there is nothing to do in this repo. The webring entry only stores the name, year, and URL — it does not host or reference any portfolio content.

The only reasons to open another PR here are:
- The student's site URL changed → update the `website` field
- The student's name changed → update the `name` field
- The student's graduation year was entered incorrectly → update the `year` field

For any of those, follow the same fork → edit → PR flow as Step 1–3 above, changing only that one field.

---

## What not to do

- Do not edit any file other than `index.html`
- Do not modify another member's entry
- Do not remove or reorder the demo portfolio entries
- Do not add multiple entries in one PR
- Do not open a PR without the widget already live on the student's site
- Do not use a `year` value as a string (`"2027"` is wrong, `2027` is correct)
