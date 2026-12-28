# ksyncode K-Pop Fan Zone

https://ksyncode-kpop.vercel.app

Fan hub independen Indonesia. Jalankan dengan Vercel CLI menggunakan vercel dev di root. Tanpa dependensi runtime tambahan. Push ke main memicu deployment produksi. Kode, foto WebP, font berlisensi OFL dan data kurasi tersimpan di GitHub. Tidak ada Vercel Blob.

- /api/feed?kind=agenda mengadaptasi tanggal dan mengelompokkan acara dari [K-Pop Calendar](https://www.kpopcal.com/data) dengan lisensi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Sumber umumnya diperbarui mingguan. Jam tanpa konfirmasi tetap kosong.
- news memakai RSS Soompi dengan cadangan Google News. Penyaringan K-pop berdasarkan judul. kr dan id adalah chart semua genre per negara dari Apple. albums&artist=aespa memakai Deezer atau iTunes. Sampul album dimuat dari penyedia.
- fans membaca GitHub Issues terbuka berawalan [Fan] dari 50 isu terbaru. Moderasi lewat close atau lock. Pengguna perlu akun GitHub untuk mengirim komentar.
- Cache feed publik 30 menit, diskusi 60 detik. Refresh saat membuka halaman dan per 30 menit di tab aktif. Jika sumber gagal, browser dapat menampilkan salinan terakhir dengan waktu pengambilan. Tidak ada push di latar belakang.
- Favorit, pilihan member, zona waktu dan tugas harian di localStorage. Data member dan tanggal spesial disunting di public/app.js. Foto kampanye sintetis dan tidak mewakili grup asli.

Uji manual di /responsive.html dan /. Cek navigasi keyboard, ganti zona waktu, tambah kalender, simpan koleksi, buka kembali My Bias, cari member, ubah negara chart, dan uji saat sumber tidak merespons.
