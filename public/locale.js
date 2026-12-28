'use strict'
// Keep form values, filter ids, links and user files unchanged when switching language.
const languagePicker = document.getElementById('language')
let language = 'id',
  locale = 'id-ID'
try {
  languagePicker.value = localStorage.getItem('language') || 'id'
} catch {}
const words = new Map()
function vocabulary(data) {
  for (const line of data.trim().split('\n')) {
    const [id, en, ko] = line.split('|')
    words.set(id, { id, en, ko })
  }
}
vocabulary(`
Bahasa|Language|언어
Navigasi utama|Main navigation|주 메뉴
Beranda|Home|홈
Artis|Artists|아티스트
Jadwal|Schedule|일정
Konser|Concerts|콘서트
Berita|News|뉴스
Chart|Charts|차트
Koleksi|Collection|컬렉션
Cari|Search|검색
Menu|Menu|메뉴
Pilih bias kamu|Pick your bias|최애 고르기
Grup fiktif untuk sampul fanbase|Fictional group on the cover|가상의 그룹 커버
Grup fiktif berlatar merah|Fictional group in red|빨간 배경의 가상 그룹
Grup fiktif berlatar biru|Fictional group in blue|파란 배경의 가상 그룹
Binder merah|Red binder|빨간 바인더
Binder photocard merah|Red photocard binder|빨간 포토카드 바인더
Lightstick di arena konser|Light sticks in the crowd|공연장의 응원봉
Cek peringkat|See the charts|순위 보기
Cari konser|Find a show|공연 찾기
Buka koleksi|Open collection|컬렉션 열기
Sebelumnya|Previous|이전
Selanjutnya|Next|다음
Radar & voting|Radar & voting|알림 및 투표
Paspor|Passport|여권
Permainan|Games|게임
Panduan & sumber|Help & sources|도움말 및 출처
Fanbase independen Indonesia. Model pada sampul kampanye bersifat fiktif.|Independent fanbase in Indonesia. The campaign covers feature fictional models.|인도네시아 독립 팬 커뮤니티입니다. 캠페인 커버 속 모델은 가상 인물입니다.
Tutup|Close|닫기
Penyimpanan browser penuh. Kosongkan ruang untuk menyimpan.|Your browser is out of space. Free up some storage to save.|브라우저 저장 공간이 부족해요. 공간을 확보해 주세요.
Tanggal belum tersedia|Date to be announced|날짜 미정
Lihat semua|See all|전체 보기
Direktori artis|Artists|아티스트
Profil artis|Artist profile|아티스트 소개
Rencana konser|Concert trip|콘서트 여행 계획
Paspor fandom|Fandom passport|팬덤 여권
Binder bersama|Shared binder|공유 바인더
Tautan disalin|Link copied|링크를 복사했어요
Salin tautan|Copy link|링크 복사
Memuat data…|Loading data…|데이터를 불러오는 중…
Pembaruan gagal.|Update failed.|업데이트 실패
Coba lagi|Try again|다시 시도
Tiket|Tickets|티켓
Music show|Music show|음악 방송
Hari spesial|Special days|기념일
Penghargaan|Awards|수상 내역
Rilis|Release|발매
Comeback|Comeback|컴백
Festival|Festival|페스티벌
Lainnya|Other|기타
Premiere|Premiere|최초 공개
Anniversary|Anniversary|데뷔 기념일
Ulang tahun|Birthday|생일
Hapus dari simpanan|Unsave|저장 취소
Simpan|Save|저장
hari|days|일
jam|hours|시간
menit lagi|minutes left|분 남음
Jam menyusul|Time TBA|시간 미정
Tentatif|Tentative|잠정
sampai|to|~
+ Kalender|+ Calendar|+ 캘린더
Hitung biaya|Plan trip|경비 계산
Sumber|Source|출처
Semua berita|All news|전체 뉴스
Cari berita|Search news|뉴스 검색
Korea|Korea|한국
Indonesia|Indonesia|인도네시아
Cari lagu atau artis|Search for songs or artists|곡 또는 아티스트 검색
Semua|All|전체
Diikuti|Following|팔로우 중
Cari grup atau member|Find a group or member|그룹 또는 멤버 검색
Mendatang|Upcoming|예정
Arsip|Past|지난 일정
Cari acara atau kota|Find an event or city|행사 또는 도시 검색
Penjualan|Ticket sales|예매 일정
Cari negara, kota, atau artis|Find a country, city or artist|국가, 도시, 아티스트 검색
Zona waktu|Time zone|시간대
Paling sering diputar di negara ini, semua genre.|Most played across all genres in this country.|이 국가의 모든 장르 재생 순위입니다.
Bagaimana membaca jadwal?|How does the schedule work?|일정은 어떻게 확인하나요?
Acara tanpa jam resmi mengikuti tanggal Korea. Salinan Google Calendar tidak mengikuti revisi. Cek kembali sumber sebelum memesan.|Events without a start time use the Korean date. Google Calendar copies won’t update. Check the source before booking.|시간 미정인 행사는 한국 날짜로 표시해요. Google 캘린더에 복사한 일정은 자동으로 변경되지 않으니 예매 전 출처를 확인하세요.
Tidak ada hasil untuk pilihan ini. Coba filter lain atau hapus pencarian.|No matches. Try a different filter or clear your search.|검색 결과가 없어요. 필터나 검색어를 바꿔 보세요.
Lihat lagi|Show more|더 보기
Agenda bias|Your bias schedule|최애 일정
Agenda terdekat|Coming up|다가오는 일정
Belum ada jadwal terdekat.|No upcoming events yet.|다가오는 일정이 없어요.
Kabar K-pop|K-pop news|K-pop 소식
Top 5 Korea|Korea Top 5|한국 인기곡 5
Chart lengkap|Full chart|전체 차트
Pencarian|Search|검색
Grup, member, kota, berita, atau lagu|Groups, members, cities, news or songs|그룹, 멤버, 도시, 뉴스, 곡 검색
Belum ada hasil. Coba kata kunci lain.|No matches. Try another search.|검색 결과가 없어요. 다른 단어로 검색해 보세요.
Panduan fans|Fan guide|팬 가이드
Ikuti grup lewat ikon hati. My Bias menyatukan kabar dan agenda.|Tap the heart to follow a group. My Bias brings your news and dates together.|하트를 누르면 그룹을 팔로우할 수 있어요. My Bias에서 소식과 일정을 모아 보세요.
menyediakan jadwal (adaptasi CC BY 4.0). Berita berasal dari Soompi atau Google News. Katalog dan foto artis dari Deezer, Apple, dan Wikipedia.|provides schedules (adapted under CC BY 4.0). News comes from Soompi or Google News. Catalogs and photos come from Deezer, Apple and Wikipedia.|에서 일정을 받아 편집했어요(CC BY 4.0). 뉴스는 Soompi 또는 Google 뉴스, 음반과 사진은 Deezer, Apple, Wikipedia에서 제공해요.
Data diperiksa saat dibuka dan berkala selama tab aktif. Tanggal, tiket, dan tarif dapat berubah. Periksa penjual resmi.|Updates run on opening and while this tab is active. Check dates, tickets and prices with the official seller.|페이지를 열 때와 사용 중에 정보를 갱신해요. 날짜와 티켓 가격은 공식 판매처에서 확인하세요.
Preferensi, file pribadi, dan jurnal tersimpan di browser ini. Menghapus data situs menghapusnya. Forum GitHub bersifat publik. Tautan binder hanya memuat daftar yang Anda pilih untuk dibagikan.|Settings, files and journals stay in this browser. Clearing site data removes them. GitHub posts are public. Binder links share only the selected list.|설정, 파일, 일지는 이 브라우저에 저장돼요. 사이트 데이터를 지우면 사라져요. GitHub 게시물은 공개되며 바인더 링크에는 선택한 목록만 담겨요.
Dihapus dari simpanan|Removed from saved|저장을 취소했어요
Tersimpan di My Bias|Saved in My Bias|My Bias에 저장했어요
Memuat…|Loading…|불러오는 중…
Tidak berhasil. Coba sekali lagi.|That didn’t work. Try again.|다시 시도해 주세요.
Periksa isian atau penyimpanan browser, lalu coba lagi.|Check the form and your browser storage, then try again.|입력 내용과 저장 공간을 확인해 주세요.
Direktori tidak dapat dimuat. Muat ulang halaman.|Couldn’t load the directory. Reload this page.|목록을 불러오지 못했어요. 새로고침해 주세요.
Buat Fan Card|Make a Fan Card|팬 카드 만들기
Pratinjau Fan Card|Fan Card preview|팬 카드 미리보기
Lihat layar penuh|View full screen|전체 화면으로 보기
Putar tampilan|Rotate preview|미리보기 회전
Desain kartu|Card design|카드 디자인
Unduh PDF|Download PDF|PDF 다운로드
Unduh PNG|Download PNG|PNG 다운로드
Cetak|Print|인쇄
Cetak pada skala 100% atau pilih ukuran asli. Matikan opsi sesuaikan halaman.|Print at 100% or actual size. Turn off fit to page.|배율 100% 또는 실제 크기로 인쇄하세요. 페이지 맞춤은 꺼 주세요.
Grup di latar|Background group|배경 그룹
Nama di kartu|Name on card|카드에 넣을 이름
Jadi fans sejak|Fan since|입덕 연도
Foto kamu|Your photo|내 사진
Foto diproses di perangkatmu dan hilang saat kamu keluar dari editor.|Your photo stays on this device and clears when you leave the editor.|사진은 기기에서만 처리되며 편집기를 나가면 사라져요.
Atur foto dan latar|Adjust photo and background|사진과 배경 조정
Perbesar foto|Photo zoom|사진 확대
Kiri dan kanan|Horizontal position|좌우 위치
Atas dan bawah|Vertical position|상하 위치
Posisi latar|Background position|배경 위치
Ganti foto latar|Use your own background|배경 사진 변경
Warna aksen|Accent color|포인트 컬러
Otomatis|Automatic|자동
Kalimat di kartu|Card message|카드 문구
Sapaan grup. Boleh diganti.|Group greeting. Make it your own.|그룹 인사말이에요. 자유롭게 바꿔 보세요.
Slogan buatan fans. Boleh diganti.|Fan-written line. Make it your own.|팬이 만든 문구예요. 자유롭게 바꿔 보세요.
Foto grup|Group photo|그룹 사진
Memuat foto grup…|Loading group photo…|그룹 사진을 불러오는 중…
Foto grup gagal dimuat. Gunakan foto latarmu sendiri.|Photo unavailable. Choose your own background.|그룹 사진을 불러올 수 없어요. 직접 배경을 선택해 주세요.
Latar pribadi|Custom background|내 배경
Pilih JPG, PNG, atau WebP di bawah 20 MB.|Choose a JPG, PNG or WebP under 20 MB.|20MB 이하 JPG, PNG, WebP를 선택하세요.
Pilih foto kamu dulu.|Choose your photo first.|먼저 사진을 골라 주세요.
`)
vocabulary(`
Kota lain|Other city|기타 도시
Penjualan umum|General sale|일반 예매
Presale|Presale|선예매
Membership|Membership|멤버십
Voting|Voting|투표
Tiket konser|Concert ticket|공연 티켓
Pajak dan admin|Taxes and fees|세금과 수수료
Pesawat PP|Round-trip flight|왕복 항공권
Kamar per malam|Room per night|1박당 객실료
Mobil per hari|Car per day|하루 렌터카 비용
Angkutan per perjalanan|Transit per ride|대중교통 1회
Ojek atau taksi per perjalanan|Taxi or bike per ride|택시 또는 오토바이 1회
Transfer bandara PP|Round-trip airport transfer|왕복 공항 이동
Konsumsi|Food|식비
Merchandise|Merch|굿즈
Kamar|Room|객실
Mobil|Car|자동차
Angkutan|Transit|대중교통
Ojek atau taksi|Taxi or bike|택시 또는 오토바이
Agenda|Schedule|일정
Judul Korea dan terjemahan|Korean title and translation|한국어 제목 및 번역
Terjemahkan ke Indonesia|Translate to English|인도네시아어로 번역
Sumber acara|Event source|행사 출처
Ingatkan saya|Remind me|알림 설정
Rencanakan konser|Plan my trip|콘서트 여행 계획
Menerjemahkan…|Translating…|번역 중…
Terjemahan otomatis|Machine translation|자동 번역
Buka terjemahan Indonesia|Open English translation|인도네시아어 번역 보기
Pengingat|Reminder|알림
Jenis|Type|종류
Acara|Event|행사
Waktu pengingat di perangkat|Reminder time on this device|기기 기준 알림 시간
Tautan resmi|Official link|공식 링크
Simpan pengingat|Save reminder|알림 저장
Pengingat tersimpan|Reminder saved|알림이 저장됐어요
Jadwal pribadi ada di Radar. Tambahkan juga ke kalender perangkat agar tetap teringat ketika situs tertutup.|Your reminder is in Radar. Add it to your calendar for alerts when the site is closed.|Radar에 저장됐어요. 사이트가 닫혀 있을 때도 알림을 받으려면 기기 캘린더에 추가하세요.
Tambahkan ke Google Calendar|Add to Google Calendar|Google 캘린더에 추가
Rencana tersimpan|Saved trips|저장한 여행
Hapus|Delete|삭제
Isi tanggal pergi dan pulang yang valid, maksimal 365 malam.|Check your travel dates. The maximum stay is 365 nights.|출발일과 귀국일을 확인해 주세요. 최대 365박까지 가능해요.
malam|nights|박
orang|people|명
kamar|rooms|실
Subtotal per orang|Subtotal per person|1인당 소계
Estimasi per orang|Estimate per person|1인당 예상 비용
Belum diisi|Missing|미입력
Rombongan|Group total|전체 비용
Belum termasuk|Still missing|미포함
Isi 0 jika gratis.|Enter 0 if free.|무료라면 0을 입력하세요.
minggu menuju konser.|weeks to the show.|주 후 공연
minggu|week|주
tersisa|left|남음
Target dari biaya yang sudah diisi.|Based on the costs entered.|입력한 비용 기준이에요.
Siapkan dana tiket sebelum presale.|Have your ticket money ready before presale.|선예매 전에 티켓 값을 준비하세요.
Acuan motor Jabodetabek|Jakarta metro bike estimate|자카르타 수도권 오토바이 요금
per perjalanan. Biaya aplikasi dapat berbeda.|per ride. App fares may vary.|1회 기준이며 앱 요금은 다를 수 있어요.
Pakai batas atas|Use upper estimate|최고 요금 적용
Cek di penyedia|Check provider|업체에서 확인
Harga publik dibaca|Public price checked|공개 가격 확인일
Referensi|Reference|참고일
Harga belum tersedia|Price unavailable|가격 미정
Pergi|Outbound|가는 편
pulang|return|오는 편
Pulang|Return|귀국
Pakai harga|Use price|가격 적용
Harga belum tersedia untuk pilihan ini. Masukkan tarif dari penyedia.|No price for this option yet. Enter the provider’s fare.|이 옵션의 가격이 없어요. 업체 요금을 직접 입력하세요.
Mengecek harga publik…|Checking public prices…|공개 요금 확인 중…
Kurs belum tersedia.|Exchange rate unavailable.|환율 정보가 없어요.
Tarif daring belum dapat dimuat.|Couldn’t load online prices.|온라인 가격을 불러오지 못했어요.
Batas tarif integrasi Jakarta per perjalanan|Jakarta integrated fare cap per trip|자카르타 통합 교통요금 상한
KA Bandara eksekutif CGK ke Manggarai PP|CGK to Manggarai airport train return|CGK~망가라이 공항철도 왕복
acuan lama|older reference|이전 요금
tarif dinamis|variable fares|변동 요금
tarif dasar|base fare|기본요금
Harga diterapkan|Price applied|가격을 적용했어요
Pajak 10% dan biaya platform 6% sudah dihitung.|Includes 10% tax and a 6% platform fee.|세금 10% 및 플랫폼 수수료 6% 포함
Belum termasuk pajak dan biaya layanan.|Excludes taxes and service fees.|세금 및 수수료 별도
Isi harga dan manfaat kategori sesuai denah promotor.|Enter the price and perks from the promoter’s seating plan.|주최 측 좌석표에 따라 가격과 혜택을 입력하세요.
Rentang perjalanan harus mencakup konser.|Travel dates must include the concert.|여행 기간에 공연 날짜가 포함되어야 해요.
Rencana disimpan|Trip saved|계획이 저장됐어요
Kembali ke konser|Back to concerts|공연 목록으로
Jadwal tidak ditemukan. Pilih konser lain atau muat ulang.|Schedule unavailable. Reload or choose another concert.|일정을 찾을 수 없어요. 새로고침하거나 다른 공연을 선택하세요.
Tiket dan identitas|Ticket and ID|티켓과 신분증
Membership atau bukti presale|Membership or presale proof|멤버십 또는 선예매 증빙
Cek barang yang diizinkan venue|Check venue rules|공연장 반입 규정 확인
Cek rute pulang|Check the route home|귀가 경로 확인
Siapkan lightstick|Pack your light stick|응원봉 챙기기
Pelajari fanchant|Learn the fan chant|응원법 연습
Pilih konser|Choose a concert|공연 선택
Venue menyusul|Venue TBA|장소 미정
Jadwal berubah. Cek ulang perjalanan sebelum menyimpan.|Schedule changed. Review your trip before saving.|일정이 변경됐어요. 저장 전에 다시 확인하세요.
Acara tidak ada di jadwal terbaru. Ini salinan tersimpan.|This event isn’t on the latest schedule. You’re viewing a saved copy.|최근 일정에 없는 행사예요. 저장한 내용을 표시해요.
Pengumuman acara|Announcement|공연 공지
Pengingat presale|Presale reminder|선예매 알림
Asal|Leaving from|출발지
Bandara tujuan|Arrival airport|도착 공항
Tabungan pribadi (Rp)|Savings (IDR)|저축액 (IDR)
Berangkat|Departure|출발일
Orang|Travelers|인원
Kamar bersama|Rooms to share|객실 수
Menginap|Stay|숙박
Tanpa hotel|No hotel|숙박 없음
Area hotel Jakarta|Hotel area in Jakarta|자카르타 숙소 지역
Pilih area|Choose area|지역 선택
Tiket dan tempat duduk|Tickets and seats|티켓과 좌석
Cek denah dan ketersediaan tiket di sumber.|Check the seating map and availability with the source.|출처에서 좌석표와 잔여석을 확인하세요.
Skema kategori untuk simulasi. Cocokkan letak kursi dengan denah resmi penyelenggara.|Sample categories. Check seats on the promoter’s official map.|예시 등급이에요. 주최 측의 공식 좌석표를 확인하세요.
Kategori|Category|등급
Benefit|Perks|혜택
Anggaran rupiah|Budget in IDR|예산 (IDR)
Harga per orang, kecuali kamar dan sewa mobil yang dibagi rombongan. Pilih satu moda untuk perjalanan lokal.|Prices are per person. The group shares rooms and car rental. Choose one way to get around locally.|1인당 가격이에요. 숙박과 렌터카 비용은 나눠서 계산해요. 현지 교통수단 하나를 선택하세요.
Moda lokal|Local transport|현지 교통
Angkutan umum|Public transit|대중교통
Ojek / taksi|Bike / taxi|오토바이 / 택시
Sewa mobil|Car rental|렌터카
Jalan kaki|Walk|도보
Jumlah perjalanan lokal|Local rides|이용 횟수
Jarak motor sekali jalan (km)|One-way bike distance (km)|편도 거리 (km)
Konversi harga ke rupiah|Convert to IDR|루피아 환산
Mata uang|Currency|통화
Harga lokal|Local price|현지 가격
Simpan rencana|Save trip|계획 저장
Menjelang konser|Before the show|공연 전 체크리스트
Panduan fanchant|Fan chant guide|응원법
Cari teman nonton|Find concert buddies|동행 찾기
Barang bawaan dan keamanan tiket|Bags and ticket safety|소지품 및 티켓 안전
Periksa batas ukuran tas, kebijakan kamera, baterai, dan minuman pada pengumuman venue. Konfirmasi penjual lewat kanal artis atau promotor. Hindari transfer ke rekening pribadi dan jangan unggah QR tiket.|Check bag, camera, battery and drink rules with the venue. Verify sellers through the artist or promoter. Avoid personal transfers and keep ticket QR codes private.|가방 크기와 카메라, 배터리, 음료 규정을 확인하세요. 공식 채널에서 판매처를 확인하고 개인 송금과 티켓 QR 공개는 피하세요.
Acuan harga|Price sources|참고 가격
Harga umum untuk rute atau area, tanpa jaminan ketersediaan pada tanggalmu. Tarif otomatis mengutamakan data publik yang berhasil dibaca, lalu referensi tersimpan. Sesuaikan jika ada harga baru.|Route and area estimates may differ on your dates. We use public prices when available, then dated references. You can change any amount.|해당 노선과 지역의 참고 가격으로 여행 날짜에 따라 달라져요. 공개 요금을 우선 적용하고 없으면 저장된 값을 사용해요. 직접 수정할 수 있어요.
Periksa tarif|Refresh prices|가격 새로고침
Peta venue|Venue map|공연장 지도
Hotel sekitar|Nearby hotels|주변 호텔
Promotor & tiket|Promoter & tickets|주최 측 및 티켓
Penerbangan sesuai tanggal|Flights for these dates|해당 날짜 항공편
`)
vocabulary(`
Musik|Music|음악
Putar musik|Play music|음악 재생
Jeda musik|Pause music|음악 일시 정지
Pengaturan musik|Music settings|음악 설정
Koleksi musik|Music library|음악 보관함
Populer di Deezer|Popular on Deezer|Deezer 인기곡
Belum ada lagu yang cocok untuk grup ini.|No matching track for this group yet.|이 그룹과 일치하는 곡이 아직 없어요.
Pilih folder sekali. Satu lagu per grup disimpan di browser ini. File tidak diunggah.|Choose a folder once. One song per group stays in this browser. Nothing is uploaded.|폴더를 한 번 선택하세요. 그룹별로 한 곡씩 이 브라우저에만 저장해요. 파일은 업로드되지 않아요.
Hubungkan koleksi|Connect library|보관함 연결
Hapus koleksi lokal|Clear local library|로컬 보관함 비우기
Mencocokkan lagu…|Matching tracks…|곡을 찾고 있어요…
Grup dengan lagu|Groups with music|곡이 있는 그룹
Tidak ada yang cocok. Cek nama artis di file atau folder.|No matches. Check the artist names in your files or folders.|일치하는 곡이 없어요. 파일이나 폴더의 아티스트 이름을 확인하세요.
Sebagian lagu gagal disimpan. Cek ruang penyimpanan browser.|Some songs could not be saved. Check your browser storage.|일부 곡을 저장하지 못했어요. 브라우저 저장 공간을 확인하세요.
Koleksi lokal dihapus.|Local library cleared.|로컬 보관함을 비웠어요.
Musik belum bisa diputar.|Music is unavailable.|지금은 음악을 재생할 수 없어요.
Format audio tidak didukung. Pilih file lain.|Unsupported audio format. Choose another file.|지원하지 않는 오디오 형식이에요. 다른 파일을 선택하세요.
Tekan putar untuk memulai.|Tap play to start.|재생 버튼을 누르세요.
Pilih audio milikmu sekali. Lagu tersimpan hanya di browser ini dan diputar saat profil dibuka jika diizinkan.|Choose your own track once. It stays in this browser and plays on profile visits when allowed.|내 음원을 한 번 선택하세요. 이 브라우저에만 저장되고 권한이 있으면 프로필을 열 때 재생돼요.
Putar otomatis|Autoplay|자동 재생
File audio untuk grup ini|Audio file for this group|이 그룹의 음악 파일
Hapus lagu lokal|Remove local track|기기 음원 삭제
Pilih file audio|Choose an audio file|음원 선택
File tidak dapat disimpan di perangkat ini.|Couldn’t save the file on this device.|이 기기에 저장하지 못했어요.
Lagu lokal dihapus.|Local track removed.|기기 음원을 삭제했어요.
Ikuti atau lepas|Follow or unfollow|팔로우 또는 취소
Ditambahkan ke My Bias|Added to My Bias|My Bias에 추가했어요
Dilepas dari My Bias|Removed from My Bias|My Bias에서 삭제했어요
Memuat profil…|Loading profile…|프로필 로딩 중…
Karier|Career|활동
Diskografi|Discography|음반
Film & variety show|Film & variety shows|영화 및 예능
Tur dunia|World tours|월드 투어
Fandom dan lightstick|Fandom and light stick|팬덤과 응원봉
Nama fandom belum dikonfirmasi|Fandom name unconfirmed|팬덤 이름 미정
Situs artis|Artist website|공식 사이트
Telusuri warna dan lightstick resmi|Look up official colors and light sticks|공식 색상 및 응원봉 검색
Pengumuman wajib militer|Military service notices|병역 공지
Pengumuman akhir masa tugas|Discharge notice|전역 공지
Pengumuman masa tugas|Service notice|복무 공지
Belum ada pengumuman terkurasi untuk grup ini.|No verified notices listed yet.|등록된 공지가 없어요.
hari lagi|days left|일 남음
Tanggal telah lewat|Date passed|지난 날짜
Sumber catatan pribadi|Source for personal note|개인 기록 출처
Member|Member|멤버
Tanggal selesai sesuai pengumuman|Official end date|공식 종료일
URL pengumuman resmi|Official notice URL|공식 공지 링크
Simpan hitung mundur pribadi|Save personal countdown|개인 카운트다운 저장
Catatan pribadi disimpan|Private note saved|개인 메모 저장 완료
Alumni|Former member|이전 멤버
alumni|former member|이전 멤버
Jadikan bias|Set as my bias|최애로 선택
Profil dan karier|Profile and career|프로필과 활동
Memuat biodata…|Loading biography…|소개를 불러오는 중…
Biodata belum termuat. Buka profil sumber.|Bio unavailable. Open the original profile.|소개를 불러오지 못했어요. 원문을 확인하세요.
Bias disimpan|Bias saved|최애 저장 완료
Sedang live|Live now|라이브 중
tayangan|views|조회
Sudah ditonton|Watched|시청 완료
Tandai ditonton|Mark watched|시청 완료 표시
Artis tidak ditemukan|Artist not found|아티스트를 찾을 수 없어요
Buka direktori|Browse artists|목록 열기
Semua artis|All artists|모든 아티스트
Debut|Debut|데뷔
Profil|Profile|프로필
Langganan kalender|Subscribe to calendar|일정 구독
Salin URL lalu tambahkan melalui opsi langganan kalender dari URL di aplikasi kalendermu. Frekuensi pembaruan mengikuti aplikasi tersebut.|Copy the URL and use your calendar’s subscribe by URL option. Your calendar controls how often it updates.|URL을 복사해 캘린더 앱의 URL 구독 기능에 붙여 넣으세요. 업데이트 주기는 앱에 따라 달라요.
Salin URL kalender|Copy calendar URL|캘린더 URL 복사
Belum ada agenda mendatang.|No upcoming events.|예정된 일정이 없어요.
Kabar terbaru|Latest news|최근 소식
Belum ada kabar di edisi terbaru.|No recent stories.|최근 소식이 없어요.
Pencapaian|Milestones|주요 기록
Belum muncul di 50 besar Indonesia atau Korea saat diperiksa.|No entries in the Indonesian or Korean top 50 at last check.|최근 확인한 인도네시아 및 한국 상위 50곡에 없어요.
Perbandingan era dan tur|Eras and tours|활동 시기 및 투어 비교
konser dan festival|concerts and festivals|공연 및 축제
agenda rilisan|release events|발매 일정
Hanya entri dalam cakupan K-Pop Calendar.|Only includes events listed by K-Pop Calendar.|K-Pop Calendar에 등록된 일정만 포함해요.
Album & single|Albums & singles|앨범과 싱글
Memuat katalog…|Loading catalog…|음반 목록 로딩 중…
Video resmi|Official videos|공식 영상
Memuat kanal…|Loading channel…|채널 로딩 중…
Rilisan lainnya|More releases|다른 발매곡
Buka katalog di Deezer|Open catalog on Deezer|Deezer에서 음반 보기
Baca profil di Wikipedia|Read profile on Wikipedia|위키백과 프로필
Lihat video di YouTube|Watch on YouTube|YouTube에서 보기
Kolaborasi|Collaborations|컬래버레이션
Telusuri penampilan kolaborasi|Find collaborations|합동 무대 검색
Tersedia|In stock|재고 있음
Habis|Sold out|품절
Belum diketahui|Unknown|확인 전
Dicari|Wanted|구해요
Duplikat|Duplicates|중복
Dimiliki|Owned|보유
Edit koleksi|Edit item|소장품 수정
Tambah koleksi|Add to collection|컬렉션에 추가
Grup|Group|그룹
Versi / nama barang|Version / item name|버전 / 상품명
Jumlah (0 untuk wishlist)|Quantity (0 for wishlist)|수량 (위시리스트는 0)
Harga beli tambahan (Rp)|Additional purchase (IDR)|추가 구매액 (IDR)
Foto koleksi di perangkat|Item photo on this device|기기 내 소장품 사진
Tautan produk untuk pantauan stok|Product URL for stock alerts|재입고 알림 상품 링크
Produk Music Plaza dan Choice Music LA dapat diperiksa jika toko membuka data stok.|Stock checks work for Music Plaza and Choice Music LA when the store makes inventory public.|재고가 공개되면 Music Plaza와 Choice Music LA 상품을 확인할 수 있어요.
Simpan koleksi|Save item|소장품 저장
Hapus barang|Delete item|상품 삭제
Pilih foto JPG, PNG atau WebP sampai 12 MB.|Choose a JPG, PNG or WebP up to 12 MB.|12MB 이하 JPG, PNG, WebP를 선택하세요.
Koleksi disimpan|Collection saved|저장했어요
Hapus barang?|Delete item?|삭제할까요?
Foto lokal dan riwayat pembelian barang ini juga akan dihapus.|This also deletes its photo and purchase history.|기기 사진과 구매 기록도 함께 삭제돼요.
Ya, hapus|Yes, delete|삭제하기
Batal|Cancel|취소
Pilih album lebih kecil dengan filter.|Use filters to share fewer items.|필터로 공유 항목을 줄여 주세요.
Bagikan daftar|Share list|목록 공유
Siapa pun dengan tautan bisa membaca salinan|Anyone with the link can view a copy of|링크를 가진 사람은 다음 수량의 항목을 볼 수 있어요
barang sesuai filter, termasuk jumlah dan wishlist. Foto, harga, serta tautan toko tetap privat.|filtered items, including quantities and wishes. Photos, prices and store links stay private.|개 항목의 수량과 위시리스트가 포함돼요. 사진, 가격, 판매처 링크는 비공개예요.
Salin tautan publik|Copy public link|공개 링크 복사
Binder saya|My binder|내 바인더
Cocok ditukar|Trade matches|교환 가능
Tautan tidak lengkap. Minta pemilik membagikannya kembali.|Incomplete link. Ask the owner to share it again.|링크가 잘못됐어요. 다시 공유해 달라고 요청하세요.
Halaman|Page|페이지
Berikutnya|Next|다음
Tidak ada barang sesuai filter.|No items match your filter.|조건에 맞는 상품이 없어요.
Mulai dengan satu photocard atau catat wishlist dengan jumlah nol.|Start with one photocard or set the quantity to zero for a wish.|포토카드 한 장부터 시작하세요. 갖고 싶은 카드는 수량을 0으로 설정하세요.
Belum ada posting yang cocok. Cantumkan grup dan versi kartu dalam topik Tukar atau buka tautan binder teman.|No matches yet. Add the group and card version to a trade post or open a friend’s binder.|교환 글에 그룹과 버전을 쓰거나 친구의 바인더를 열어 보세요.
Stok kembali|Back in stock|재입고
Pemeriksaan gagal. Cek toko.|Couldn’t check stock. Visit the store.|조회 실패. 판매처에서 확인하세요.
Periksa stok|Check stock|재고 확인
Tambahkan barang wishlist dengan tautan produk untuk memantau stok.|Add a product link to a wish to check stock.|위시리스트에 상품 링크를 추가해 재고를 확인하세요.
Album koleksi|Collection album|소장 앨범
Koleksiku|My collection|내 컬렉션
Tambah barang|Add item|상품 추가
dari daftar pribadi|of your list|내 목록 기준
jenis dimiliki|types owned|종 보유
dari|of|/
dibelanjakan|spent|지출
Filter koleksi|Filter collection|컬렉션 필터
Yang belum dimiliki|Missing items|없는 상품
Wishlist kosong.|Your wishlist is empty.|위시리스트가 비었어요.
Riwayat pembelian|Purchase history|구매 기록
Belum ada pembelian tercatat.|No purchases recorded.|구매 기록이 없어요.
Tukar kartu|Trade cards|카드 교환
Buka forum tukar|Open trade forum|교환 게시판 열기
Pantauan stok|Stock watch|재고 알림
`)
vocabulary(`
Obrolan|Chat|수다
Teman nonton|Concert buddies|공연 동행
Tukar|Trade|교환
Fan art|Fan art|팬아트
Fan project|Fan project|팬 프로젝트
Cupsleeve|Cupsleeve|생일 카페
Polling|Poll|설문
Surat|Letters|편지
Watch party|Watch party|함께 보기
Skor|Score|점수
Mengikuti|Following|팔로우 중
Karya|Artwork|작품
balasan|replies|답글
Setuju|Yes|찬성
Tidak|No|반대
Gunakan reaksi jempol di GitHub.|Vote with thumb reactions on GitHub.|GitHub 엄지 반응으로 투표하세요.
Lepas|Unfollow|팔로우 취소
Ikuti|Follow|팔로우
Blokir|Block|차단
Laporkan|Report|신고
Belum ada topik yang cocok. Pilih fandom lain atau mulai obrolan.|No matches. Choose another fandom or start a conversation.|다른 팬덤을 선택하거나 대화를 시작하세요.
Topik publik|Public topic|공개 게시물
Gunakan akun GitHub untuk memeriksa dan menerbitkan tulisan. Jangan bagikan nomor telepon, alamat, bukti pembayaran, atau kode tiket.|Review and post with your GitHub account. Keep phone numbers, addresses, receipts and ticket codes private.|GitHub 계정으로 검토한 뒤 게시하세요. 전화번호, 주소, 영수증, 티켓 코드는 공유하지 마세요.
Lintas fandom|All fandoms|모든 팬덤
Kota (opsional)|City (optional)|도시 (선택)
Judul atau pertanyaan ya/tidak|Title or yes/no question|제목 또는 찬반 질문
Isi topik|Message|내용
Mengandung spoiler|Contains spoilers|스포일러 포함
Untuk fan art, unggah karya sendiri di GitHub. Untuk watch party, gunakan tautan siaran resmi. Polling menggunakan reaksi jempol.|Upload your original art on GitHub. Use official streams for watch parties. Vote with thumb reactions.|직접 만든 팬아트는 GitHub에 올리세요. 함께 보기에는 공식 방송 링크를 사용하고 엄지 반응으로 투표하세요.
Tinjau sebelum ke GitHub|Review before GitHub|GitHub 게시 전 검토
Pratinjau|Preview|미리보기
Lanjutkan di GitHub|Continue on GitHub|GitHub에서 계속
Topik baru muncul setelah diterbitkan di GitHub dengan awalan [Fan].|Your topic appears after you publish it on GitHub with the [Fan] prefix.|GitHub에 [Fan]으로 시작하는 제목으로 게시하면 여기에 표시돼요.
Filter diterapkan|Filters applied|필터 적용 완료
Tulis topik|New topic|글쓰기
Forum fandom|Fandom forum|팬덤 게시판
Topik|Topic|주제
Kota|City|도시
Semua diskusi di GitHub|All discussions on GitHub|GitHub에서 모든 글 보기
Akun dan profil|Account and profile|계정 및 프로필
Forum memakai identitas publik GitHub. Gunakan nama samaran dan jaga data pribadi. Kiriman dapat dikunci atau ditutup oleh moderator.|The forum uses your public GitHub profile. Use a nickname and keep personal details private. Moderators can lock or close posts.|GitHub 공개 프로필을 사용해요. 별명을 쓰고 개인 정보는 공개하지 마세요. 관리자는 글을 잠그거나 닫을 수 있어요.
Masuk GitHub|Sign in to GitHub|GitHub 로그인
Ubah profil publik|Edit public profile|공개 프로필 수정
Sembunyikan spoiler|Hide spoilers|스포일러 숨기기
Saring kata pemicu fanwar|Filter fanwar terms|팬덤 싸움 관련 단어 숨기기
Bisukan kata, pisahkan dengan koma|Mute words, separated by commas|숨길 단어를 쉼표로 구분하세요
Terapkan filter|Apply filters|필터 적용
Buka blokir|Unblock|차단 해제
Kamus fandom|Fandom glossary|팬덤 용어
Bias adalah member favorit. Comeback adalah masa promosi rilisan baru. Fanchant adalah seruan bersama saat pertunjukan. Cupsleeve adalah pertemuan penggemar di kafe untuk merayakan momen tertentu.|A bias is your favorite member. A comeback is a new release promotion. A fan chant is a cheer at a show. A cupsleeve event is a fan celebration at a café.|최애는 가장 좋아하는 멤버예요. 컴백은 신곡 활동, 응원법은 공연 중 함께 외치는 구호예요. 컵홀더 행사는 팬들이 카페에서 기념일을 축하하는 모임이에요.
Sejak kunjungan terakhir|While you were away|지난 방문 이후
Kunjungan pertama. Lihat agenda dan kabar pilihanmu di bawah.|Welcome! Your schedule and news are below.|첫 방문을 환영해요. 아래에서 일정과 소식을 확인하세요.
Sejak|Since|기준
Belum ada perubahan jadwal atau berita baru dari sumber yang dipantau.|No schedule changes or new stories from your sources.|확인한 소식과 일정에 변동이 없어요.
Pilih bias|Pick your bias|최애 선택
Ikuti grup di direktori untuk mendapatkan jadwal dan kabar pilihanmu.|Follow groups to get your own schedule and news.|그룹을 팔로우해 일정과 소식을 받아보세요.
Agenda favorit|Your schedule|관심 일정
Belum ada agenda favorit.|No favorite events yet.|관심 일정이 없어요.
Kabar favorit|Your news|관심 소식
Belum ada kabar terbaru.|No news yet.|새 소식이 없어요.
Simpanan|Saved|저장 목록
Tersimpan di browser ini.|Saved in this browser.|이 브라우저에 저장돼요.
Tekan ikon hati pada lagu, berita, atau jadwal untuk menyimpannya.|Tap the heart on songs, news or events to save them.|곡, 뉴스, 일정의 하트를 눌러 저장해 보세요.
Unggahan baru|New uploads|새 업로드
Kabar grup yang diikuti, konser, stok, dan subtitle diperiksa selama situs aktif. Gunakan kalender untuk pengingat saat situs tertutup.|This site checks updates, concerts, stock and subtitles while open. Use your calendar for reminders when it’s closed.|사이트 사용 중 소식과 공연, 재고, 자막을 확인해요. 사이트가 닫혀 있을 때는 캘린더 알림을 사용하세요.
Matikan notifikasi|Turn off alerts|알림 끄기
Aktifkan notifikasi|Turn on alerts|알림 켜기
Pemberitahuan tersimpan|Saved alerts|저장된 알림
Belum ada pemberitahuan.|No alerts yet.|알림이 없어요.
Notifikasi perangkat belum diizinkan. Cek pengaturan browser.|Check notification permissions in your browser.|브라우저의 알림 권한을 확인해 주세요.
Notifikasi aktif|Alerts on|알림 설정 완료
Perubahan jadwal|Schedule change|일정 변경
Konser baru|New concert|새 공연
Agenda baru|New event|새 일정
Memeriksa kanal…|Checking channels…|채널 확인 중…
Ikuti grup dengan kanal terhubung. Buka direktori artis untuk memilih.|Follow a group with a linked channel in the directory.|목록에서 채널이 연결된 그룹을 팔로우하세요.
Subtitle Indonesia tersedia|Indonesian subtitles available|인도네시아어 자막 제공
Belum ada siaran langsung yang terkonfirmasi.|No confirmed live streams.|확인된 라이브 방송이 없어요.
Kanal|Channel|채널
Riwayat tontonan|Watch history|시청 기록
Tampilkan|Show|보기
Belum ditonton|Unwatched|미시청
Subtitle Indonesia|Indonesian subtitles|인도네시아어 자막
Belum ada video yang cocok. Cek kanal resmi grup.|No matching videos. Check the official channel.|조건에 맞는 영상이 없어요. 공식 채널을 확인하세요.
Buat pengingat|Set a reminder|알림 추가
Pengingat saya|My reminders|내 알림
Tambahkan waktu presale, membership, atau batas voting.|Add presale dates, membership dates or voting deadlines.|선예매, 멤버십, 투표 마감일을 추가하세요.
Cek periode dan nominasi pada penyelenggara. Login di platform resmi, pilih nominasi, lalu konfirmasi. Centang di sini hanya untuk catatanmu hari ini.|Check dates and nominees with the organizer. Sign in on the official platform, choose a nominee and confirm. Checkboxes here only track your day.|주최 측에서 기간과 후보를 확인하세요. 공식 플랫폼에 로그인해 후보를 선택하고 투표하세요. 여기서는 오늘의 활동만 기록돼요.
Cek pengumuman dan nominasi|Check notices and nominees|공지 및 후보 확인
Ikuti voting|Vote|투표 참여
Bagikan fan project|Share fan project|팬 프로젝트 공유
Music show dan penghargaan|Music shows and awards|음악 방송과 시상식
Belum ada jadwal.|No dates listed.|등록된 일정이 없어요.
Nominasi dan hasil|Nominees and results|후보와 결과
Nominasi dan voting|Nominations and voting|후보 및 투표
Riwayat perilisan|Release history|발매 기록
Tidak ada rilisan mendatang untuk pilihanmu.|No upcoming releases for your selection.|선택한 그룹의 발매 예정작이 없어요.
Status live dan subtitle Indonesia hanya ditampilkan jika penyedia mengonfirmasi.|Live status and Indonesian subtitles appear when confirmed by the provider.|공급자가 확인한 라이브 상태와 인도네시아어 자막만 표시해요.
Memuat laporan acara…|Loading show reports…|방송 소식 로딩 중…
Baca laporan acara musik|Read show reports|음악 방송 소식 보기
`)
vocabulary(`
Penggemar K-Pop|K-pop fan|K-pop 팬
Konser didatangi|Concerts attended|관람한 공연
Kenangan ditulis|Memories written|기록한 추억
Video ditandai|Videos marked|표시한 영상
Hari bermain trivia|Trivia days|퀴즈 참여 일수
Pembelian tercatat|Purchases logged|구매 횟수
Belanja koleksi|Collection spending|컬렉션 지출
Hanya aktivitas yang tercatat di perangkat ini.|Based on activity on this device.|이 기기의 활동 기록만 포함해요.
Edit paspor|Edit passport|여권 수정
Isi tanggal mulai menjadi penggemar.|Add the date you became a fan.|입덕 날짜를 입력하세요.
Kartu penggemar|Fan poster|팬 포스터
Kartu ulang tahun|Birthday card|생일 카드
Bagikan paspor|Share passport|여권 공유
Jenis kenangan|Memory type|추억 종류
Pertama jadi fans|Becoming a fan|입덕
Rilisan|Release|발매
Momen lain|Other moment|기타
Tanggal|Date|날짜
Judul atau nama konser|Title or concert name|제목 또는 공연명
Cerita pribadi|Your story|나의 이야기
Simpan kenangan|Save memory|추억 저장
Tahun rekap|Year in review|결산 연도
Jurnal pribadi|Personal journal|개인 일지
Hapus catatan|Delete entry|기록 삭제
Belum ada catatan. Ceritakan pengalaman konser pertamamu.|No entries yet. Tell the story of your first concert.|아직 기록이 없어요. 첫 공연 이야기를 적어 보세요.
Paspor saya|My passport|내 여권
Nama panggilan|Nickname|별명
Mulai menjadi fans|Fan since|입덕 날짜
Fandom diambil dari grup yang kamu ikuti. Daftar konser diambil dari jurnal.|Fandoms come from groups you follow. Concerts come from your journal.|팔로우한 그룹과 일지에 기록한 콘서트를 표시해요.
Simpan paspor|Save passport|여권 저장
Kenangan disimpan|Memory saved|추억 저장 완료
Hapus catatan ini?|Delete this entry?|기록을 지울까요?
Nama idol|Idol name|아이돌 이름
Nama kartu|Card name|카드 이름
Ucapan|Message|축하 문구
Selamat ulang tahun!|Happy birthday!|생일 축하해요!
Warna|Color|색상
Merah panggung|Stage red|무대 레드
Hitam|Black|블랙
Biru konser|Concert blue|콘서트 블루
Bagikan gambar|Share image|이미지 공유
Gunakan gambar ini untuk unggahan Instagram.|Use this image for an Instagram post.|Instagram 게시물에 사용할 수 있어요.
Gambar diunduh untuk dibagikan.|Image downloaded for sharing.|공유용 이미지를 다운로드했어요.
Trivia harian|Daily trivia|오늘의 퀴즈
Tebak idol|Guess the idol|아이돌 맞히기
Grup untuk permainan bias|Group for bias games|최애 게임 그룹
Acak kembali|Shuffle again|다시 뽑기
Apa nama fandom|What’s the fandom name for|다음 그룹의 팬덤 이름은
adalah anggota grup mana?|belongs to which group?|멤버가 속한 그룹은?
Benar!|Correct!|정답!
Jawaban yang tepat|Correct answer|정답
Lihat skor|See score|점수 보기
Pertanyaan berikutnya|Next question|다음 문제
Main lagi|Play again|다시 하기
Trivia berikutnya tersedia besok.|Come back tomorrow for a new quiz.|내일 새 퀴즈로 만나요.
Bagikan skor di GitHub|Share score on GitHub|GitHub에 점수 공유
Papan peringkat|Leaderboard|순위표
Hasil di perangkat ini dan kiriman komunitas hari ini. Skor publik dilaporkan sendiri.|Scores on this device and today’s community posts. Public scores are self-reported.|이 기기의 점수와 오늘의 커뮤니티 게시물을 모았어요. 공개 점수는 직접 입력한 값이에요.
Siapa pilihanmu?|Who’s your pick?|누구를 고를까요?
Ulangi|Start over|처음부터
Tempat favorit saat konser?|Favorite spot at a concert?|공연에서 가장 좋아하는 자리는?
Tribun|Stands|지정석
Dekat panggung|Near the stage|무대 근처
Pilih satu aktivitas|Pick an activity|좋아하는 활동은?
Ngobrol|Chat|수다
Dengarkan album|Listen to an album|앨범 듣기
Belajar koreografi|Learn the dance|안무 배우기
Pilih kenangan|Choose a keepsake|간직할 추억은?
Foto|Photo|사진
Tulisan|Note|메모
Kuis hiburan, hasil berdasarkan kombinasi pilihanmu.|Just for fun. Your choices decide the result.|재미로 보는 퀴즈예요. 선택에 따라 결과가 달라져요.
`)
vocabulary(`
South Korea|South Korea|대한민국
Voting Center|Voting Center|투표 센터
Bias Alert|Bias Alert|최애 알림
Live Radar|Live Radar|라이브 레이더
Comeback Tracker|Comeback tracker|컴백 일정
My Universe|My Universe|나의 팬 활동
My Bias|My Bias|내 최애
Fan Space|Fan Space|팬 커뮤니티
Bias|Bias|최애
Fan Card|Fan Card|팬 카드
Album|Album|앨범
Era|Era|활동 시기
Photocard|Photocard|포토카드
Lightstick|Light stick|응원봉
Status|Status|상태
Wishlist|Wishlist|위시리스트
Pratinjau kartu|Card preview|카드 미리보기
Dari|From|보내는 사람
Hotel|Hotel|호텔
Januari|January|1월
Februari|February|2월
Agustus|August|8월
Juli|July|7월
dan|and|및
Desember|December|12월
terjual habis|sold out|매진
Lihat kategori di denah|View seating diagram|좌석 배치도 보기
Ilustrasi zona untuk membandingkan harga. Cek posisi kursi di denah resmi.|Illustrative zones for price comparison. Confirm seats on the official map.|가격 비교용 예시예요. 정확한 좌석은 공식 좌석표에서 확인하세요.
Panggung|Stage|무대
Tanggal dan tempat mengikuti pengumuman acara.|Date and venue come from the event listing.|공지에 따라 공연 날짜와 장소를 표시해요.
Foto pribadi|Personal photo|내 사진
Soundcheck, lanyard, dan kartu VIP.|Soundcheck, lanyard and VIP card.|사운드체크, 목걸이와 VIP 카드
Soundcheck, hadiah, lanyard, dan jalur khusus.|Soundcheck, gift, lanyard and priority lane.|사운드체크, 선물, 목걸이 및 전용 입장
Harga tiket|Ticket prices|티켓 가격
Promotor dan tiket|Promoter and tickets|주최 측 및 예매
Tarif terbaru belum tersedia. Angka otomatis sebelumnya dihapus.|No new fare available. The previous auto price was cleared.|새 요금이 없어 이전 자동 입력값을 지웠어요.
Kota keberangkatan|Departure city|출발 도시
Bandara dekat venue|Airport near venue|공연장 근처 공항
Cek asal dan hotel|Check departure and stay|출발지와 숙소 확인
Berita terkait|Related news|관련 뉴스
Pakai lokasi saya|Use my location|내 위치 사용
Rute ke venue|Directions to venue|공연장 길찾기
`)
vocabulary(`
Pilih notifikasi|Choose alerts|알림 선택
Barang ini sudah ada. Ubah jumlah di catatan sebelumnya.|Already in your collection. Update the quantity on the existing item.|이미 있는 상품이에요. 기존 항목의 수량을 수정하세요.
`)
vocabulary(`
Sapaan grup|Group greeting|그룹 인사말
Slogan fans|Fan slogan|팬 슬로건
Kalimat sendiri|Your own words|나만의 문구
Periksa perubahan jadwal|Check schedule changes|일정 변경 확인
Jadwal sudah sesuai dengan sumber.|Schedule matches the source.|최신 일정과 일치해요.
Jadwal belum bisa dicek. Coba lagi nanti.|Schedule check failed. Try again later.|일정을 확인할 수 없어요. 잠시 후 다시 시도하세요.
Jadwal tidak ditemukan. Periksa pengumuman sebelum memesan.|Event missing from the schedule. Check the announcement before booking.|일정에 없는 행사예요. 예매 전에 공지를 확인하세요.
`)
vocabulary(`
Perjalanan dan penginapan|Travel and stay|여행 및 숙소
Peta dan transportasi|Maps and transport|지도와 교통
Pilih foto|Choose photo|사진 선택
Pilih kutipan|Choose a quote|문구 선택
Tulis sendiri|Write your own|직접 쓰기
Sumber kutipan|Quote source|문구 출처
Kutipan wawancara|Interview excerpt|인터뷰 발췌
Pilihan foto|Photo settings|사진 설정
Geser foto atau latar. Cubit untuk zoom.|Drag either photo. Pinch to zoom.|사진을 움직이거나 두 손가락으로 확대해 보세요.
Atur ulang|Reset position|위치 초기화
Edit Fan Card|Edit Fan Card|팬 카드 편집
Gaya kartu|Card style|카드 스타일
Kutipan|Quotes|문구
Nama panggilanmu|Your nickname|닉네임
Semua member|All members|멤버 전원
Ganti foto|Change photo|사진 바꾸기
Kembali mengedit|Back to editing|편집으로 돌아가기
Atur foto|Adjust photo|사진 조정
Slogan fanbase|Fan slogan|팬 슬로건
`)
vocabulary(`
Perbesar latar|Zoom background|배경 확대
Geser latar|Pan background|배경 좌우 위치
`)
vocabulary(`
Foto utuh|Fit full photo|사진 전체 보기
Latar utuh|Fit full background|배경 전체 보기
`)
const originals = new WeakMap()
function translate(input) {
  if (!input || language === 'id') return input
  const value = input.trim()
  if (words.has(value)) return input.replace(value, () => words.get(value)[language])
  return input.replace(fragmentPattern, (key) => words.get(key)[language])
}
function localize(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    if (
      !node.parentElement ||
      node.parentElement.closest(
        '[translate=no],script,style,textarea,#language,.report .story,#bio p,.photo b,.artistline .story,#disc .story,#videos .story,.charts .story,.pass .poster',
      )
    )
      return
    const src = originals.get(node) ?? node.data
    if (!src.trim()) return
    const result = translate(src)
    if (node.data !== result) {
      originals.set(node, src)
      node.data = result
    }
  } else if (node.nodeType === Node.ELEMENT_NODE) {
    for (const attr of ['aria-label', 'alt', 'placeholder']) {
      const a = node.getAttributeNode(attr)
      if (a) {
        const src = originals.get(a) ?? a.value
        if (translate(src) !== a.value) {
          originals.set(a, src)
          a.value = translate(src)
        }
      }
    }
    for (const child of node.childNodes) localize(child)
  }
}
function setLanguage() {
  language = languagePicker.value || 'id'
  locale = { id: 'id-ID', en: 'en-US', ko: 'ko-KR' }[language]
  document.documentElement.lang = language
  localize(document.body)
  if (typeof syncPicker === 'function') document.querySelectorAll('.picker select').forEach(syncPicker)
}
function startLocalization() {
  setLanguage()
  languagePicker.onchange = () => {
    try {
      localStorage.setItem('language', languagePicker.value)
    } catch {}
    setLanguage()
    if (document.querySelector('#soundToggle')) {
      updateSound()
      showCollection()
    }
    document.title = translate(titleMap[page]) + ' · ksyncode'
    if (
      ['agenda', 'news', 'concert', 'artists', 'charts'].includes(page) &&
      document.querySelector('#results')
    )
      renderIndex()
    if (page === 'home' && document.querySelector('#front')) homeFeeds()
    if (page === 'trip' && document.querySelector('#budget')) {
      showItinerary()
      budget()
      prices()
    }
  }
  new MutationObserver((changes) => {
    if (language === 'id') return
    for (const change of changes) for (const node of change.addedNodes) if (node.isConnected) localize(node)
  }).observe(document.body, { childList: true, subtree: true })
}
const fragmentPattern = new RegExp(
  '(?<![\\p{L}\\d])(?:' +
    [...words.keys()]
      .sort((a, b) => b.length - a.length)
      .map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|') +
    ')(?![\\p{L}\\d])',
  'gu',
)
const originalCover = document.querySelector('main').innerHTML
startLocalization()
