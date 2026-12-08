// GitHub Pages serves 404.html for unknown paths; reuse the app shell so deep links work after refresh.
import fs from 'node:fs';
fs.copyFileSync('dist/index.html', 'dist/404.html');
fs.writeFileSync('dist/.nojekyll', '');
console.log('SPA fallback written');
