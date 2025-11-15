const express = require('express');
const router = express.Router();
const http = require('http');
const https = require('https');

function isBlockedHost(hostname){
  const h = String(hostname || '').toLowerCase();
  if (h === 'localhost' || h === '127.0.0.1' || h === '::1') return true;
  return false;
}

router.get('/image-proxy', (req, res) => {
  const src = req.query.url;
  if (!src) return res.status(400).send('url required');
  let u;
  try { u = new URL(src); } catch { return res.status(400).send('invalid url'); }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return res.status(400).send('unsupported protocol');
  if (isBlockedHost(u.hostname)) return res.status(400).send('blocked host');
  const client = u.protocol === 'https:' ? https : http;
  const r = client.get(u, resp => {
    const ct = resp.headers['content-type'] || 'application/octet-stream';
    res.setHeader('Content-Type', ct);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    resp.pipe(res);
  });
  r.on('error', () => res.status(502).send('bad gateway'));
});

module.exports = router;