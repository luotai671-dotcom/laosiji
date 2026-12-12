import fs from 'node:fs';

let html = fs.readFileSync('dist/index.html', 'utf8');
html = html.replace(/src="\/favicon\.svg"/g, 'src="./dist/favicon.svg"');
html = html.replace(/href="\/favicon\.svg"/g, 'href="./dist/favicon.svg"');
html = html.replace(/action="\/search\/"/g, 'action="./dist/search/index.html"');
html = html.replace(/href="\/"/g, 'href="./index.html"');
html = html.replace(/href="\/(?!\/)([^"#?]+?)\/"/g, 'href="./dist/$1/index.html"');

fs.writeFileSync('index.html', html, 'utf8');
fs.copyFileSync('dist/robots.txt', 'robots.txt');
console.log('Root index.html updated:', fs.statSync('index.html').size, 'bytes');
console.log('Has inline <style>:', html.includes('<style>'));
console.log('Remaining root-absolute /_astro/ refs:', (html.match(/\/_astro\//g) || []).length);
