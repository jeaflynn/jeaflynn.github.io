# [jflynn.dev](https://jflynn.dev)

My computer science portfolio, with projects in iOS development, computer vision and web development. GitHub Pages serves the repository root. The site uses plain HTML, CSS and JavaScript with local fonts and artwork.

## Run locally

From the repository root, run `python3 -m http.server 8000` and visit [localhost:8000](http://localhost:8000). No build step or API keys are needed.

## Check changes

```sh
node --check script.js
python3 .github/scripts/check_site.py
```

GitHub Actions runs these checks on pull requests and pushes to `main`. They verify JavaScript syntax, local files and anchors, image alt attributes, unique IDs, accessibility references and the custom domain. Open external project links in a signed-out browser to check public access.

## Update the portfolio

- Edit the introduction, project descriptions, experience, skills and bio in `index.html`. The page works without JavaScript.
- Brush is a team project from Texas State. Its expandable notes explain the implementation without requiring access to the app repository.
- The header and favicon share `images/prompt.svg`. The small workstation image uses pixel scaling, while `images/desk.webp` supplies the larger social preview. If the artwork changes, check the cursor position in `styles.css`.
- Use a public copy of `Jesse-Flynn-Resume.pdf` with contact details suitable for the web.
- Project covers use inline SVG and [a QR code for jflynn.dev](images/site-qr.svg). Each cover plays once as it scrolls into view and replays on mouse hover. The animations in `script.js` respect the visitor’s reduced motion setting.
- Test keyboard navigation, contact links and the mobile menu after changing the layout. Check the static illustrations with reduced motion enabled.

## Fonts

DM Sans and DM Mono are distributed under the SIL Open Font License. See [DM Sans](fonts/dm-sans-license.txt) and [DM Mono](fonts/dm-mono-license.txt).
