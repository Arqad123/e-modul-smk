require('dotenv').config();
const express = require('express');
const os = require('os');
const kelas = require('./data/kelas.json');

const app = express();
require('./lib/auth')(app, { brand: 'SMK Teknologi Bangsa', warna: '#0f766e', slogan: 'E-modul dan jobsheet jurusan TKJ untuk kelas XI dan XII.', loginBg: '', aksi: {} });
app.use(express.static(require('path').join(__dirname, 'public')));
const PORT = process.env.PORT || 4003;
const HOST = process.env.HOST || '0.0.0.0';
const NC = (process.env.NEXTCLOUD_URL || '').replace(/\/$/, '');
const F1 = `${NC}/index.php/apps/files/?dir=/${process.env.FOLDER_1}`;
const F2 = `${NC}/index.php/apps/files/?dir=/${process.env.FOLDER_2}`;

function halaman(crumb, isi) {
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>SMK Teknologi Bangsa</title><link rel="stylesheet" href="/style.css"></head><body>
  <div class="top"><div class="logo">SMK Teknologi Bangsa<span>E-Modul Jurusan TKJ</span></div><div class="who">peserta_01 &middot; replika <b>${os.hostname()}</b></div></div>${crumb === 'Beranda' ? `<section class="hero"><div class="hin"><div><h2>Belajar Jaringan dari Mana Saja</h2><p>E-modul dan jobsheet jurusan TKJ untuk kelas XI dan XII.</p><div class="chips"><span>Teknik Komputer &amp; Jaringan</span><span>Kurikulum Merdeka</span><span>Uji kompetensi Maret</span></div></div><svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="38"/><circle cx="75" cy="75" r="14" fill="rgba(0,0,0,.3)"/><path d="M70 20h10v20H70zM70 110h10v20H70zM20 70h20v10H20zM110 70h20v10h-20z"/></svg></div></section>` : ''}
  <div class="crumb">${crumb}</div><div class="wrap"><div>${isi}</div><div>
    <div class="blk"><h4>Berkas</h4><a href="${F1}" target="_blank">E-Modul</a><a href="${F2}" target="_blank">Kumpulkan jobsheet</a></div>
    <div class="blk"><h4>Info</h4>Uji kompetensi: Maret</div></div></div></body></html>`;
}

app.get('/', (req, res) => {
  const daftar = kelas.map(m => `<a class="course" href="/k/${m.kode}"><span class="k">${m.kode}</span>
    <span><b>${m.nama}</b><small>${m.ket} &middot; ${m.sesi.length} sesi</small></span></a>`).join('');
  res.send(halaman('Beranda', `<h1>Mata pelajaran</h1>${daftar}`));
});

app.get('/k/:kode', (req, res) => {
  const m = kelas.find(x => x.kode === req.params.kode);
  if (!m) return res.status(404).send(halaman('<a href="/">Beranda</a>', '<div class="err">Data tidak ditemukan.</div>'));
  const sesi = m.sesi.map((s, i) => `<div class="week"><span class="n">Sesi ${i + 1}</span><span class="t">${s}</span><a href="${F1}" target="_blank">Materi</a></div>`).join('');
  res.send(halaman(`<a href="/">Beranda</a> / ${m.nama}`, `<h1>${m.nama}</h1>${sesi}<a class="btn" href="${F2}" target="_blank">Kumpulkan jobsheet</a>`));
});

app.get('/health', (req, res) => res.json({ status: 'ok', replika: os.hostname() }));
app.listen(PORT, HOST, () => console.log(`SMK Teknologi Bangsa berjalan di http://${HOST}:${PORT}`));
