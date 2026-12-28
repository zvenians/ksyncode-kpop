# Pengujian ksyncode

Gunakan Python 3, Playwright Chromium dan PyMuPDF. Jalankan `node scripts/dev.cjs`, lalu dari terminal lain jalankan perintah berikut. Untuk menguji produksi, tambahkan URL lengkap dengan garis miring terakhir sebagai argumen pertama.

```sh
python -m pip install playwright pymupdf
python -m playwright install chromium
python tests/smoke.py
python tests/studio.py
python tests/layout.py
```

## Cakupan

- `smoke.py` menjalankan alur ponsel dari pencarian, profil, musik lokal hening dan simpanan hingga pengingat, perencanaan biaya bersama, binder, duplikat, pratinjau forum, jurnal, unduhan dan lima permainan. Tidak menerbitkan tulisan, membeli tiket atau melakukan voting.
- `studio.py` memeriksa pergantian grup, pilihan kutipan, foto lokal, kontrol potong, nama Korea, perubahan bahasa tanpa kehilangan isian, ukuran PNG, halaman PDF, serta ukuran cetak CSS. Di akhir pengujian, simulasi revisi jadwal di browser memeriksa tanggal, pemetaan bandara, dan retensi isian anggaran. Tidak ada revisi yang dikirim ke server.
- `layout.py` memeriksa 15 tampilan, tiga bahasa dan lebar 320, 390, 768, 1101 dan 1366 piksel dengan gerak terbatas. Pemeriksaan ini mendeteksi limpahan horizontal satu halaman. Tab yang dapat digeser diuji terpisah saat inspeksi visual.
- Pengujian memakai profil Chromium baru. Data publik dapat berubah. Beberapa langkah memerlukan internet serta minimal satu konser mendatang di Indonesia.
- Uji fisik tetap bergantung pada driver printer. Pilih ukuran asli tanpa opsi penyesuaian kertas, lalu ukur hasilnya. Kartu tidak memiliki fungsi identitas pemerintah atau akses konser.

## Pengecekan rilis

Periksa tautan grup, pengumuman sumber dan perbedaan angka harga publik serta referensi. Coba panggil `/api/feed?kind=agenda`, `/api/artist?name=BTS&handle=BANGTANTV`, `/api/calendar?group=BTS` dan `/api/prices?from=BPN&to=CGK&place=GBK&currency=IDR`. Bandingkan alias produksi dengan commit di branch main.
