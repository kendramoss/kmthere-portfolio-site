# kmthere portfolio site

A plain HTML, CSS and JavaScript portfolio. No build step, no dependencies.

## Preview

```sh
python -m http.server 8000
```

Then open http://localhost:8000.

## Files

- `index.html` – all page content. Each project is one `<article class="card">`; copy one to add a project.
- `styles.css` – colours, fonts and sizes are at the top in `:root`. Dark mode follows the system setting.
- `main.js` – footer year, header border on scroll, active nav link.
- `assets/` – images and the favicon. Put project images here and replace the `<span>` inside `.card-media` with an `<img>`.

## To fill in

- Intro line and lead paragraph
- Project cards (title, year, summary, tags, link, image)
- About text and facts
- Contact links (email, LinkedIn)
