# dentalquotes.ie

Independent, information-first Irish guide to private dental costs (composite bonding, dental implants, Invisalign, veneers). An optional 6-step quote request at the bottom of each page introduces patients who ask to one local clinic.

- Static pre-rendered pages: `scripts/build-site.ts` writes every route into `dist/`.
- Quiz and Med 2 calculator: React islands in `src/components/`, bundled by Vite to `dist/assets/app.js`.
- Lead capture: set `LEAD_WEBHOOK_URL` in `src/config.ts` to the Apps Script web app URL from `apps-script/Code.gs`.

## Build and deploy

```bash
npm install
npm run build
# publish dist/ to the gh-pages branch (custom domain via public/CNAME)
```

## DNS (Register365)

Point `dentalquotes.ie` at GitHub Pages:

- `@` A records: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
- `www` CNAME: darragh-ops.github.io

Then enable "Enforce HTTPS" in the repository's Pages settings once the certificate is issued.
