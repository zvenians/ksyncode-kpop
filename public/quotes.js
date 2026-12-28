'use strict'
// Short, non-lyrical excerpts and spoken greetings. Each choice carries its own source.
// Capitalization and final punctuation are standardized for printing.
const cardQuotes = Object.freeze({
  BLACKPINK: [
    [
      'I’m Jisoo, I’m okay.',
      'https://kmagazine.mx/k-pop/frases-que-blackpink-si-dijo-divertidas-iconic-lines/',
    ],
    [
      'I really get so much energy from my fans.',
      'https://sbsstar.net/article/N1006715511/lisa-talks-about-blackpinks-exceptional-teamwork-determination',
    ],
    [
      'We always tell each other to work hard.',
      'https://sbsstar.net/article/N1006715511/lisa-talks-about-blackpinks-exceptional-teamwork-determination',
    ],
  ],
  BTS: [
    [
      'We purple you.',
      'https://www.soompi.com/article/1269035wpp/kim-joon-ho-shares-sweet-text-messages-exchanged-btss-v-2-days-1-night',
    ],
    ['Bang! Tan!', 'https://www.koreaboo.com/lists/10-fun-kpop-idol-group-greetings-unforgettable-catchy/'],
    [
      'Music transcends language.',
      'https://btsinterviews.wordpress.com/2022/03/31/06-17-time-magazine-w-namjoon/',
    ],
  ],
  aespa: [
    [
      'We’re like a small tight-knit family.',
      'https://au.rollingstone.com/music/music-features/aespa-savage-interview-2-31989',
    ],
    [
      'We have no secrets.',
      'https://au.rollingstone.com/music/music-features/aespa-savage-interview-2-31989',
    ],
    [
      'We can practice and film together.',
      'https://au.rollingstone.com/music/music-features/aespa-savage-interview-2-31989',
    ],
  ],
  'Stray Kids': [
    ['Step out!', 'https://www.koreaboo.com/lists/try-guess-kpop-groups-official-greetings/'],
    [
      'Every moment was memorable.',
      'https://www.rollingstone.co.uk/music/stray-kids-make-history-as-the-first-k-pop-group-to-perform-at-tottenham-hotspur-stadium-52179/',
    ],
    [
      'The whole experience felt like a gift.',
      'https://www.rollingstone.co.uk/music/stray-kids-make-history-as-the-first-k-pop-group-to-perform-at-tottenham-hotspur-stadium-52179/',
    ],
  ],
  IVE: [
    ['Dive into IVE!', 'https://kvillage.jp/school/tennoji/blog/325111/'],
    ['We grow and learn from each other.', 'https://www.wonderlandmagazine.com/2026/03/31/interview-ive/'],
    [
      'We’ve always kept moving forward step by step.',
      'https://www.wonderlandmagazine.com/2026/03/31/interview-ive/',
    ],
  ],
  SEVENTEEN: [
    ['Say the name!', 'https://www.koreaboo.com/lists/try-guess-kpop-groups-official-greetings/'],
    [
      'The light that illuminates the brightest for someone.',
      'https://www.seventeen.com/celebrity/a34535329/seventeen-k-pop-members-on-band-semicolon/?src=',
    ],
    [
      'I would say family.',
      'https://www.seventeen.com/celebrity/a34535329/seventeen-k-pop-members-on-band-semicolon/?src=',
    ],
  ],
  TWICE: [
    [
      'One in a million!',
      'https://www.koreaboo.com/lists/10-fun-kpop-idol-group-greetings-unforgettable-catchy/',
    ],
    [
      'Once through the ears and once through the eyes.',
      'https://www.grammy.com/news/twice-eyes-wide-open-interview-k-pop/',
    ],
    [
      'We never hide our feelings.',
      'https://sbsstar.net/article/N1005461297/the-members-of-twice-share-secrets-to-their-great-teamwork',
    ],
  ],
  'LE SSERAFIM': [
    [
      'I could dance to that in my sleep.',
      'https://magazine.weverse.io/article/view/557?artist=LE+SSERAFIM&lang=en',
    ],
    [
      'I think I’ll keep having new goals.',
      'https://magazine.weverse.io/article/view/557?artist=LE+SSERAFIM&lang=en',
    ],
    ['We rely on each other.', 'https://magazine.weverse.io/article/view/557?artist=LE+SSERAFIM&lang=en'],
  ],
  TXT: [
    ['Because I love the five of us.', 'https://kpoplife.com/txt-hueningkai-interview-insights/'],
    [
      'I absolutely love our songs and our dances.',
      'https://kpoplife.com/txt-hueningkai-interview-insights/',
    ],
    [
      'We’re just like family.',
      'https://www.koreaboo.com/news/txt-hueningkai-weverse-magazine-members-different-company-strategy-improve-teamwork/',
    ],
  ],
  ATEEZ: [
    ['8 makes 1 team!', 'https://www.reddit.com/r/kpop_uncensored/comments/1fab27l/'],
    [
      'I love chicken, and I love ATINY.',
      'https://www.esquire.com/videos/explain-this-korean-interview-a18476/',
    ],
    ['Thanks so much to all our fans overseas.', 'https://www.papermag.com/ateez-k-pop-group-interview'],
  ],
  ITZY: [
    ['All in us!', 'https://www.koreaboo.com/lists/try-guess-kpop-groups-official-greetings/'],
    [
      'I received and felt so much love from our MIDZYs.',
      'https://kpopconcerts.com/exclusives/interview-itzy-on-hitcny-meeting-fans-and-bond/',
    ],
    [
      'Caring and respecting each other.',
      'https://kpopconcerts.com/exclusives/interview-itzy-on-hitcny-meeting-fans-and-bond/',
    ],
  ],
  NMIXX: [
    [
      'I always think of rainbows.',
      'https://www.soompi.com/article/1555611wpp/nmixx-describes-their-group-identity-affection-for-one-another-and-more',
    ],
    [
      'I’m in charge of bold and lively energy.',
      'https://www.soompi.com/article/1555611wpp/nmixx-describes-their-group-identity-affection-for-one-another-and-more',
    ],
    [
      'I try to be strict with myself and generous to others.',
      'https://www.soompi.com/article/1555611wpp/nmixx-describes-their-group-identity-affection-for-one-another-and-more',
    ],
  ],
  '&TEAM': [
    [
      'I want to make everyone laugh and smile.',
      'https://www.teenvogue.com/story/how-andteam-found-their-pack-and-realized-their-power-interview',
    ],
    [
      'I also love sharing that beat with the members.',
      'https://www.teenvogue.com/story/how-andteam-found-their-pack-and-realized-their-power-interview',
    ],
    [
      'That’s my strength.',
      'https://www.teenvogue.com/story/how-andteam-found-their-pack-and-realized-their-power-interview',
    ],
  ],
  'ALLDAY PROJECT': [
    ['Stay humble, and be cool on stage.', 'https://www.hanteonews.com/en/article/85452'],
    ['We supported each other throughout the process.', 'https://www.hanteonews.com/en/article/85452'],
    ['I LOVE FASHION', 'https://www.hanteonews.com/en/article/85452'],
  ],
  BABYMONSTER: [
    ['It felt like a dream.', 'https://www.buzzfeed.com/jessicabui1/babymonster-album-drip'],
    ['I always give it my all.', 'https://www.buzzfeed.com/jessicabui1/babymonster-album-drip'],
    ['I’ve always loved K-pop so much.', 'https://www.buzzfeed.com/jessicabui1/babymonster-album-drip'],
  ],
  BIGBANG: [
    ['We’re living a dream.', 'https://yg-life.com/archives/83960?lang=en'],
    [
      'We have the best synergy when we are together.',
      'https://www.soompi.com/article/728963wpp/g-dragon-and-t-o-p-share-about-bigbangs-synergy-reveal-they-have-yet-to-fight',
    ],
    [
      'We are close friends.',
      'https://www.soompi.com/article/728963wpp/g-dragon-and-t-o-p-share-about-bigbangs-synergy-reveal-they-have-yet-to-fight',
    ],
  ],
  BOYNEXTDOOR: [
    ['This is what youth is.', 'https://view.asiae.co.kr/en/article/2025051223210559498'],
    ['We completed it together.', 'https://view.asiae.co.kr/en/article/2025051223210559498'],
    ['I felt how much we were becoming one.', 'https://view.asiae.co.kr/en/article/2025051223210559498'],
  ],
  CORTIS: [
    [
      'I’m still your friend.',
      'https://www.forbes.com/sites/laurasirikul/2025/10/23/how-cortis-is-redefining-k-pop-for-their-generation/',
    ],
    [
      'Let’s work on this together.',
      'https://magazine.weverse.io/article/view/1572?artist=CORTIS&lang=loona+album+sales',
    ],
    [
      'Making music is not a job for us.',
      'https://www.forbes.com/sites/laurasirikul/2025/10/23/how-cortis-is-redefining-k-pop-for-their-generation/',
    ],
  ],
  CRAVITY: [
    ['Get closer!', 'https://www.reddit.com/r/kpopthoughts/comments/10v9npa/'],
    [
      'I’m happy but I still can’t believe it.',
      'https://www.teenvogue.com/story/cravity-members-profile-interview-2020',
    ],
    ['We were all very happy.', 'https://www.teenvogue.com/story/cravity-members-profile-interview-2020'],
  ],
  ENHYPEN: [
    ['Connect!', 'https://www.reddit.com/r/kpopthoughts/comments/1mhk2vp/'],
    [
      'We are exactly as our fans see us.',
      'https://www.elle.com/culture/music/a37939110/enhypen-dimension-dilemma-interview/',
    ],
    [
      'We are even closer to each other than we seem.',
      'https://www.elle.com/culture/music/a37939110/enhypen-dimension-dilemma-interview/',
    ],
  ],
  EXO: [
    [
      'We are one!',
      'https://www.soompi.com/article/529213wpp/exclusive-exo-interview-at-mtv-asia-world-stage-in-malaysia',
    ],
    [
      'I hope that we would stick together like glue.',
      'https://www.soompi.com/article/506323wpp/interview-with-exo-part-2-our-hearts-flutter-when-we-see-girls-generation',
    ],
    [
      'We’re practically fans.',
      'https://www.soompi.com/article/506323wpp/interview-with-exo-part-2-our-hearts-flutter-when-we-see-girls-generation',
    ],
  ],
  Hearts2Hearts: [
    [
      'Everyone blooms differently.',
      'https://www.wonderlandmagazine.com/2025/10/29/interview-hearts2hearts/',
    ],
    [
      'I can truly enjoy being on stage.',
      'https://www.wonderlandmagazine.com/2025/10/29/interview-hearts2hearts/',
    ],
    [
      'I’m still learning and growing myself.',
      'https://www.wonderlandmagazine.com/2025/10/29/interview-hearts2hearts/',
    ],
  ],
  ILLIT: [
    [
      'I learned not to set limits on what I can achieve.',
      'https://www.teenvogue.com/story/illit-members-talk-magnetic-debut-2024-goals-interview',
    ],
    [
      'We want to express our genuine selves on stage.',
      'https://www.teenvogue.com/story/illit-members-talk-magnetic-debut-2024-goals-interview',
    ],
    [
      'I could see myself grow.',
      'https://www.teenvogue.com/story/illit-members-talk-magnetic-debut-2024-goals-interview',
    ],
  ],
  JO1: [
    [
      'We are JO1-Pop.',
      'https://thathollywoodshow.com/interviews/kpopped-jo1-on-splitting-in-two-and-collaborating-with-kesha-eve-ths-interview/',
    ],
    [
      'We want to create the new culture.',
      'https://thathollywoodshow.com/interviews/kpopped-jo1-on-splitting-in-two-and-collaborating-with-kesha-eve-ths-interview/',
    ],
    [
      'We can create good things on the stage.',
      'https://thathollywoodshow.com/interviews/kpopped-jo1-on-splitting-in-two-and-collaborating-with-kesha-eve-ths-interview/',
    ],
  ],
  KATSEYE: [
    [
      'It’s crazy to know that we’re growing up together.',
      'https://www.teenvogue.com/story/katseye-cover-interview-may-june-2025',
    ],
    [
      'It warms my heart and almost heals my inner child.',
      'https://www.teenvogue.com/story/katseye-cover-interview-may-june-2025',
    ],
    ['She ate it up.', 'https://www.teenvogue.com/story/katseye-cover-interview-may-june-2025'],
  ],
  'KISS OF LIFE': [
    [
      'It’s amazing how powerful music can be.',
      'https://www.amny.com/entertainment/music/k-pop-kiss-of-life-talk-breakthrough-success/',
    ],
    [
      'It’s a two-way street.',
      'https://www.amny.com/entertainment/music/k-pop-kiss-of-life-talk-breakthrough-success/',
    ],
    [
      'We can continue to heal each other with our music.',
      'https://www.amny.com/entertainment/music/k-pop-kiss-of-life-talk-breakthrough-success/',
    ],
  ],
  MAMAMOO: [
    ['I say Mama, Mamamoo!', 'https://www.reddit.com/r/kpop_uncensored/comments/1fab27l/'],
    [
      'I instantly feel more confident.',
      'https://tokkistar.com/exclusive-mamamoo-talks-being-an-artist-during-the-pandemic-and-their-upcoming-online-concert-with-livenow/',
    ],
    [
      'I hope the day we see our fans again comes soon.',
      'https://tokkistar.com/exclusive-mamamoo-talks-being-an-artist-during-the-pandemic-and-their-upcoming-online-concert-with-livenow/',
    ],
  ],
  MEOVV: [
    ['I want to eat and hang out together.', 'https://www.kpopecho.com/p/meovv.html'],
    ['Sing together at a concert.', 'https://www.kpopecho.com/p/meovv.html'],
    ['Go to a photo booth.', 'https://www.kpopecho.com/p/meovv.html'],
  ],
  'MONSTA X': [
    [
      'Our fans are our energy.',
      'https://www.hellokpop.com/list/monsta-x-interviews-with-i-heart-radio-and-zach-sang/',
    ],
    [
      'I want to make a song for Monbebes.',
      'https://www.hellokpop.com/list/monsta-x-interviews-with-i-heart-radio-and-zach-sang/',
    ],
    ['We have come here step by step.', 'https://en.yna.co.kr/view/AEN20190218007800315'],
  ],
  'NCT 127': [
    [
      'We’re pretty much family.',
      'https://www.etonline.com/nct-127-opens-up-about-overcoming-the-stresses-and-challenges-of-their-growing-careers-exclusive',
    ],
    [
      'It was an unforgettable experience.',
      'https://www.etonline.com/nct-127-opens-up-about-overcoming-the-stresses-and-challenges-of-their-growing-careers-exclusive',
    ],
    [
      'We can sometimes lean on one another.',
      'https://www.etonline.com/nct-127-opens-up-about-overcoming-the-stresses-and-challenges-of-their-growing-careers-exclusive',
    ],
  ],
  'NCT DREAM': [
    [
      'Safe haven.',
      'https://www.rollingstone.co.uk/music/living-the-dream-nct-dream-on-touring-the-world-and-their-story-so-far-28401/',
    ],
    [
      'We could do something as 7Dream that we’d always dreamed of.',
      'https://www.rollingstone.co.uk/music/living-the-dream-nct-dream-on-touring-the-world-and-their-story-so-far-28401/',
    ],
    [
      'It’s more special because I spent it with my members.',
      'https://www.rollingstone.co.uk/music/living-the-dream-nct-dream-on-touring-the-world-and-their-story-so-far-28401/',
    ],
  ],
  'NCT WISH': [
    ['I want to be a person who can inspire someone.', 'https://www.dipe.co.kr/2280686'],
    ['I’m preparing really hard to show my best.', 'https://www.dipe.co.kr/2280686'],
    ['I’m really looking forward to it.', 'https://www.dipe.co.kr/2280686'],
  ],
  P1Harmony: [
    [
      'I think we are inspiring each other.',
      'https://www.koreatimes.co.kr/entertainment/k-pop/20220729/interview-p1harmony-how-a-team-of-talented-individuals-creates-synergy',
    ],
    [
      'We love reading their letters as they are so genuine and real.',
      'https://www.koreatimes.co.kr/entertainment/k-pop/20220729/interview-p1harmony-how-a-team-of-talented-individuals-creates-synergy',
    ],
    [
      'I came to love it.',
      'https://www.koreatimes.co.kr/entertainment/k-pop/20220729/interview-p1harmony-how-a-team-of-talented-individuals-creates-synergy',
    ],
  ],
  RIIZE: [
    [
      'We’ll keep doing what we do.',
      'https://billboarddaily.com/news/riize-insomnia-spotify-performance-new-album-interview-1236406679',
    ],
    [
      'We’ll come see you guys often.',
      'https://billboarddaily.com/news/riize-insomnia-spotify-performance-new-album-interview-1236406679',
    ],
    [
      'We’re kind of just normal guys.',
      'https://billboarddaily.com/news/riize-insomnia-spotify-performance-new-album-interview-1236406679',
    ],
  ],
  'Red Velvet': [
    ['Happiness!', 'https://kvillage.jp/school/tennoji/blog/325111/'],
    [
      'Even in my next life, I want to be born as Red Velvet.',
      'https://www.soompi.com/article/1481768wpp/red-velvet-thanks-fans-and-looks-back-on-their-career-in-celebration-of-7th-anniversary',
    ],
    [
      'You feel so proud once it’s all done.',
      'https://www.soompi.com/article/1481768wpp/red-velvet-thanks-fans-and-looks-back-on-their-career-in-celebration-of-7th-anniversary',
    ],
  ],
  SHINee: [
    [
      'They made us shine.',
      'https://www.soompi.com/article/1176103wpp/shinee-looks-back-10-years-shares-memorable-moments-gratitude-fans',
    ],
    [
      'Everything was memorable.',
      'https://www.soompi.com/article/1176103wpp/shinee-looks-back-10-years-shares-memorable-moments-gratitude-fans',
    ],
    [
      'We did everything together as a team.',
      'https://www.soompi.com/article/1176103wpp/shinee-looks-back-10-years-shares-memorable-moments-gratitude-fans',
    ],
  ],
  STAYC: [
    [
      'I’m always cheering you on.',
      'https://www.soompi.com/article/1515699wpp/stayc-talks-young-luv-coms-meaning-and-their-friendship-dynamic',
    ],
    [
      'I’m so happy thanks to you!',
      'https://www.soompi.com/article/1515699wpp/stayc-talks-young-luv-coms-meaning-and-their-friendship-dynamic',
    ],
    [
      'My dream is to sing while playing guitar or piano.',
      'https://www.soompi.com/article/1515699wpp/stayc-talks-young-luv-coms-meaning-and-their-friendship-dynamic',
    ],
  ],
  'THE BOYZ': [
    [
      'We’re always so thankful to The B.',
      'https://www.soompi.com/article/1356837wpp/the-boyz--talk-about-their--2nd-anniversary-role-models-and-more',
    ],
    [
      'It’s reminding me of so many memories.',
      'https://www.soompi.com/article/1356837wpp/the-boyz--talk-about-their--2nd-anniversary-role-models-and-more',
    ],
    [
      'When we’re on stage.',
      'https://www.soompi.com/article/1356837wpp/the-boyz--talk-about-their--2nd-anniversary-role-models-and-more',
    ],
  ],
  TREASURE: [
    ['I feel like the fans are our friends.', 'https://en.yna.co.kr/view/AEN20200810006300315'],
    ['Being happy with everyone.', 'https://yg-life.com/archives/158431?lang=en'],
    ['We are happy every day after making debut.', 'https://yg-life.com/archives/158431?lang=en'],
  ],
  TWS: [
    [
      'I think teamwork comes from trial and error.',
      'https://www.koreajoongangdaily.com/entertainment/who-is-tws-the-group-answers-in-heartfelt-letters-sent-to-fans-and-to-us/12946582',
    ],
    [
      'Moving toward that same dream.',
      'https://www.koreajoongangdaily.com/entertainment/who-is-tws-the-group-answers-in-heartfelt-letters-sent-to-fans-and-to-us/12946582',
    ],
    ['I purely love this job.', 'https://www.starnewskorea.com/en/music/2026/11/02/2026103015145159892'],
  ],
  'Xdinary Heroes': [
    ['I love you so much.', 'https://kpopconcerts.com/?p=72172'],
    ['Thank you for pushing me forward and cheering me on.', 'https://kpopconcerts.com/?p=72172'],
    ['Let’s do this!', 'https://kpopconcerts.com/?p=72172'],
  ],
  ZEROBASEONE: [
    ['D-1, be the one!', 'https://www.reddit.com/r/kpopthoughts/comments/1mhk2vp/'],
    [
      'We will climb to the top as ZEROBASEONE.',
      'https://www.soompi.com/article/1588168wpp/zerobaseone-shares-their-resolves-and-goals-ahead-of-debut-in-1st-ever-group-pictorial',
    ],
    [
      'We will become the greatest K-pop artist.',
      'https://www.soompi.com/article/1588168wpp/zerobaseone-shares-their-resolves-and-goals-ahead-of-debut-in-1st-ever-group-pictorial',
    ],
  ],
  'i-dle': [
    [
      'We’ll always be cheering you on.',
      'https://www.seventeen.com/celebrity/a74160493/2026-idle-interview/',
    ],
    [
      'I’m really proud of where we are.',
      'https://www.seventeen.com/celebrity/a74160493/2026-idle-interview/',
    ],
    [
      'We talk about everything together.',
      'https://www.seventeen.com/celebrity/a74160493/2026-idle-interview/',
    ],
  ],
  izna: [
    ['We’ve really become like a family.', 'https://www.hanteonews.com/en/article/77828'],
    ['I will definitely achieve it.', 'https://www.hanteonews.com/en/article/77828'],
    ['I want to meet fans from all over the world.', 'https://www.hanteonews.com/en/article/77828'],
  ],
  oftheblue: [
    ['Please show us lots of love!', 'https://transcript-yt.com/watch?v=H8rsfLJMcDk'],
    ['Hold on tight!', 'https://transcript-yt.com/watch?v=H8rsfLJMcDk'],
    ['I’m not nervous anymore!', 'https://transcript-yt.com/watch?v=H8rsfLJMcDk'],
  ],
  xikers: [
    [
      'My superpower comes from our fans.',
      'https://www.koreatimes.co.kr/amp/entertainment/k-pop/20251031/boy-band-xikers-channels-chaos-confidence-in-superpower-peak',
    ],
    [
      'That’s our unique chemistry, our superpower.',
      'https://www.koreatimes.co.kr/amp/entertainment/k-pop/20251031/boy-band-xikers-channels-chaos-confidence-in-superpower-peak',
    ],
    [
      'We want the audience to feel that rush too.',
      'https://www.koreatimes.co.kr/amp/entertainment/k-pop/20251031/boy-band-xikers-channels-chaos-confidence-in-superpower-peak',
    ],
  ],
})
