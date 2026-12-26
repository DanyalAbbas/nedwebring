<div align="center">

![GitHub code size in bytes](https://img.shields.io/github/languages/code-size/DanyalAbbas/nedwebring.svg)
[![W3C Validation](https://img.shields.io/w3c-validation/default?targetUrl=https%3A%2F%2Fnedwebring.danyalabbas.dev%2F&label=w3c%20check)](https://validator.nu/?doc=https%3A%2F%2Fnedwebring.danyalabbas.dev%2F)
![GitHub stars](https://img.shields.io/github/stars/DanyalAbbas/nedwebring.svg?style=social)

<img src="./webAssets/ned-logo.png" alt="NED University emblem" width="120" />

*A webring for Computer Science & Information Technology students and alumni at NED University of Engineering & Technology, Karachi. If you're one of us, we welcome you with open arms. Visit the live site [here](https://nedwebring.danyalabbas.dev/).*

Adapted from the open-source [UW CS Webring](https://github.com/JusGu/uwatering).

</div>

---

## Joining the webring

1. Add the webring widget to your website ([template below](#widget-template)). Generally it goes in the footer.
2. Fork this repo and append your entry to the **bottom** of `webringData.sites` in `index.html`:
   ```json
   { "name": "Your Name", "year": 20XX, "website": "https://your-website.com" }
   ```
3. Open a pull request. Once merged, you'll appear in the directory and the interactive ring map.

---

## Widget template

<div align="center">
  <img width="80" alt="NED CSIT Webring icon" src="https://nedwebring.danyalabbas.dev/icon.white.svg" />
</div>

Since every website is unique, feel free to give the widget your own flair. Here are templates to get you started — replace `your-site-here` with your actual site URL as it appears in `webringData.sites`.

#### HTML

```html
<div style="display: flex; align-items: center; gap: 8px;">
    <a href="https://nedwebring.danyalabbas.dev/#your-site-here?nav=prev">←</a>
    <a href="https://nedwebring.danyalabbas.dev/#your-site-here" target="_blank" rel="noopener">
        <img src="https://nedwebring.danyalabbas.dev/icon.black.svg" alt="NED CSIT Webring" style="width: 24px; height: auto; opacity: 0.8;" />
    </a>
    <a href="https://nedwebring.danyalabbas.dev/#your-site-here?nav=next">→</a>
</div>
```

#### JSX

```jsx
<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
    <a href="https://nedwebring.danyalabbas.dev/#your-site-here?nav=prev">←</a>
    <a href="https://nedwebring.danyalabbas.dev/#your-site-here" target="_blank" rel="noopener">
        <img
            src="https://nedwebring.danyalabbas.dev/icon.black.svg"
            alt="NED CSIT Webring"
            style={{ width: '24px', height: 'auto', opacity: 0.8 }}
        />
    </a>
    <a href="https://nedwebring.danyalabbas.dev/#your-site-here?nav=next">→</a>
</div>
```

For dark-themed websites, use `icon.white.svg` instead. Feel free to host the icon locally if you run into HTTPS or styling issues.

#### Icon variants

| Preview | Variant | URL |
|:---:|---|---|
| <img width="24" src="https://nedwebring.danyalabbas.dev/icon.black.svg" alt="black icon" /> | Black | `https://nedwebring.danyalabbas.dev/icon.black.svg` |
| <img width="24" src="https://nedwebring.danyalabbas.dev/icon.red.svg" alt="red icon" /> | Red | `https://nedwebring.danyalabbas.dev/icon.red.svg` |
| <img width="24" src="https://nedwebring.danyalabbas.dev/icon.white.svg" alt="white icon" /> | White | `https://nedwebring.danyalabbas.dev/icon.white.svg` *(use on dark backgrounds)* |
| — | Custom (React) | [`icon.custom.tsx`](./icon.custom.tsx) |

---

## Run locally

No build step required. From the project root:

```bash
python3 -m http.server 8765
# open http://localhost:8765
```

Opening `index.html` directly over `file://` also works — prev/next navigation between the bundled demo portfolios functions correctly in both modes.

---

## Project structure

```
nedwebring/
├── index.html                  # markup + webringData.sites
├── css/style.css               # Latin Modern fonts, left-aligned layout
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
├── icon.white.svg
├── icon.red.svg
├── icon.custom.tsx
├── portfolios/                 # 16 local demo portfolios wired into prev/next navigation
├── LICENSE
└── README.md
```

---

## Q&A

#### *I'm not in CSIT. Can I still join?*

> If you study at NEDUET in another department, consider starting a webring for your own program — they're a great way to surface student work and don't take much to build. Feel free to fork this repo as a starting point.

#### *Do you accept alumni?*

> Yes, as long as you studied CSIT at NEDUET or are currently enrolled.

---

## Credits

- Adapted from [JusGu/uwatering](https://github.com/JusGu/uwatering) (MIT licence). Inspiration also drawn from the [XXIIVV Webring](https://webring.xxiivv.com/).
- Latin Modern fonts are under the GUST Font License. D3 is under BSD-3-Clause.
- Everything else in this repository is released under the MIT licence — see [`LICENSE`](./LICENSE).
