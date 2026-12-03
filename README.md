# Mohamed Sabry — Portfolio & owner dashboard

- Site: https://mhmdn0n52-eng.github.io/
- Owner dashboard: https://mhmdn0n52-eng.github.io/admin.html
- Enable GitHub Pages under Settings → Pages → Deploy from a branch → main → /(root).
- `content.json` contains all editable bilingual content, projects, services, accent color, contact links and images. The mockup images are illustrative, not actual screenshots.
- For publishing from the dashboard, create a short-lived fine-grained GitHub personal access token limited to this repository with Contents: Read and write. Enter it only on the official HTTPS dashboard. Never send the token in chat, store it in a file, or commit it. The dashboard keeps it in page memory only; logout clears it. No third-party scripts are loaded by the dashboard.
- The dashboard also supports local editing and JSON export without a token; this mode does not publish. Upload an exported JSON file via GitHub's editor if needed.
- GitHub Pages is static hosting; the dashboard interface is public but writes require GitHub authorization. All published content and images are public. No separate server authentication, analytics, or database is included.
