# kmthere portfolio site

A plain HTML, CSS and JavaScript portfolio. No build step, no dependencies.

## Preview

```sh
python -m http.server 8000
```

Then open http://localhost:8000.

## Files

- `index.html` – all page content. Each project is one `<a class="card">`; copy one to add a project.
- `styles.css` – colours, fonts and sizes are at the top in `:root`. Dark mode follows the system setting.
- `main.js` – live clock, menu, footer year, and the Now section.
- `now.json` – the Now section: what you are working on and why. Edit this file and push; the page updates itself, including the "updated 3 days ago" times.
- `assets/` – images and the favicon. Put project images here and replace the text inside `.media` (projects) or `.ph` (Lifestyle) with an `<img>`.

## To fill in

- Intro line and lead paragraph
- Project cards (title, year, summary, tags, link, image)
- About text and facts
- Lifestyle tiles (photos and captions)
- Now entries in `now.json`
- Contact links (email, LinkedIn)
