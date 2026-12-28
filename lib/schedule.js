// Confirmed extra shows missing from the upstream calendar. Prefer upstream revisions.
const additions = [
  {
    id: 'arirang-jakarta-20261229',
    title: "BTS WORLD TOUR 'ARIRANG' · Jakarta (Day 3)",
    title_ko: "방탄소년단 월드 투어 'ARIRANG' · 자카르타 3일 차",
    artist: { name: 'BTS' },
    date: '2026-12-29',
    location: 'Gelora Bung Karno Main Stadium, Jakarta, Indonesia',
    location_ko: '겔로라 붕 카르노 주경기장, 자카르타, 인도네시아',
    source_url: 'https://weverse.io/bts/notice/36777',
    type: 'tour',
    confirmed: true,
  },
  {
    id: 'arirang-bulacan-20270316',
    title: "BTS WORLD TOUR 'ARIRANG' · Bulacan",
    artist: { name: 'BTS' },
    date: '2027-03-16',
    location: 'Philippine Sports Stadium, Bulacan, Philippines',
    source_url: 'https://weverse.io/bts/notice/36777',
    type: 'tour',
    confirmed: true,
  },
]
module.exports = function schedule(data) {
  const rows = (data.events || data.data || data).filter((e) => !e.category || e.category === 'kpop')
  for (const item of additions) {
    if (
      !rows.some(
        (e) =>
          e.artist?.name === item.artist.name &&
          e.type === 'tour' &&
          e.date <= item.date &&
          (e.end_date || e.date) >= item.date,
      )
    )
      rows.push(item)
  }
  return rows
}
