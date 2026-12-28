// Index only recordings the site owner has explicitly placed in the public library.
// Titles and artist IDs come from the bundled catalogue. This script has no network access.
const fs = require('node:fs')
const path = require('node:path')
const groups = require('../public/groups.json')
const rankings = require('../public/top-tracks.json')
const normalize = (title) =>
  title
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')

function indexSoundtracks(root) {
  const catalogue = {}
  for (const { name, deezer } of groups) {
    if (!deezer) continue
    const dir = path.join(root, String(deezer))
    if (!fs.existsSync(dir)) continue
    const titles = rankings[name] || []
    const order = titles.map(normalize)
    const tracks = []
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isFile() || !/\.(mp3|m4a|wav|ogg)$/i.test(entry.name)) continue
      const title = path.parse(entry.name).name.replaceAll('_', ' ').trim()
      const index = order.indexOf(normalize(title))
      if (index < 0 && order.length) continue
      tracks.push({ title: titles[index] || title, file: entry.name, rank: index })
    }
    if (tracks.length)
      catalogue[name] = tracks.sort((a, b) => a.rank - b.rank).map(({ title, file }) => ({ title, file }))
  }
  return catalogue
}
module.exports = indexSoundtracks
if (require.main === module) {
  const root = path.resolve(__dirname, '../public')
  const data = indexSoundtracks(path.join(root, 'soundtracks'))
  fs.writeFileSync(path.join(root, 'soundtracks.json'), JSON.stringify(data) + '\n')
  console.log('Groups with published recordings:', Object.keys(data).length)
}
