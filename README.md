# [jflynn.dev](https://jflynn.dev)

My DevOps and software development portfolio. GitHub Pages serves the files at the repository root. The site uses plain HTML, CSS, and JavaScript with local fonts and artwork.

## Run locally

From the repository root, run `python3 -m http.server 8000` and visit [localhost:8000](http://localhost:8000). No build step or API keys are needed.

## Check changes

```sh
node --check script.js
python3 .github/scripts/check_site.py
```

The GitHub Actions workflow runs these checks for pull requests and pushes to `main`. They check JavaScript syntax, local links, assets, duplicate IDs, project filters, image alt attributes, and the custom domain. Check external demos separately.

## Update the site

- Edit the profile, work history, and project details in `index.html`. The terminal reads its project and skill lists from the page.
- Replace `Jesse-Flynn-Resume.pdf` with a public copy when updating experience or contact information.
- Keep the project artwork in a three-column, two-row sprite sheet. Set each project's image position and background in `styles.css`.
- Check the project filters, keyboard navigation, network simulation, drawing pad, and terminal on a small screen as well as a desktop. The network demo is a local simulation. The terminal only handles predefined portfolio commands.

## Fonts

DM Sans and DM Mono are distributed under the SIL Open Font License. See [DM Sans](fonts/dm-sans-license.txt) and [DM Mono](fonts/dm-mono-license.txt).
