const sources={
 agenda:['https://www.kpopcal.com/api/events.json','https://kpopcal.com/api/events.json'],
 news:['https://www.soompi.com/feed','https://news.google.com/rss/search?q=K-pop+when:7d&hl=id&gl=ID&ceid=ID:id'],
 kr:['https://rss.marketingtools.apple.com/api/v2/kr/music/most-played/50/songs.json','https://itunes.apple.com/kr/rss/topsongs/limit=50/json'],
 id:['https://rss.marketingtools.apple.com/api/v2/id/music/most-played/50/songs.json','https://itunes.apple.com/id/rss/topsongs/limit=50/json']
}
function parse(kind,raw){
 if(kind==='news'){
  return raw.split('<item>').slice(1,41).map(item=>{
   const read=k=>item.split('<'+k+'>')[1]?.split('</'+k+'>')[0].replace(/<!\[CDATA\[|\]\]>/g,'').replace(/&amp;/g,'&').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(n)).replace(/&quot;/g,'"')
   return {title:read('title'),url:read('link'),date:read('pubDate')}
  }).filter(v=>v.title&&v.url)
 }
 const d=JSON.parse(raw)
 if(kind==='agenda')return (d.events||d.data||d).filter(x=>!x.category||x.category==='kpop').map(({artist_slug,type,title,date,end_date,time_kst,location,source,confirmed})=>({artist_slug,type,title,date,end_date,time_kst,location,source,confirmed}))
 if(kind==='albums')return d.results.map(x=>({name:x.collectionName,artistName:x.artistName,url:x.collectionViewUrl,releaseDate:x.releaseDate,artworkUrl100:x.artworkUrl100})).sort((a,b)=>b.releaseDate.localeCompare(a.releaseDate))
 return d.feed.results||d.feed.entry.map(x=>({name:x['im:name'].label,artistName:x['im:artist'].label,url:x.id.label,artworkUrl100:x['im:image'].at(-1).label}))
}
module.exports=async(req,res)=>{
 const {kind,artist}=req.query
 const urls=kind==='albums'&&/^[\w .-]{1,35}$/.test(artist||'')?['https://itunes.apple.com/search?country=kr&entity=album&limit=45&term='+encodeURIComponent(artist)]:sources[kind]
 if(!Array.isArray(urls))return res.status(400).json({error:'Sumber tidak dikenal'})
 for(const url of urls){
  try{
   const r=await fetch(url,{signal:AbortSignal.timeout(6500),headers:{'User-Agent':'ksyncode/1.0 (+https://github.com/zvenians/ksyncode-kpop)'}})
   if(!r.ok)throw Error(r.status)
   const data=parse(kind,await r.text())
   if(!data.length)throw Error('Empty')
   res.setHeader('Cache-Control','public, max-age=120, s-maxage=1800, stale-while-revalidate=86400')
   return res.json({source:new URL(url).hostname,updated:new Date(),data})
  }catch(e){console.warn(kind,url,e.message)}
 }
 res.status(503).json({error:'Sumber belum merespons'})
}
