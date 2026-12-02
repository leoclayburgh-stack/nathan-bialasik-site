# Nathan Bialasik — website

Static site for Nathan Bialasik, osteopath D.O. (Uccle). Hosted on Vercel; every push to `main` redeploys.

## How it is built

The `.html` pages are generated. Do not edit them by hand: edit the source and regenerate.

- `tools/build.js` — generator (Node, no dependencies). Holds the shared header/footer, the inner pages' text, hours, prices and home-visit area.
- `tools/home-main.html` — the home page layout, with `{{placeholders}}`.
- `tools/strings.json` — the home page text in French and English.
- `style.css`, `script.js`, `assets/` — edited directly.
- `vercel.json` — hosting rules: clean addresses, and English-language browsers are sent from `/` to `/en` unless the visitor chose a language.

```
node tools/build.js
```

French pages live at the root (`/`, `/osteopathie-du-sport`, …), English ones under `/en`.

## Launch day (when the domain is connected)

1. In `tools/build.js`, set `SITE` to the real domain and `INDEXABLE` to `true`, then run the build.
2. In `vercel.json`, remove the `X-Robots-Tag: noindex` header.
