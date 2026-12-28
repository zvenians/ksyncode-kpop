const sources = {
  'music-bank': ['https://www.soompi.com/tag/music-bank/feed'],
  inkigayo: ['https://www.soompi.com/tag/inkigayo/feed'],
  'music-core': ['https://www.soompi.com/tag/music-core/feed'],
  'm-countdown': ['https://www.soompi.com/tag/m-countdown/feed'],
  awards: [
    'https://www.soompi.com/tag/awards/feed',
    'https://news.google.com/rss/search?q=%22K-pop%22+%28%22nominees%22+OR+%22voting%22%29+when:30d&hl=en-US&gl=US&ceid=US:en',
  ],
  fans: ['https://api.github.com/repos/zvenians/ksyncode-kpop/issues?state=open&per_page=50'],
  agenda: ['https://www.kpopcal.com/api/events.json', 'https://kpopcal.com/api/events.json'],
  news: [
    'https://www.soompi.com/feed',
    'https://news.google.com/rss/search?q=K-pop+when:7d&hl=id&gl=ID&ceid=ID:id',
  ],
  kr: [
    'https://rss.marketingtools.apple.com/api/v2/kr/music/most-played/50/songs.json',
    'https://itunes.apple.com/kr/rss/topsongs/limit=50/json',
  ],
  id: [
    'https://rss.marketingtools.apple.com/api/v2/id/music/most-played/50/songs.json',
    'https://itunes.apple.com/id/rss/topsongs/limit=50/json',
  ],
}
function parse(kind, raw) {
  if (['news', 'music-core', 'music-bank', 'inkigayo', 'm-countdown', 'awards'].includes(kind)) {
    return raw
      .split('<item>')
      .slice(1, 41)
      .map((item) => {
        const read = (k) =>
          item
            .split('<' + k + '>')[1]
            ?.split('</' + k + '>')[0]
            .replace(/<!\[CDATA\[|\]\]>/g, '')
            .replace(/&amp;/g, '&')
            .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n))
            .replace(/&quot;/g, '"')
        const thumb = item.match(/<img[^>]+src=["'](https:\/\/[^"' ]+)/i)?.[1]
        return {
          title: read('title'),
          url: read('link'),
          date: read('pubDate'),
          img: thumb,
          tags: [...item.matchAll(/<category><!\[CDATA\[(.+?)\]\]>/g)].map((m) => m[1]),
        }
      })
      .filter((v) => v.title && v.url)
  }
  const d = JSON.parse(raw)
  if (kind === 'fans')
    return d
      .filter((x) => !x.pull_request && x.title.startsWith('[Fan]') && !x.locked)
      .map((x) => ({
        title: x.title.slice(5).trim(),
        url: x.html_url,
        date: x.created_at,
        user: x.user.login,
        comments: x.comments,
        body: (x.body || '').slice(0, 1800),
        votes: [x.reactions?.['+1'] || 0, x.reactions?.['-1'] || 0],
      }))
  if (kind === 'history')
    return d.milestones.map(({ date, title, source, record_holder }) => ({
      date,
      title,
      url: source,
      artist: record_holder,
    }))
  if (kind === 'agenda')
    return require('../lib/schedule')(d).map(
      ({
        id,
        artist_slug,
        artist,
        type,
        title,
        title_ko,
        date,
        end_date,
        time_kst,
        location,
        location_ko,
        source,
        source_url,
        url,
        confirmed,
        description,
        description_ko,
        changes,
      }) => ({
        id,
        artist_slug:
          artist?.name === 'TOMORROW X TOGETHER' ? { ...artist, name: 'TXT' } : artist_slug || artist,
        type,
        title,
        title_ko,
        date,
        end_date,
        time_kst,
        location,
        location_ko,
        source: source_url || url || source,
        confirmed,
        description,
        description_ko,
        changes,
      }),
    )
  if (kind === 'albums')
    return d.data
      ? d.data.map((x) => ({
          name: x.title,
          artistName: x.artist.name,
          url: x.link,
          artworkUrl100: x.cover_medium,
        }))
      : d.results
          .map((x) => ({
            name: x.collectionName,
            artistName: x.artistName,
            url: x.collectionViewUrl,
            releaseDate: x.releaseDate,
            artworkUrl100: x.artworkUrl100,
          }))
          .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))
  return (
    d.feed.results ||
    d.feed.entry.map((x) => ({
      name: x['im:name'].label,
      artistName: x['im:artist'].label,
      url: x.id.label,
      artworkUrl100: x['im:image'].at(-1).label,
    }))
  )
}
module.exports = async (req, res) => {
  const { kind, artist } = req.query
  const group = require('../public/groups.json').find((x) => x.name === artist)
  const urls =
    kind === 'history'
      ? sources.agenda
      : kind === 'albums' && group
        ? [
            'https://api.deezer.com/artist/' + group.deezer + '/albums?limit=100',
            'https://itunes.apple.com/search?country=id&term=' +
              encodeURIComponent(group.full) +
              '&entity=album&limit=100',
          ]
        : sources[kind]
  if (!Array.isArray(urls)) return res.status(400).json({ error: 'Sumber tidak dikenal' })
  for (const url of urls) {
    try {
      const r = await fetch(url, {
        signal: AbortSignal.timeout(6500),
        headers: { 'User-Agent': 'ksyncode/1.0 (+https://github.com/zvenians/ksyncode-kpop)' },
      })
      if (!r.ok) throw Error(r.status)
      const raw = await r.text()
      let data
      if (kind === 'albums' && url.includes('deezer.com')) {
        data = JSON.parse(raw).data.map((a) => ({
          name: a.title,
          artistName: group.name,
          url: a.link,
          releaseDate: a.release_date,
          artworkUrl100: a.cover_medium,
        }))
      } else {
        data = parse(kind, raw)
        if (kind === 'albums')
          data = data.filter((x) =>
            [group.full, group.name, group.ko].some(
              (n) => n && n.toLowerCase() === x.artistName?.toLowerCase(),
            ),
          )
      }
      if (kind !== 'fans' && !data.length) throw Error('Empty')
      res.setHeader(
        'Cache-Control',
        kind === 'fans'
          ? 'public, s-maxage=60'
          : 'public, max-age=120, s-maxage=1800, stale-while-revalidate=86400',
      )
      return res.json({ source: new URL(url).hostname, updated: new Date(), data })
    } catch (e) {
      console.warn(kind, url, e.message)
    }
  }
  res.status(503).json({ error: 'Sumber belum merespons' })
}
