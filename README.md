# ehmerr.github.io

Personal site of Ahmar Rahmani, Software Engineer I (DevOps): one page with About, What I Do,
Featured Work, Experience and Contact.

## Develop

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # outputs dist/
```

## Edit content

**Everything written on the site is in [`content.yaml`](content.yaml)**: your name and role, the About
cards, What I Do, every project and experience line, education, section headings and contact details.
Open it, change the text after the colon, save. With `npm run dev` running, the page updates instantly.

```yaml
experience:
  - title: Software Engineer I (DevOps) @ BytePe
    when: Jun 2026 – present
    place: Noida
    groups:
      - heading: monitoring          # one tab under "What I shipped"
        points:                      # one line each
          - Set up Grafana and Prometheus for all three environments.
```

Rules:

- Keep the indentation (spaces, not tabs). Items in a list start with `- `.
- No quotes needed, **except** when the text contains `: ` (colon + space), starts with
  `#`, `[`, `{`, `*`, `&`, `!` or `'`, or is a colour like `'#5CC8FF'`.
- A project's `category` becomes a filter button; its `art` picks the picture (ota, metrics, vitals,
  data, cost, ai, logs).
- To add a job, copy a whole `- title:` block and edit it. The newest job goes first.

If something is mistyped, the terminal (and the browser, during `npm run dev`) tells you the line:

```
content.yaml needs a fix:
  • line 101: experience › item 1 › title is missing or empty
```

To swap the resume, put the new PDF in `public/` and update `resume.file` and `resume.updated`,
then run `npm run images` to redraw the resume thumbnail and the link-preview card (`public/og.png`).

How the site looks in Google and link previews is under `seo:`; visitor stats are under `analytics:`
(put your GoatCounter code there; only the live site counts visits).

Layout and motion live in `src/site/`: one component and one stylesheet per section, with the shared
effects (tilt, glow, parallax, count-up) in `src/site/fx.js`. You shouldn't need to touch them to change text.

## Check

```bash
npm run check           # renders the page in a simulated browser, then tries the menu, project filter and pop-ups
npm run check:reduced   # the same, with reduced motion switched on
npm run shots           # desktop + phone screenshots of every section into shots/ (needs Playwright's Chromium)
```

One-time setup for `shots` and `images`:

```bash
npx playwright install chromium
sudo apt-get install -y libnss3 libnspr4 libasound2t64 poppler-utils webp
```

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds (pre-rendering the page into
`dist/index.html`), runs `npm run check`, and only then publishes `dist/` to GitHub Pages. In the repo settings, Pages → Source must be set to **GitHub Actions**.
