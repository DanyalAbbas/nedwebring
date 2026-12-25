# NED CSIT Webring

A webring for **Computer Science & Information Technology (CSIT) students and alumni at NED University of Engineering & Technology, Karachi** — adapted directly from the open-source [UW CS Webring](https://github.com/JusGu/uwatering) (`cs.uwatering.com`).

Repository: [DanyalAbbas/nedwebring](https://github.com/DanyalAbbas/nedwebring)

## Run locally

No build step required. From the project root:

```bash
python3 -m http.server 8765
# open http://localhost:8765
```

Opening `index.html` directly over `file://` also works for browsing and prev/next navigation between the bundled demo portfolios.

## Joining the webring

1. Add the webring widget to your website footer (template below).
2. Fork this repo and append your entry to the **bottom** of `webringData.sites` in `index.html`:
   ```json
   { "name": "Your Name", "year": "20XX", "website": "https://your-website.com" }
   ```
3. Open a pull request. Once merged you appear in the directory and the ring map.

## Widget template

Replace `https://YOUR-DOMAIN` with the deployed webring URL and `your-site-here` with your site URL from `webringData.sites`:

#### HTML:

```html
<div style="display: flex; align-items: center; gap: 8px;">
    <a href="https://YOUR-DOMAIN/#your-site-here?nav=prev">←</a>
    <a href="https://YOUR-DOMAIN/#your-site-here" target="_blank" rel="noopener">
        <img src="https://YOUR-DOMAIN/icon.black.svg" alt="NED CSIT Webring" style="width: 24px; height: auto; opacity: 0.8;" />
    </a>
    <a href="https://YOUR-DOMAIN/#your-site-here?nav=next">→</a>
</div>
```

#### JSX:

```jsx
<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
    <a href="https://YOUR-DOMAIN/#your-site-here?nav=prev">←</a>
    <a href="https://YOUR-DOMAIN/#your-site-here" target="_blank" rel="noopener">
        <img
            src="https://YOUR-DOMAIN/icon.black.svg"
            alt="NED CSIT Webring"
            style={{ width: '24px', height: 'auto', opacity: 0.8 }}
        />
    </a>
    <a href="https://YOUR-DOMAIN/#your-site-here?nav=next">→</a>
</div>
```

For dark-themed websites, use `icon.white.svg`.

## Icon variants

- Black: `./icon.black.svg`
- White: `./icon.white.svg`
- Red: `./icon.red.svg`
- Custom React component: [icon.custom.tsx](./icon.custom.tsx)

## Project structure

```
nedwebring/
├── index.html                  # markup + webringData.sites
├── css/style.css               # Latin Modern fonts, left-aligned uwatering layout
├── javascript/
│   ├── helpers.js              # formatUrl(), fuzzyMatch(), resolveSiteHref()
│   ├── d3.v7.min.js            # local D3 v7 bundle
│   ├── d3-ring-chart.js        # interactive ring map
│   └── script.js               # directory, search, prev/next routing, mobile drawer
├── webAssets/
│   ├── ned-logo.png            # site header logo & favicon
│   ├── fonts/                  # local Latin Modern fonts
│   └── icons/                  # close.svg, expand.svg
├── icon.black.svg
├── icon.red.svg
├── icon.white.svg
├── icon.custom.tsx
├── portfolios/                 # 16 local demo portfolios wired into prev/next navigation
├── LICENSE
└── README.md
```

## Credits & licence

- Adapted from [JusGu/uwatering](https://github.com/JusGu/uwatering) (MIT licence).
- Latin Modern fonts under the GUST Font License; D3 under BSD-3-Clause.
- Everything in this repository is released under the MIT licence (see `LICENSE`).
