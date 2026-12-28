'use strict'
// Each choice records the source and distinguishes greetings from titles and interview excerpts.
const cardQuotes = Object.freeze({
  BLACKPINK: [
    ['BLACKPINK in your area!', 'https://karchives.com/blackpink/', 'Slogan'],
    ['BLACKPINK is the revolution!', 'https://karchives.com/blackpink/', 'Slogan'],
    [
      'I’m Jisoo, I’m okay.',
      'https://kmagazine.mx/k-pop/frases-que-blackpink-si-dijo-divertidas-iconic-lines/',
      'Sumber kutipan',
    ],
  ],
  BTS: [
    ['I purple you.', 'https://magazine.weverse.io/article/view/867?artist=BTS&lang=en', 'Slogan'],
    [
      'Bang! Tan!',
      'https://www.koreaboo.com/lists/10-fun-kpop-idol-group-greetings-unforgettable-catchy/',
      'Sapaan grup',
    ],
    [
      'Speak yourself.',
      'https://www.unicef.org/press-releases/we-have-learned-love-ourselves-so-now-i-urge-you-speak-yourself',
      'Sumber kutipan',
    ],
  ],
  aespa: [
    ['Be MY æ!', 'https://kprofiles.com/aespa-members-profile/', 'Sapaan grup'],
    ['The most precious friend.', 'https://kprofiles.com/aespa-members-profile/', 'Makna nama'],
    [
      'SYNK · HYPER LINE',
      'https://shop.weverse.io/en/shop/JPY/artists/133/notices/5210',
      'Nama tur atau acara',
    ],
  ],
  'Stray Kids': [
    ['You make Stray Kids STAY.', 'https://karchives.com/stray-kids/', 'Slogan'],
    ['Step out!', 'https://www.koreaboo.com/lists/try-guess-kpop-groups-official-greetings/', 'Sapaan grup'],
    ['Stray Kids everywhere all around the world!', 'https://karchives.com/stray-kids/', 'Slogan'],
  ],
  IVE: [
    ['Dive into IVE!', 'https://kvillage.jp/school/tennoji/blog/325111/', 'Sapaan grup'],
    [
      'Show what I have!',
      'https://www.soompi.com/article/1606627wpp/ive-announces-1st-ever-world-tour-show-what-i-have',
      'Nama tur atau acara',
    ],
    [
      'We’re going to shine at the top, we belong at the top.',
      'https://www.nme.com/features/music-interviews/ive-were-going-to-shine-at-the-top-we-belong-at-the-top-3428649',
      'Sumber kutipan',
    ],
  ],
  SEVENTEEN: [
    ['Say the name! SEVENTEEN!', 'https://kprofiles.com/seventeen-members-profile/', 'Sapaan grup'],
    ['13 members, 3 units, 1 team.', 'https://kconusa.com/seventeen-coming-kcon-ny/', 'Makna nama'],
    [
      'The light that illuminates the brightest for someone.',
      'https://www.seventeen.com/celebrity/a34535329/seventeen-k-pop-members-on-band-semicolon/',
      'Sumber kutipan',
    ],
  ],
  TWICE: [
    [
      'One in a million!',
      'https://www.koreaboo.com/lists/10-fun-kpop-idol-group-greetings-unforgettable-catchy/',
      'Sapaan grup',
    ],
    [
      'We will repay your love with twice of our love.',
      'https://www.soompi.com/article/785047wpp/the-name-of-the-fan-club-of-twice-unveiled',
      'Sumber kutipan',
    ],
    [
      'Once through the ears and once through the eyes.',
      'https://www.grammy.com/news/twice-eyes-wide-open-interview-k-pop/',
      'Sumber kutipan',
    ],
  ],
  'LE SSERAFIM': [
    ['I’m Fearless.', 'https://campaigns.weverse.io/WV1294Q9PU', 'Makna nama'],
    [
      'FEARNADA.',
      'https://www.koreajoongangdaily.com/entertainment/girl-group-le-sserafim-to-hold-its-first-fan-meetandgreet-in-march/10817271',
      'Nama tur atau acara',
    ],
    ['EASY CRAZY HOT', 'https://weverse.io/lesserafim/notice/25365', 'Nama tur atau acara'],
  ],
  TXT: [
    ['One! Dream!', 'https://kprofiles.com/txt-members-profile/', 'Sapaan grup'],
    ['Moments of Alwaysness.', 'https://weverse.io/txt/notice/563', 'Makna nama'],
    [
      'Because I love the five of us.',
      'https://kpoplife.com/txt-hueningkai-interview-insights/',
      'Sumber kutipan',
    ],
  ],
  ATEEZ: [
    ['8 makes 1 team!', 'https://www.reddit.com/r/kpop_uncensored/comments/1fab27l/', 'Sapaan grup'],
    [
      'ATEEZ + Destiny = ATINY.',
      'https://younghollywood.com/videos/music/pop/meet-super-rookie-kpop-group-ateez.html?t=472',
      'Makna nama',
    ],
    [
      'I love chicken, and I love ATINY.',
      'https://www.esquire.com/videos/explain-this-korean-interview-a18476/',
      'Sumber kutipan',
    ],
  ],
  ITZY: [
    ['All in us!', 'https://www.koreaboo.com/lists/try-guess-kpop-groups-official-greetings/', 'Sapaan grup'],
    ['ITZY and MIDZY trust each other.', 'https://kprofiles.com/itzy-members-profile/', 'Makna nama'],
    [
      'I received and felt so much love from our MIDZYs.',
      'https://kpopconcerts.com/exclusives/interview-itzy-on-hitcny-meeting-fans-and-bond/',
      'Sumber kutipan',
    ],
  ],
  NMIXX: [
    [
      'NMIXX, change up!',
      'https://world.kbs.co.kr/service/contents_view.htm?board_seq=453607&id=&lang=k&menu_cate=enternews',
      'Slogan',
    ],
    ['Nice to MIXX you!', 'https://www.youtube.com/watch?v=do0XLvA8E50', 'Nama tur atau acara'],
    [
      'MIXX UNIVERSITY',
      'https://www.soompi.com/article/1608128wpp/nmixx-announces-1st-fan-concert-nmixx-change-up-mixx-university',
      'Nama tur atau acara',
    ],
  ],
  '&TEAM': [
    [
      'One, two, we link!',
      'https://magazine.weverse.io/article/view/943?artist=ANDTEAM&lang=en',
      'Sapaan grup',
    ],
    ['First Paw Print', 'https://weverse.io/andteam/notice/16380', 'Nama tur atau acara'],
    [
      'I want to make everyone laugh and smile.',
      'https://www.teenvogue.com/story/how-andteam-found-their-pack-and-realized-their-power-interview',
      'Sumber kutipan',
    ],
  ],
  'ALLDAY PROJECT': [
    ['FAMOUS', 'https://theblacklabel.com/artists/allday-project/', 'Judul rilisan'],
    ['Thanks to DAY ONE.', 'https://www.hanteonews.com/en/article/92608', 'Sumber kutipan'],
    ['Stay humble, and be cool on stage.', 'https://www.hanteonews.com/en/article/85452', 'Sumber kutipan'],
  ],
  BABYMONSTER: [
    ['Hello Monsters!', 'https://www.ygfamily.com/en/news/report/6763', 'Nama tur atau acara'],
    ['See you there!', 'https://www.ygfamily.com/en/news/report/5815', 'Nama tur atau acara'],
    [
      'It felt like a dream.',
      'https://www.buzzfeed.com/jessicabui1/babymonster-album-drip',
      'Sumber kutipan',
    ],
  ],
  BIGBANG: [
    ['BIGBANG is back!', 'https://www.ygfamily.co.kr/en/artists/bigbang/discography/294', 'Slogan'],
    ['We’re living a dream.', 'https://yg-life.com/archives/83960?lang=en', 'Sumber kutipan'],
    ['MADE', 'https://www.ygfamily.com/en/news/notice/3211', 'Nama tur atau acara'],
  ],
  BOYNEXTDOOR: [
    ['Who’s there? BOYNEXTDOOR!', 'https://kprofiles.com/boynextdoor-members-profile/', 'Sapaan grup'],
    ['This is what youth is.', 'https://view.asiae.co.kr/en/article/2025051223210559498', 'Sumber kutipan'],
    [
      'They’re the boys who live next door.',
      'https://kprofiles.com/boynextdoor-members-profile/',
      'Makna nama',
    ],
  ],
  CORTIS: [
    [
      'Color outside the lines.',
      'https://magazine.weverse.io/article/view/1927?artist=CORTIS&lang=en',
      'Makna nama',
    ],
    [
      'I’m still your friend.',
      'https://www.forbes.com/sites/laurasirikul/2025/10/23/how-cortis-is-redefining-k-pop-for-their-generation/',
      'Sumber kutipan',
    ],
    [
      'Making music is not a job for us.',
      'https://www.forbes.com/sites/laurasirikul/2025/10/23/how-cortis-is-redefining-k-pop-for-their-generation/',
      'Sumber kutipan',
    ],
  ],
  CRAVITY: [
    ['Get closer!', 'https://www.reddit.com/r/kpopthoughts/comments/10v9npa/', 'Sapaan grup'],
    ['Creativity + Gravity.', 'https://kprofiles.com/cravity-members-profile/', 'Makna nama'],
    ['Center of Gravity.', 'https://www.poptokki.com/pop-tokki-101-a-guide-to-cravity/', 'Makna nama'],
  ],
  ENHYPEN: [
    ['Connect!', 'https://www.reddit.com/r/kpopthoughts/comments/1mhk2vp/', 'Sapaan grup'],
    [
      'Connect, discover each other, and grow together.',
      'https://kprofiles.com/enhypen-members-profile/',
      'Makna nama',
    ],
    [
      'We are exactly as our fans see us.',
      'https://www.elle.com/culture/music/a37939110/enhypen-dimension-dilemma-interview/',
      'Sumber kutipan',
    ],
  ],
  EXO: [
    [
      'We are one!',
      'https://www.soompi.com/article/529213wpp/exclusive-exo-interview-at-mtv-asia-world-stage-in-malaysia',
      'Sapaan grup',
    ],
    [
      'EXO, let’s love!',
      'https://www.soompi.com/article/1374787wpp/watch-exos-chanyeol-shares-his-beautiful-surprise-video-message-for-members',
      'Slogan',
    ],
    [
      'We’re practically fans.',
      'https://www.soompi.com/article/506323wpp/interview-with-exo-part-2-our-hearts-flutter-when-we-see-girls-generation',
      'Sumber kutipan',
    ],
  ],
  Hearts2Hearts: [
    [
      'Chase your choice.',
      'https://glittermagazine.co/2025/02/18/hearts2hearts-sm-entertainments-new-girl-group/',
      'Nama tur atau acara',
    ],
    [
      'Everyone blooms differently.',
      'https://www.wonderlandmagazine.com/2025/10/29/interview-hearts2hearts/',
      'Sumber kutipan',
    ],
    [
      'Move forward together as a greater ‘us’.',
      'https://kprofiles.com/hearts2hearts-members-profile/',
      'Makna nama',
    ],
  ],
  ILLIT: [
    ['Super Real Me.', 'https://kprofiles.com/illit-members-profile/', 'Judul rilisan'],
    ['I’ll like you.', 'https://beliftlab.com/artist/discography/ILLIT/11', 'Judul rilisan'],
    [
      'I learned not to set limits on what I can achieve.',
      'https://www.teenvogue.com/story/illit-members-talk-magnetic-debut-2024-goals-interview',
      'Sumber kutipan',
    ],
  ],
  JO1: [
    ['Go to the top!', 'https://kprofiles.com/jo1-members-profile/', 'Sapaan grup'],
    ['JO1 and me.', 'https://smartmag.jp/archives/41707/', 'Makna nama'],
    [
      'We are JO1-Pop.',
      'https://thathollywoodshow.com/interviews/kpopped-jo1-on-splitting-in-two-and-collaborating-with-kesha-eve-ths-interview/',
      'Sumber kutipan',
    ],
  ],
  KATSEYE: [
    ['Soft is strong.', 'https://kprofiles.com/katseye-members-profile/', 'Judul rilisan'],
    [
      'Beautiful Chaos.',
      'https://www.nme.com/features/music-interviews/katseye-interview-gnarly-beautiful-chaos-ep-3872641',
      'Judul rilisan',
    ],
    [
      'She ate it up.',
      'https://www.teenvogue.com/story/katseye-cover-interview-may-june-2025',
      'Sumber kutipan',
    ],
  ],
  'KISS OF LIFE': [
    [
      'Kiss Road.',
      'https://kpopconcerts.com/event-recaps/recap-kiss-of-life-makes-dreams-come-true-at-the-novo-in-los-angeles/',
      'Nama tur atau acara',
    ],
    [
      'We can continue to heal each other with our music.',
      'https://www.amny.com/entertainment/music/k-pop-kiss-of-life-talk-breakthrough-success/',
      'Sumber kutipan',
    ],
    [
      'It’s amazing how powerful music can be.',
      'https://www.amny.com/entertainment/music/k-pop-kiss-of-life-talk-breakthrough-success/',
      'Sumber kutipan',
    ],
  ],
  MAMAMOO: [
    ['I say Mama, Mamamoo!', 'https://www.reddit.com/r/kpop_uncensored/comments/1fab27l/', 'Sapaan grup'],
    [
      'MY CON.',
      'https://www.soompi.com/article/1573182wpp/mamamoo-announces-dates-and-cities-for-u-s-leg-of-my-con-world-tour',
      'Nama tur atau acara',
    ],
    [
      'I instantly feel more confident.',
      'https://tokkistar.com/exclusive-mamamoo-talks-being-an-artist-during-the-pandemic-and-their-upcoming-online-concert-with-livenow/',
      'Sumber kutipan',
    ],
  ],
  MEOVV: [
    ['My Eyes Open VVide.', 'https://www.youtube.com/watch?v=xVdxNLSdx_U', 'Judul rilisan'],
    ['Apple of my eye.', 'https://kprofiles.com/meovv-members-profile/', 'Makna nama'],
    [
      'Burning Up',
      'https://www.kcrush.com/meovv-make-a-fiery-return-with-their-sweltering-new-dance-track-burning-up/amp/',
      'Judul rilisan',
    ],
  ],
  'MONSTA X': [
    ['Ho! MONSTA X!', 'https://kprofiles.com/monsta-x-members-profile/', 'Sapaan grup'],
    [
      'Our fans are our energy.',
      'https://www.hellokpop.com/list/monsta-x-interviews-with-i-heart-radio-and-zach-sang/',
      'Sumber kutipan',
    ],
    [
      'We Are Here',
      'https://www.soompi.com/article/1344792wpp/monsta-x-wraps-up-world-tour-kihyun-tells-fans-why-he-performed-despite-rib-fracture',
      'Nama tur atau acara',
    ],
  ],
  'NCT 127': [
    ['To the world! This is NCT!', 'https://www.genie.co.kr/magazine/subMain?mgz_seq=4708', 'Sapaan grup'],
    ['Neo City.', 'https://www.youtube.com/watch?v=husrlGJOTTk', 'Nama tur atau acara'],
    [
      'Neo Culture Technology',
      'https://www.grammy.com/news/nct-127-essential-songs-to-know-new-album-walk-videos/',
      'Makna nama',
    ],
  ],
  'NCT DREAM': [
    ['Yo Dream! Fighting!', 'https://kprofiles.com/nct-dream-members-profile/', 'Sapaan grup'],
    ['To the world! This is NCT!', 'https://kprofiles.com/nct-dream-members-profile/', 'Sapaan grup'],
    [
      'We could do something as 7Dream that we’d always dreamed of.',
      'https://www.rollingstone.co.uk/music/living-the-dream-nct-dream-on-touring-the-world-and-their-story-so-far-28401/',
      'Sumber kutipan',
    ],
  ],
  'NCT WISH': [
    ['WISH for Our WISH.', 'https://karchives.com/nct-wish/', 'Slogan'],
    ['To the world! This is NCT!', 'https://www.genie.co.kr/magazine/subMain?mgz_seq=4708', 'Sapaan grup'],
    ['I want to be a person who can inspire someone.', 'https://www.dipe.co.kr/2280686', 'Sumber kutipan'],
  ],
  P1Harmony: [
    ['Plus Everything!', 'https://kprofiles.com/p1harmony-members-profile/', 'Sapaan grup'],
    ['The last piece.', 'https://kprofiles.com/p1harmony-members-profile/', 'Makna nama'],
    [
      'UTOP1A',
      'https://www.koreajoongangdaily.com/entertainment/p1harmony-to-kick-off-second-world-tour-in-april/12338087',
      'Nama tur atau acara',
    ],
  ],
  RIIZE: [
    [
      'Rise & Realize.',
      'https://www.soompi.com/article/1603997wpp/sm-announces-debut-plans-for-new-boy-group-riize',
      'Makna nama',
    ],
    ['With RIIZE anytime, anywhere.', 'https://kprofiles.com/riize-members-profile/', 'Makna nama'],
    [
      'We’ll keep doing what we do.',
      'https://billboarddaily.com/news/riize-insomnia-spotify-performance-new-album-interview-1236406679',
      'Sumber kutipan',
    ],
  ],
  'Red Velvet': [
    ['Happiness!', 'https://kvillage.jp/school/tennoji/blog/325111/', 'Sapaan grup'],
    ['My Dear, ReVe1uv.', 'https://www.youtube.com/watch?v=hmjJ2ZDm6bo', 'Nama tur atau acara'],
    [
      'Even in my next life, I want to be born as Red Velvet.',
      'https://www.soompi.com/article/1481768wpp/red-velvet-thanks-fans-and-looks-back-on-their-career-in-celebration-of-7th-anniversary',
      'Sumber kutipan',
    ],
  ],
  SHINee: [
    ['SHINee’s back!', 'https://karchives.com/shinee/', 'Slogan'],
    [
      'They made us shine.',
      'https://www.soompi.com/article/1176103wpp/shinee-looks-back-10-years-shares-memorable-moments-gratitude-fans',
      'Sumber kutipan',
    ],
    [
      'Perfect Illumination',
      'https://cdn2.smentertainment.com/wp-content/uploads/2024/02/3Q23_PPT_ENG_%EC%8B%A4%EC%A0%81_vF.pdf-2023.11.08-2.pdf#page=8',
      'Nama tur atau acara',
    ],
  ],
  STAYC: [
    ['STAYC girls, it’s going down!', 'https://karchives.com/stayc/', 'Slogan'],
    ['I’ll be by STAYC’s side.', 'https://kprofiles.com/stayc-members-profile/', 'Makna nama'],
    [
      'I’m always cheering you on.',
      'https://www.soompi.com/article/1515699wpp/stayc-talks-young-luv-coms-meaning-and-their-friendship-dynamic',
      'Sumber kutipan',
    ],
  ],
  'THE BOYZ': [
    ['Best we THE BOYZ!', 'https://kprofiles.com/the-boyz-members-profile/', 'Sapaan grup'],
    [
      'We’re always so thankful to The B.',
      'https://www.soompi.com/article/1356837wpp/the-boyz--talk-about-their--2nd-anniversary-role-models-and-more',
      'Sumber kutipan',
    ],
    [
      'ZENERATION II',
      'https://www.soompi.com/article/1686768wpp/the-boyzs-jacob-to-perform-seated-at-tonights-concert-in-kuala-lumpur-due-to-health',
      'Nama tur atau acara',
    ],
  ],
  TREASURE: [
    ['Find your TREASURE!', 'https://kprofiles.com/treasure-members-profile/', 'Sapaan grup'],
    [
      'I feel like the fans are our friends.',
      'https://en.yna.co.kr/view/AEN20200810006300315',
      'Sumber kutipan',
    ],
    ['REBOOT', 'https://www.ygfamily.com/en/news/report/6023', 'Nama tur atau acara'],
  ],
  TWS: [
    ['Twenty four! Seven with us!', 'https://kprofiles.com/tws-members-profile/', 'Sapaan grup'],
    ['With TWS 24/7.', 'https://kprofiles.com/tws-members-profile/', 'Makna nama'],
    [
      'Moving toward that same dream.',
      'https://www.koreajoongangdaily.com/entertainment/who-is-tws-the-group-answers-in-heartfelt-letters-sent-to-fans-and-to-us/12946582',
      'Sumber kutipan',
    ],
  ],
  'Xdinary Heroes': [
    ['We are all heroes!', 'https://kprofiles.com/xdinary-heroes-members-profile/', 'Sapaan grup'],
    ['Extraordinary heroes.', 'https://kprofiles.com/xdinary-heroes-members-profile/', 'Makna nama'],
    [
      'Thank you for pushing me forward and cheering me on.',
      'https://kpopconcerts.com/?p=72172',
      'Sumber kutipan',
    ],
  ],
  ZEROBASEONE: [
    ['D-1, be the one!', 'https://www.reddit.com/r/kpopthoughts/comments/1mhk2vp/', 'Sapaan grup'],
    ['You had me at HELLO.', 'https://wake-one.com/en/artists/zerobaseone/', 'Judul rilisan'],
    [
      'We will climb to the top as ZEROBASEONE.',
      'https://www.soompi.com/article/1588168wpp/zerobaseone-shares-their-resolves-and-goals-ahead-of-debut-in-1st-ever-group-pictorial',
      'Sumber kutipan',
    ],
  ],
  'i-dle': [
    [
      'I am FREE-TY!',
      'https://www.soompi.com/article/1583040wpp/gi-dle-announces-dates-and-locations-for-upcoming-2023-world-tour-i-am-free-ty',
      'Nama tur atau acara',
    ],
    ['Hi guys! We are i-dle!', 'https://kprofiles.com/idle-members-profile/', 'Sapaan grup'],
    [
      'We’ll always be cheering you on.',
      'https://www.seventeen.com/celebrity/a74160493/2026-idle-interview/',
      'Sumber kutipan',
    ],
  ],
  izna: [
    ['Anytime, anywhere, anything.', 'https://kprofiles.com/izna-members-profile/', 'Makna nama'],
    ['Handle with care.', 'https://kprofiles.com/izna-members-profile/', 'Judul rilisan'],
    [
      'I want to meet fans from all over the world.',
      'https://www.hanteonews.com/en/article/77828',
      'Sumber kutipan',
    ],
  ],
  oftheblue: [
    ['Out of the blue.', 'https://www.jype.com/ko/board/ir-data/sgr8cwc8', 'Makna nama'],
    ['Hold on tight!', 'https://transcript-yt.com/watch?v=H8rsfLJMcDk', 'Sumber kutipan'],
    ['Please show us lots of love!', 'https://transcript-yt.com/watch?v=H8rsfLJMcDk', 'Sumber kutipan'],
  ],
  xikers: [
    ['Trick or hike!', 'https://kprofiles.com/xikers-members-profile/', 'Sapaan grup'],
    [
      'My superpower comes from our fans.',
      'https://www.koreatimes.co.kr/amp/entertainment/k-pop/20251031/boy-band-xikers-channels-chaos-confidence-in-superpower-peak',
      'Sumber kutipan',
    ],
    [
      'Tricky House · First Encounter',
      'https://www.soompi.com/article/1610706wpp/xikers-announces-u-s-dates-and-cities-for-1st-world-to',
      'Nama tur atau acara',
    ],
  ],
})
