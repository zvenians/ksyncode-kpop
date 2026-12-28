const channels = new Map([
  ...require('../public/groups.json')
    .filter((g) => g.handle)
    .map((g) => [g.handle, g.channel]),
  ...Object.values(require('../public/channels.json')),
])
const names = [
  'Blackpink',
  'BTS',
  'Aespa',
  'Stray Kids',
  'Ive (group)',
  'Seventeen (South Korean band)',
  'Twice',
  'Le Sserafim',
  'Tomorrow X Together',
  'Ateez',
  'Itzy',
  'Nmixx',
  'P1Harmony',
  'Exo',
  'I-dle',
  'TWS (group)',
  'Hearts2Hearts',
  'Zerobaseone',
  'Riize',
  'NCT Dream',
  'Kiss of Life (group)',
  'Xdinary Heroes',
  'NCT Wish',
  '&Team',
  'Cravity',
  'Illit',
  'Shinee',
  'Treasure (band)',
  'Meovv',
  'Izna',
  'StayC',
  'Cortis',
  'Red Velvet (group)',
  'The Boyz (South Korean band)',
  'AllDay Project',
  'BoyNextDoor',
  'Enhypen',
  'NCT 127',
  'Mamamoo',
  'Katseye',
  'Monsta X',
  'Babymonster',
  'JO1',
  'Xikers',
  'BigBang (South Korean band)',
]
const get = async (url, opt = {}) => {
  const r = await fetch(url, {
    signal: AbortSignal.timeout(6000),
    headers: { 'User-Agent': 'ksyncode/2.0 (https://github.com/zvenians/ksyncode-kpop)' },
    ...opt,
  })
  if (!r.ok) throw Error(String(r.status))
  return r
}
const json = async (url) => (await get(url)).json()
async function bio(n) {
  let title = names.find((t) => t.toLowerCase().split(' (')[0] === n.toLowerCase()) || n
  if (n === 'TXT') title = 'Tomorrow X Together'
  const url = 'https://en.wikipedia.org/wiki/' + encodeURIComponent(title.replaceAll(' ', '_'))
  const a = await json(url.replace('/wiki/', '/api/rest_v1/page/summary/'))
  if (!/Korean|K-pop|girl group|boy band|Japanese/i.test(a.extract)) throw Error('ambiguous')
  return {
    url,
    photo: a.originalimage?.source || a.thumbnail?.source,
    summary: a.extract?.slice(0, 900),
    credit: a.originalimage?.source
      ? 'https://commons.wikimedia.org/wiki/File:' + a.originalimage.source.split('/').pop()
      : url,
  }
}
async function videos(handle) {
  if (!channels.has(handle)) return []
  const k = process.env.YOUTUBE_API_KEY
  const id = channels.get(handle)
  if (!id) throw Error('channel')
  if (k) {
    const ids = (
      await json(
        'https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults=15&playlistId=UU' +
          id.slice(2) +
          '&key=' +
          k,
      )
    ).items.map((x) => x.contentDetails.videoId)
    const rows = await json(
      'https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=' +
        ids.join(',') +
        '&key=' +
        k,
    )
    const videos = rows.items.map((x) => ({
      id: x.id,
      title: x.snippet.title,
      date: x.snippet.publishedAt,
      views: x.statistics.viewCount,
      live: x.snippet.liveBroadcastContent,
      cc: x.contentDetails.caption === 'true',
    }))
    // Caption languages are separate from the general "has captions" flag.
    if (process.env.CHECK_SUBTITLES === '1')
      await Promise.allSettled(
        videos
          .filter((x) => x.cc)
          .map(async (v) => {
            const tracks = await json(
              'https://www.googleapis.com/youtube/v3/captions?part=snippet&videoId=' + v.id + '&key=' + k,
            )
            v.idSub = tracks.items.some((c) => /^id(-|$)/i.test(c.snippet.language) && !c.snippet.isDraft)
          }),
      )
    return videos
  }
  const feed = await (await get('https://www.youtube.com/feeds/videos.xml?channel_id=' + id)).text()
  return feed
    .split('<entry>')
    .slice(1)
    .map((s) => ({
      id: s.match(/<yt:videoId>([\w-]+)/)?.[1],
      title: s.match(/<title>(.*?)<\/title>/)?.[1]?.replaceAll('&amp;', '&'),
      date: s.match(/<published>(.*?)</)?.[1],
      views: s.match(/views="(\d+)"/)?.[1],
    }))
    .filter((x) => x.id && x.title)
}
async function spotify(n) {
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env
  if (!id || !secret) return []
  const token = await (
    await get('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        Authorization: 'Basic ' + Buffer.from(id + ':' + secret).toString('base64'),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    })
  ).json()
  const d = await (
    await get(
      'https://api.spotify.com/v1/search?type=album&market=ID&limit=10&q=' +
        encodeURIComponent('artist:' + n),
      { headers: { Authorization: 'Bearer ' + token.access_token } },
    )
  ).json()
  return d.albums.items.map((a) => ({
    artistName: a.artists.map((x) => x.name).join(', '),
    name: a.name,
    url: a.external_urls.spotify,
    releaseDate: a.release_date,
    artworkUrl100: a.images.at(-1)?.url,
  }))
}
module.exports = async (req, res) => {
  const { name, handle } = req.query
  if (typeof name !== 'string' || !/^[\p{L}\d.&() +_-]{1,45}$/u.test(name)) return res.status(400).json({})
  const [profile, video, albums] = await Promise.allSettled([bio(name), videos(handle), spotify(name)])
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=1800, stale-while-revalidate=86400')
  res.json({
    profile: profile.value,
    video: video.value || [],
    albums: albums.value || [],
    checked: new Date(),
    stats: !!process.env.YOUTUBE_API_KEY,
  })
}
