# Pengujian ksyncode

Gunakan Python 3, Playwright dan PyMuPDF. Jalankan `node scripts/dev.cjs`, lalu dari terminal lain jalankan perintah berikut. Untuk menguji produksi, tambahkan URL lengkap dengan garis miring terakhir sebagai argumen pertama.

```sh
python -m pip install playwright pymupdf
python -m playwright install chromium webkit
python tests/smoke.py
python tests/studio.py
python tests/layout.py
python tests/scroll.py
python tests/gestures.py
python tests/music.py
```

## Cakupan

- `smoke.py` menjalankan alur ponsel dari pencarian, profil, musik latar dan simpanan hingga pengingat, perencanaan biaya bersama, binder, duplikat, pratinjau forum, jurnal, unduhan dan lima permainan. Tidak menerbitkan tulisan, membeli tiket atau melakukan voting.
- `music.py` memakai file WAV berisi hening dan metadata ID3 tanpa rekaman. Tes memeriksa urutan peringkat, keutamaan tag artis, penolakan awal, ketukan pertama, pergantian profil, penyimpanan sesudah muat ulang, kontrol volume, penghapusan, dan ketiadaan permintaan media eksternal maupun POST.
- `studio.py` memeriksa 138 pilihan kutipan, tautan HTTPS dan penanda pilihan. Saat memeriksa seluruh katalog, pengujian memakai pengganti foto lokal. Unduhan dan cetak memakai foto grup yang dimuat dari sumbernya. Pengujian juga mencakup foto rusak, kontrol potong, nama Korea, perubahan bahasa tanpa kehilangan isian, ukuran PNG, halaman PDF dan ukuran cetak CSS. Simulasi revisi jadwal di browser memeriksa tanggal, pemetaan bandara dan retensi isian anggaran.
- `layout.py` memeriksa 15 tampilan dalam tiga bahasa di 11 lebar dari 320 sampai 1920 piksel. Pemeriksaan meliputi lebar halaman, batas teks yang terlihat, pilihan formulir, tombol, dan kanvas.
- `scroll.py` mengukur posisi di tengah dan akhir guliran mouse, penghentian momentum saat pindah halaman, gulir dalam dialog, navigasi keyboard dan perubahan preferensi gerak. Emulasi sentuh Chromium dan WebKit mencakup empat halaman di lima ukuran, termasuk lanskap 844 × 390.
- `gestures.py` mengirim kontak sentuh ke Chromium untuk memilih foto, menggeser, mencubit dan mengatur ulang kedua gambar. Tes ini memeriksa posisi kartu dan kolom aktif di tujuh ukuran, navigasi dengan tombol panah, validasi nama dan empat panel dalam tiga bahasa di Chromium serta WebKit.
- Pengujian memakai profil browser baru. Data publik dapat berubah. Beberapa langkah memerlukan internet serta minimal satu konser mendatang di Indonesia.
- Emulasi tidak mencakup semua papan ketik virtual, perangkat fisik dan kombinasi browser. Tes tautan kutipan memeriksa alamat yang ditampilkan. Situs sumber dapat memindahkan artikel atau membatasi akses.
- Uji fisik tetap bergantung pada driver printer. Pilih ukuran asli tanpa opsi penyesuaian kertas, lalu ukur hasilnya. Kartu tidak memiliki fungsi identitas pemerintah atau akses konser.

## Pengecekan rilis

Periksa tautan grup, pengumuman sumber dan perbedaan angka harga publik serta referensi. Coba panggil `/api/feed?kind=agenda`, `/api/artist?name=BTS&handle=BANGTANTV`, `/api/calendar?group=BTS` dan `/api/prices?from=BPN&to=CGK&place=GBK&currency=IDR`. Bandingkan alias produksi dengan commit di branch main.

## Pemeriksaan desain untuk perubahan formulir, gulir, dan Fan Card

Catatan ini berlaku untuk tampilan dan interaksi yang diuji pada rilis ini. Batas pengujian perangkat dan sumber eksternal ada di bagian cakupan.

### Fungsi dan keterbacaan

- R-02 PASS. Teks antarmuka memakai titik dan pemisah pendek. `eventText` juga membersihkan pemisah panjang dari agenda.
- R-03 PASS. `layout.py` lulus 495 kombinasi. `scroll.py` lulus 40 tampilan sentuh. `gestures.py` memeriksa 96 tampilan panel dan 28 kombinasi fokus serta posisi kartu.
- R-17 PASS. Jumlah pilihan dihitung dari katalog. Angka anggaran bersumber dari isian dan rujukan harga.
- R-18 PASS. Editor menampilkan teks pilihan bersumber, tanpa testimoni rekaan.
- R-23 PASS. Bingkai foto instan menampilkan nama yang dimasukkan pengguna. Nama fandom dan tanggal debut diambil dari katalog.
- R-24 PASS. Tautan navigasi utama memiliki rute yang diperiksa di `layout.py`.
- R-25 PASS. Rasio kontras warna isian terhadap latar halaman 17,59 banding 1. Label dan fokus merah pada dialog masing-masing 10,69 dan 6,33 banding 1.
- R-26 PASS. `studio.py` mengaktifkan seluruh pilihan kutipan, kontrol foto, permintaan cetak dan unduhan. `smoke.py` menjalankan penyimpanan formulir.
- R-27 PASS. Editor menyediakan area foto kosong, status pemuatan, kesalahan berkas dan pilihan latar sendiri.
- R-28 PASS. Petunjuk cetak langsung menjelaskan ukuran dan skala. Tidak ada FAQ tambahan.
- R-32 PASS. `scroll.py` membuka formulir dengan Enter, menutup dengan Escape dan memeriksa fokus Tab. `gestures.py` berpindah panel dengan tombol panah dan memastikan isian yang tidak valid kembali mendapat fokus.
- R-33 PASS. Perubahan disimpan di JS, HTML dan CSS situs. Tidak diperlukan skrip eksternal untuk menerapkan tampilan.
- R-34 PASS. Satu tema sinematik dengan aturan cetak tersendiri diuji dalam mode layar dan cetak.
- R-35 PASS. Keenam skrip Playwright lulus di server lokal. Langkah klik dapat diulang dari folder `tests`.
- R-36 PASS. Ukuran ekspor dibaca dari berkas aktual. Tidak ada janji kecepatan atau sertifikasi.
- R-37 PASS. Arah visual mengikuti brief sinematik dan referensi kartu serta formulir di `DESIGN.md`.
- R-38 PASS. Setiap kutipan memiliki URL sumber di `quotes.js` dan tautan aktif di editor.
- R-39 PASS. Pilihan memakai tombol dengan `aria-pressed`, label bawaan dan fokus terlihat. Efek gerak mengikuti preferensi perangkat.
- R-40 PASS. Kanvas, foto grup dan sampul memiliki dimensi. Sampul diprioritaskan dan Lenis dimuat lokal dengan `defer`.

### Pilihan visual

- R-01 PASS. Gradasi menjaga kontras teks di atas foto. Sisi tiket memakai warna fandom pilihan pengguna.
- R-04 PASS. Ikon unggah, unduh dan centang menandai tugas atau pilihan. Sketsa di tepi tiket hanya tercetak pada Encore.
- R-06 PASS. Bebas Neue mengacu pada poster konser. Teks isian memakai huruf biasa untuk nama dan angka.
- R-07 PASS. Garis perforasi membatasi potongan tiket. Formulir memakai garis fokus tersendiri.
- R-08 PASS. Panah hanya menunjukkan arah perpindahan atau pemilih.
- R-09 PASS. Status pilihan menggunakan tanda centang dan garis.
- R-10 PASS. Dialog formulir memakai latar solid. Pratinjau imersif mengambil warna dari kanvas.
- R-12 PASS. Bayangan pada pratinjau memisahkan benda cetak dari meja kerja.
- R-13 PASS. Garis fokus tidak memakai efek cahaya menyebar.
- R-14 PASS. Foto koleksi, ringkasan biaya dan pemilih kutipan punya struktur berbeda sesuai konten.
- R-19 PASS. Gerakan berhenti ketika dialog aktif. Preferensi kurangi gerakan menonaktifkan interpolasi.
- R-22 PASS. Bentuk potret kosong menunjukkan lokasi foto pada kartu.

### Identitas dan konsistensi

- PASS. ENERGY 3, RHYTHM 3 dan MOTION 2 tercatat di `DESIGN.md`.
- PASS. Foto panggung, daftar rapat dan transisi singkat mewujudkan ketiga pilihan tersebut.
- PASS. Pratinjau kartu, jadwal konser dan foto koleksi menjadi fokus masing-masing halaman.
- PASS. Jarak antarbagian memisahkan perjalanan, harga dan pengaturan foto.
- PASS. Merah menandai pilihan dan fokus. Warna suvenir mengikuti grup atau pilihan pengguna.
- PASS. Logo bersudut dan judul poster menghubungkan kartu dengan situs.
- PASS. Referensi desain serta kebutuhan awal dicatat di `DESIGN.md`.
- C-1 PASS. Formulir perjalanan memisahkan jadwal otomatis dari isian biaya.
- C-2 PASS. `studio.py` menguji pilihan, isian sendiri dan unduhan melalui tombol serta ikon.
- C-3 PASS. Setiap bagian editor mengubah hasil atau memberi petunjuk cetak.
- C-4 PASS. Pengujian mencakup putar layar, dialog pendek dan keyboard.
- C-5 PASS. Foto berasal dari pilihan pengguna atau sumber grup. Tidak ada klaim dukungan resmi.
- R-05 PASS. Ringkasan perjalanan berbentuk struk. Halaman kartu menggunakan pratinjau dan editor.
- R-11 PASS. Kolom memiliki batas membulat, slider memakai pegangan bulat dan sakelar menandai mode foto utuh.
- R-15 PASS. Tindakan menyebut hasil seperti Unduh PDF dan Ganti foto.
- R-16 PASS. Petunjuk menjelaskan penyimpanan foto dan pencetakan dalam bahasa sehari-hari.
- R-20 PASS. Bias, fandom dan tahun bergabung tetap menjadi isi utama suvenir.
- R-21 PASS. Tema arang mengikuti arahan sinematik. Ringkasan harga memakai warna kertas.
- R-29 PASS. Arang, putih hangat dan merah menjadi palet utama. Bingkai kartu mengikuti palet cetak terpisah.
- R-30 PASS. Komposisi potret dan bidang grup menggunakan geometri kartu khusus di `drawPass`.
- R-31 PASS. Tujuan tata letak, warna, jarak, foto dan gerak tercantum di `DESIGN.md`.
