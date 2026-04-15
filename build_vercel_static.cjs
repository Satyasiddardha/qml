const fs = require("fs");
const path = require("path");

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function copyFileSafe(src, dst) {
  if (!fs.existsSync(src)) {
    throw new Error(`Missing required file: ${src}`);
  }
  fs.copyFileSync(src, dst);
}

function copyCssAssets(srcDir, outDir) {
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".css")) continue;
    copyFileSafe(path.join(srcDir, entry.name), path.join(outDir, entry.name));
  }
}

function buildHtml() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Quantum Vision Studio</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800&family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/react-app.css" />
  <link rel="stylesheet" href="/react-ui-fix.css" />
</head>
<body>
  <div id="root"></div>
  <script>
    // Set this to your deployed Flask backend URL (no trailing slash), e.g.
    // window.__API_BASE_URL = "https://your-backend.onrender.com";
    window.__API_BASE_URL = window.__API_BASE_URL || "";
  </script>
  <script src="/react-app.js"></script>
</body>
</html>
`;
}

function main() {
  const root = __dirname;
  const outDir = path.join(root, "vercel_static");
  ensureDir(outDir);

  copyFileSafe(path.join(root, "ui_static", "react-app.js"), path.join(outDir, "react-app.js"));
  copyCssAssets(path.join(root, "ui_static"), outDir);
  fs.writeFileSync(path.join(outDir, "index.html"), buildHtml(), "utf8");

  console.log(`Prepared static Vercel output in: ${outDir}`);
}

main();
