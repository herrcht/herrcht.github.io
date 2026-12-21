# Herrcht — Website

Static portal for the Herrcht open-source project. Built with semantic HTML, CSS, and native JavaScript modules; no build step or third-party dependencies are required.

## Local Development

Run a static HTTP server from the project root (ES modules and `fetch` should be tested over HTTP, not `file://`):

```bash
python3 -m http.server 8000

```

Open [http://localhost:8000](http://localhost:8000).

## Releases Integration

`js/config.js` contains the public GitHub Releases API endpoints for `herrcht-server` and `herrcht-client`. `js/releases.js` fetches each repository independently, filters out drafts and prereleases, and displays up to three published releases. Empty responses, HTTP errors, rate limits, and timeouts are handled without affecting the rest of the page.

The browser makes unauthenticated requests to GitHub's public API. API availability and anonymous rate limits are controlled by GitHub.

## Deployment on GitHub Pages

1. Push the contents of this repository to the `main` branch.
2. In repository **Settings → Pages**, select **Deploy from a branch**.
3. Select `main` and `/ (root)` as the publishing source.
4. Save and wait for the Pages deployment.

The site is published at [https://herrcht.fgd-sys.site/](https://herrcht.fgd-sys.site/). The root `index.html` detects the browser language preference and redirects to `pt.html` or `en.html` (default fallback: English). Its game access buttons point to the separate web client at [https://herrcht-client.fgd-sys.site/](https://herrcht-client.fgd-sys.site/). The site uses root-relative paths (`./css`, `./js`, `./assets`), and GitHub Pages serves the custom domain configured in `CNAME`; no redirect backend, secrets, or build pipeline is required.

## Project Structure

```text
.
├── assets/
│   ├── favicon.png
│   └── Icon-192.png
├── css/
│   └── styles.css
├── js/
│   ├── config.js
│   ├── main.js
│   └── releases.js
├── CNAME
├── CODE_OF_CONDUCT.md
├── en.html
├── index.html
├── LICENSE
├── pt.html
├── README.md
├── robots.txt
└── sitemap.xml

```

## Content Maintenance

* Update repository links and factual descriptions in both `en.html` and `pt.html` after checking the source repositories.
* Add central documentation links only after `herrcht-docs` is published.
* Keep the institutional site URL (`https://herrcht.fgd-sys.site/`) separate from the web client URL (`https://herrcht-client.fgd-sys.site/`). Buttons intended to open or play the game must use the client URL.
* Release versions are not hardcoded in the HTML; they are loaded from GitHub at runtime.

## Community Standards

Please read our [Code of Conduct](CODE_OF_CONDUCT.md) before participating in this repository.

## License

This project is licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)**. See the [LICENSE](https://www.google.com/search?q=LICENSE) file for details.