import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync, existsSync } from 'fs';

const DEPLOY_DIR = 'docs';
const VARIANT_DIR = `${DEPLOY_DIR}/starter-app`;

// Clean and create variant directory (preserves other variants in docs/)
rmSync(VARIANT_DIR, { recursive: true, force: true });
mkdirSync(`${VARIANT_DIR}/dist-embed`, { recursive: true });

// Copy index.html with path adjusted for flat deploy structure
let html = readFileSync('examples/index.html', 'utf8');
html = html.replace('../dist-embed/', './dist-embed/');
writeFileSync(`${VARIANT_DIR}/index.html`, html);

// Copy dist-embed contents
cpSync('dist-embed', `${VARIANT_DIR}/dist-embed`, { recursive: true });

// Create root landing page if it doesn't exist
if (!existsSync(`${DEPLOY_DIR}/index.html`)) {
  writeFileSync(`${DEPLOY_DIR}/index.html`, `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AddSearch Demo Variants</title>
  </head>
  <body>
    <h1>AddSearch Demo Variants</h1>
    <ul>
      <li><a href="./starter-app/">Starter App</a></li>
    </ul>
  </body>
</html>
`);
}

console.log('Done! Built files are in docs/starter-app/. Commit and push to deploy.');
