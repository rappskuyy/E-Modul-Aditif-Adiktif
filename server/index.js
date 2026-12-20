import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { networkInterfaces } from 'node:os';

const { cari, penggunaDari, Galat } = await import('./api.js'), { mulaiSinkron } = await import('./sheets.js');
const AKAR = join(dirname(fileURLToPath(import.meta.url)), '..');
const JENIS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const KEAMANAN = { 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'same-origin', 'Content-Security-Policy': "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'; form-action 'self'" };

function badan(req, maks) {
  return new Promise((ya, tidak) => {
    const p = []; let n = 0, lebih = false;
    req.on('data', (b) => { n += b.length; if (n > maks) { lebih = true; p.length = 0; } else if (!lebih) p.push(b); });
    req.on('end', () => lebih ? tidak(new Galat(413, 'Berkas terlalu besar. Batasnya 8 MB.')) : ya(Buffer.concat(p)));
    req.on('error', tidak);
  });
}
const kirim = (res, kode, isi) => { if (res.headersSent) return; res.writeHead(kode, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(isi)); };

async function api(req, res, url) {
  try {
    const x = cari(req.method, url.pathname);
    if (!x) throw new Galat(404, 'Alamat tidak ditemukan.');
    const token = /(?:^|;\s*)emodul=([a-f0-9]{64})/.exec(req.headers.cookie || '')?.[1], u = penggunaDari(token);
    if (x.peran && !u) throw new Galat(401, 'Silakan masuk dulu.');
    if (x.peran && !x.peran.includes(u.peran)) throw new Galat(403, 'Akunmu tidak punya akses ke bagian ini.');
    let isi = {}, mentah = null;
    if (req.method !== 'GET') {
      mentah = await badan(req, url.pathname === '/api/unggah' ? 8 * 1024 * 1024 : 2 * 1024 * 1024);
      if (url.pathname !== '/api/unggah' && mentah.length) { try { isi = JSON.parse(mentah.toString('utf8')) || {}; } catch { throw new Galat(400, 'Data tidak terbaca.'); } }
    }
    const lokal = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
    const hasil = await x.fn({ req, res, u, token, a: x.a, isi, mentah, kueri: url.searchParams, lokal });
    if (hasil !== undefined) kirim(res, 200, hasil);
  } catch (e) {
    if (!(e instanceof Galat)) console.error(e);
    kirim(res, e.kode || 500, { galat: e instanceof Galat ? e.message : 'Terjadi kesalahan di server. Coba lagi sebentar.' });
  }
}
async function statis(res, jalur) {
  let p; try { p = decodeURIComponent(jalur); } catch { p = '/'; }
  const dasar = p.startsWith('/bersama/') ? AKAR : join(AKAR, 'public');
  let berkas = join(dasar, p);
  if (!berkas.startsWith(dasar + sep) || !extname(berkas)) berkas = join(AKAR, 'public', 'index.html');
  try {
    const d = await readFile(berkas), e = extname(berkas);
    res.writeHead(200, { ...KEAMANAN, 'Content-Type': JENIS[e] || 'application/octet-stream', 'Cache-Control': e === '.woff2' ? 'public, max-age=604800' : 'no-cache' }); res.end(d);
  } catch { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Tidak ditemukan'); }
}

const PORT = Number(process.env.PORT) || 3000, HOST = process.env.HOST || '0.0.0.0';
export const server = createServer((req, res) => { const url = new URL(req.url, 'http://x'); if (url.pathname.startsWith('/api/')) api(req, res, url); else statis(res, url.pathname); });
server.listen(PORT, HOST, () => {
  mulaiSinkron();
  const port = server.address().port;
  console.log(`\nE-modul siap dibuka di http://localhost:${port}`);
  if (HOST === '0.0.0.0') for (const n of Object.values(networkInterfaces()).flat()) if (n.family === 'IPv4' && !n.internal) console.log(`Dari laptop murid (jaringan yang sama): http://${n.address}:${port}`);
});
