# ksyncode K-Pop Fan Zone

https://ksyncode-kpop.vercel.app

Fanbase independen dari Indonesia dengan pilihan antarmuka Indonesia, Inggris, dan Korea. Pilihan bahasa tersimpan per browser. Judul lagu, berita, kutipan pengguna dan biografi eksternal mengikuti penerbit. Sebagian agenda menyediakan judul dan deskripsi asli dalam bahasa Korea.

Jalankan `node scripts/dev.cjs` dari akar repositori dengan Node 22 atau 24, lalu buka http://127.0.0.1:4178/. Untuk meniru konfigurasi produksi gunakan `vercel dev`. Aplikasi memakai halaman statis dalam `public` dan fungsi Node di `api` tanpa dependensi runtime tambahan. Kode, foto kampanye WebP, font OFL, dan kurasi disimpan di GitHub. Tidak ada Vercel Blob.

## Cara pakai

- Pilih grup dan member di [Artis](https://ksyncode-kpop.vercel.app/#artists). Ikon hati menyimpan grup atau konten di My Bias.
- Saat kamu membuka profil atau memilih grup di Fan Card, pemutar mencari rekaman grup itu yang sudah diterbitkan oleh pengelola situs. Pengunjung tidak perlu memilih file, menghubungkan folder atau membuat akun. Jika audio belum tersedia, kamu bisa melihat judul populer dan membuka halaman artis di Deezer.
- Jika [browser menahan autoplay](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay), ketuk halaman atau tombol putar. Opsi **Putar otomatis**, volume dan bisu tersimpan per browser. Keluar dari profil atau editor untuk menghentikan audio.
- Di tab Profil pilih **Encore** untuk tiket fandom, **Cinema** untuk poster film, **Vinyl** untuk piringan hitam atau **35 mm** untuk dua bingkai film. Pilih warna cetak **Noir**, **Silver** atau **Pearl**. Ikon di samping **Atur ulang** membuka layar penuh. Di HP tegak, **Putar tampilan** memutar pratinjau. Posisi foto, teks dan warna ikut tercetak di PNG dan PDF.
- Di [Rencana konser](https://ksyncode-kpop.vercel.app/#trip) pilih pertunjukan. Tanggal, tempat, dan tujuan dipetakan dari pengumuman. Jika lokasi belum cukup spesifik, pilih bandara sendiri. Harga tiket untuk beberapa pertunjukan tersedia per zona. Ilustrasi zona hanya untuk membandingkan kategori. Cek denah dan ketersediaan di situs penjual.
- Di [Fan Card](https://ksyncode-kpop.vercel.app/#card), pilih salah satu dari 46 grup. Tiap grup punya tiga pilihan teks, termasuk sapaan, slogan, kutipan, nama acara, judul rilisan dan makna nama. Tipe dan sumber tercantum di bawah pilihan aktif. Kamu juga bisa menulis sendiri. Sesuaikan warna, foto dan latar dari Deezer atau perangkatmu. Centang **Foto utuh** atau **Latar utuh** untuk menampilkan seluruh gambar. Foto pribadi diproses di memori browser tanpa unggahan.
- Di HP, ketuk tanda tambah di kartu untuk memilih foto. Geser dengan satu jari dan cubit dengan dua jari pada foto yang ingin diubah. Tab **Foto** juga punya penggeser terpisah untuk foto kamu dan grup, plus pilihan warna. **Atur ulang** mengembalikan posisi dan ukuran kedua gambar tanpa menghapus foto, nama atau kutipan.
- Unduh PNG 2022 × 1275 piksel atau PDF 85,60 × 53,98 mm untuk dicetak 100%. Kartu suvenir ini tidak memberikan akses ke acara. Gunakan foto yang diizinkan untuk tujuanmu.
- [Binder](https://ksyncode-kpop.vercel.app/#binder) menggabungkan entri yang jenis, grup, member, album, era, dan versinya sama. Jumlah nol berarti wishlist. Tautan publik berisi salinan data yang lolos filter di bagian hash URL. Foto, riwayat harga, dan tautan toko tetap privat. Siapa pun dengan tautan dapat membaca salinannya.
- [Paspor](https://ksyncode-kpop.vercel.app/#journal) menyediakan jurnal, rekap tahunan dan poster. [Radar](https://ksyncode-kpop.vercel.app/#radar) memuat pengingat, voting dan kanal. [Fan Space](https://ksyncode-kpop.vercel.app/#fans) memakai akun GitHub untuk publikasi. Draf perlu ditinjau sebelum dikirim.

## Data dan keterbatasan

Roda mouse dan trackpad memakai [Lenis 1.3.32](https://github.com/darkroomengineering/lenis) yang disimpan di `public/vendor/lenis` beserta lisensi MIT. Layar sentuh tetap memakai gulir bawaan. Aktifkan pengaturan kurangi gerakan di perangkat untuk mematikan efek gulir.

- /api/feed?kind=agenda mengadaptasi tanggal dan mengelompokkan acara dari [K-Pop Calendar](https://www.kpopcal.com/data) dengan lisensi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Metode verifikasi kalender](https://www.kpopcal.com/guides/how-we-verify-dates) menggunakan pengumuman publik. Jadwal mengikuti pembaruan sumber, termasuk koreksi tanggal dan lokasi saat membuka rencana dengan ID yang sama. Tidak ada penebakan tempat dari judul berita. Jam tanpa konfirmasi tetap kosong. Tambahan dari [pengumuman Weverse](https://weverse.io/bts/notice/36777) ada di `lib/schedule.js`.
- Langganan kalender per grup tersedia di `/api/calendar?group=BTS`. Impor satu kali ke Google Calendar menghasilkan salinan. Berlangganan URL mengikuti frekuensi sinkronisasi aplikasi kalender pengguna.
- news memakai RSS Soompi dengan cadangan Google News. Penyaringan K-pop berdasarkan judul. kr dan id adalah chart semua genre per negara dari Apple. albums&artist=aespa memakai Deezer atau iTunes. Sampul album dimuat dari penyedia.
- fans membaca GitHub Issues terbuka berawalan [Fan] dari 50 isu terbaru. Moderasi lewat close atau lock. Pengguna perlu akun GitHub untuk mengirim komentar.
- Cache feed publik 30 menit, diskusi 60 detik. Refresh saat membuka halaman dan per 30 menit di tab aktif. Jika sumber gagal, browser dapat menampilkan salinan terakhir dengan waktu pengambilan. Tidak ada push di latar belakang.
- `public/top-tracks.json` memuat 1.140 judul dari [peringkat artis Deezer](https://developers.deezer.com/api/artist/top). Daftar ini memakai ID artis utama, bisa berubah dan belum mencakup oftheblue. Situs mengutamakan judul berperingkat tertinggi yang tersedia dalam koleksi pengelola. Jika satu rekaman gagal, pemutar mencoba pilihan berikutnya untuk artis yang sama.
- Rilis ini belum menyertakan rekaman grup. File yang pernah dipilih di browser pada versi sebelumnya masih bisa diputar untuk grupnya jika belum ada rekaman dari pengelola. Kontrol hapus hanya berlaku untuk salinan lokal di browser.
- Foto koleksi dan salinan audio versi lama tersimpan di IndexedDB. Favorit, jurnal, pilihan member, zona waktu, preferensi suara, rencana dan tugas harian tersimpan di localStorage. Menghapus data situs menghapus data pribadi. Foto kampanye memakai model fiktif.
- `public/groups.json` berisi 46 grup dan 321 entri member termasuk alumni. Sumber termasuk K-Pop Calendar, tautan artikel Wikipedia per grup dan member, [JYP](https://oftheblue.jype.com/profile), serta foto profil Deezer. Biografi dari Wikipedia mengikuti [CC BY-SA](https://creativecommons.org/licenses/by-sa/4.0/). Ulang tahun, riwayat karier, warna, dan pengumuman wajib militer bergantung pada sumber yang sudah terhubung. Statistik era hanya menghitung entri kalender.
- `/api/artist` membaca RSS kanal YouTube. `YOUTUBE_API_KEY` mengaktifkan data live dari API dan `CHECK_SUBTITLES=1` mengaktifkan pemeriksaan tambahan subtitle bila akses diizinkan. `SPOTIFY_CLIENT_ID` dan `SPOTIFY_CLIENT_SECRET` bersifat opsional. Simpan hanya sebagai variabel server. Tanpa akses tambahan, tautan kanal dan katalog publik tetap tersedia. Terjemahan teks pengumuman Korea memakai MyMemory saat diminta dan tautan Google Translate jika gagal.
- `/api/stock` membaca ketersediaan produk Shopify publik di Music Plaza dan Choice Music LA. Pantauan otomatis memeriksa maksimal 12 barang wishlist per putaran.

## Menyediakan musik untuk semua pengunjung

Khusus pengelola situs. Gunakan hanya file yang boleh diterbitkan di situs dan disimpan dalam repositori publik. Semua isi `public` dapat diakses oleh publik, termasuk file yang tidak masuk indeks.

Simpan file yang sudah diizinkan dalam `public/soundtracks/<id artis>/<judul>.mp3`. ID diambil dari properti `deezer` di `public/groups.json`. Contoh jalur untuk BTS adalah `public/soundtracks/6982223/Butter.mp3`. MP3, M4A, WAV dan OGG didukung sesuai kemampuan browser. Judul harus ada di daftar peringkat artis jika tersedia. Huruf besar, spasi dan tanda baca diabaikan saat pencocokan. Periksa nama artis dan isi setiap file sebelum menerbitkan.

Server pengembangan membuat indeks saat dijalankan. Vercel menjalankan `node scripts/soundtracks.cjs` saat build dan membuat `/soundtracks.json` dari file lokal yang ada. Skrip ini tidak mengunduh audio atau meminta akses ke perangkat pengunjung.

## Harga publik

`/api/prices` mencoba halaman rute Traveloka, tiket.com dan AirAsia MOVE, halaman penginapan dekat venue dan sewa mobil. Kode menyimpan URL serta tanggal pemeriksaan tiap harga. Jika halaman tidak dapat dibaca, aplikasi menandai referensi tersimpan atau meminta nilai manual. Data rute dan area tidak menjamin harga khusus tanggal perjalanan, pajak, bagasi, atau stok. Cache server enam jam. Angka yang diedit manual dipertahankan saat penyegaran. Perubahan rute menghapus biaya terkait.

Penginapan dihitung per kamar per malam dan sewa mobil per hari, lalu dibagi jumlah orang. Angkutan lokal dihitung per perjalanan. Nilai yang belum ada ditampilkan di bawah subtotal. Target mingguan menggunakan kekurangan dana per orang dibagi minggu tersisa. Kurs berasal dari [Frankfurter](https://frankfurter.dev/). Tarif ojek memakai acuan zona II dari Kemenhub, sedangkan harga aplikasi berubah mengikuti permintaan.

Kategori Jakarta mengikuti [BTS di tiket.com](https://www.tiket.com/id-id/stories/top-facts/harga-tiket-bts), [BIGBANG di Tirto](https://tirto.id/link-war-tiket-konser-bigbang-jakarta-2027-daftar-harga-hCQR), dan [ENHYPEN di detikPop](https://www.detik.com/pop/korean-wave/d-8566717/daftar-harga-benefit-jadwal-war-tiket-konser-enhypen-jakarta-2027/amp).

Lihat [panduan pengujian](QA.md) dan [catatan desain](DESIGN.md).
