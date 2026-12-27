// Sends the built site files to Cloudflare Pages and prints the manifest for the deployment call.
// node upload-pages.js <built site folder> <file holding a short-lived upload token>   (no token: only prints the manifest)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [root, tokenFile] = process.argv.slice(2);
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain' };
const files = fs.readdirSync(root, { recursive: true }).filter((f) => fs.statSync(path.join(root, f)).isFile() && !['_headers', '_redirects', '_worker.js', '_routes.json'].includes(f));
const manifest = {}, body = [];
for (const f of files) {
  const value = fs.readFileSync(path.join(root, f)).toString('base64');
  const key = crypto.createHash('sha256').update(value + path.extname(f).slice(1)).digest('hex').slice(0, 32);
  manifest['/' + f.split(path.sep).join('/')] = key;
  body.push({ key, value, metadata: { contentType: mime[path.extname(f)] || 'application/octet-stream' }, base64: true });
}
const post = async (at, data, token) => {
  const r = await fetch('https://api.cloudflare.com/client/v4/pages/assets/' + at, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  const j = await r.json();
  if (!r.ok || !j.success || j.result?.unsuccessful_keys?.length) throw new Error(at + ' failed: ' + r.status + ' ' + JSON.stringify(j.errors));
};
(async () => {
  if (tokenFile) {
    const token = fs.readFileSync(tokenFile, 'utf8').trim();
    await post('upload', body, token);
    await post('upsert-hashes', { hashes: Object.values(manifest) }, token);
    console.error(files.length + ' files uploaded');
  }
  console.log(JSON.stringify(manifest));
})().catch((e) => { console.error(e.message); process.exitCode = 1; });
