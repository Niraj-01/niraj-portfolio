# niraj-portfolio

Personal portfolio of Niraj Vaidya, software engineer. Live at <https://niraj-01.github.io/niraj-portfolio/>.

Plain HTML, CSS and JavaScript, with no build step and no runtime dependencies.

## Run locally

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Structure

| Path | What it holds |
| --- | --- |
| `index.html` | All page content |
| `css/style.css` | Styles; colours, type scale and spacing are variables at the top |
| `js/main.js` | Scroll reveals, active nav link, copy email, clock, cursor |
| `404.html` | Not-found page served by GitHub Pages |
| `assets/fonts` | Syne, Space Grotesk and Space Mono (SIL Open Font License) |
| `assets/img` | Project screenshots, favicon, touch icon and social preview image |

If the site moves to another address, update the URLs in the `<head>` of `index.html` and the `/niraj-portfolio/` paths in `404.html`.

When you change the CSS, JavaScript or an image, raise its `?v=` number in `index.html` (and `404.html` for the CSS). Otherwise returning visitors can get a new page with old styles.
