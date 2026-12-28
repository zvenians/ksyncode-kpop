const groups=[
['BLACKPINK','BLINK','2016-08-08','Jisoo:0103 Jennie:0116 Rosé:0211 Lisa:0327','BLACKPINK'],
['BTS','ARMY','2013-06-13','RM:0912 Jin:1204 SUGA:0309 j-hope:0218 Jimin:1013 V:1230 Jungkook:0901','BANGTANTV'],
['aespa','MY','2020-11-17','Karina:0411 Giselle:1030 Winter:0101 Ningning:1023','aespa'],
['Stray Kids','STAY','2018-03-25','Bang_Chan:1003 Lee_Know:1025 Changbin:0811 Hyunjin:0320 Han:0914 Felix:0915 Seungmin:0922 I.N:0208','StrayKids'],
['IVE','DIVE','2021-12-01','Yujin:0901 Gaeul:0924 Rei:0203 Wonyoung:0831 Liz:1121 Leeseo:0221','IVEstarship'],
['SEVENTEEN','CARAT','2015-05-26','S.Coups:0808 Jeonghan:1004 Joshua:1230 Jun:0610 Hoshi:0615 Wonwoo:0717 Woozi:1122 DK:0218 Mingyu:0406 The8:1107 Seungkwan:0116 Vernon:0218 Dino:0211','pledis17'],
['TWICE','ONCE','2015-10-20','Nayeon:0922 Jeongyeon:1101 Momo:1109 Sana:1229 Jihyo:0201 Mina:0324 Dahyun:0528 Chaeyoung:0423 Tzuyu:0614','TWICE'],
['LE SSERAFIM','FEARNOT','2022-05-02','Sakura:0319 Chaewon:0801 Yunjin:1008 Kazuha:0809 Eunchae:1110','LESSERAFIM_official'],
['TXT','MOA','2019-03-04','Soobin:1205 Yeonjun:0913 Beomgyu:0313 Taehyun:0205 Huening_Kai:0814','TXT_bighit'],
['ATEEZ','ATINY','2018-10-24','Hongjoong:1107 Seonghwa:0403 Yunho:0323 Yeosang:0615 San:0710 Mingi:0809 Wooyoung:1126 Jongho:1012','ATEEZofficial'],
['ITZY','MIDZY','2019-02-12','Yeji:0526 Lia:0721 Ryujin:0417 Chaeryeong:0605 Yuna:1209','ITZY'],
['NMIXX','NSWER','2022-02-22','Lily:1017 Haewon:0225 Sullyoon:0126 Bae:1228 Jiwoo:0413 Kyujin:0526','NMIXXOfficial']]
const $=s=>document.querySelector(s),main=$('main'),dialog=$('dialog'),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),safe=u=>/^https:\/\//.test(u)?esc(u):'https://www.kpopcal.com/',external=(url,label,cls='under')=>`<a class="${cls}" href="${safe(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`
const read=(k,d=[])=>JSON.parse(localStorage.getItem(k)||'null')??d,persistChoice=(k,v)=>localStorage.setItem(k,JSON.stringify(v))
let zone=read('zone','WITA'),likes=read('likes'),saved=read('saved'),page='',index=0,items=[],data={},pending={},timer
const zones={WIB:7,WITA:8,WIT:9,KST:9},now=()=>new Date(Date.now()+zones[zone]*36e5).toISOString().slice(0,10)
function toast(t){$('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2400)}
function modal(html){$('article').innerHTML=html;dialog.showModal();dialog.scrollTop=0}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function slide(step){
 index=(index+step+3)%3
 const [img,title,link,action]=[['cover','FAN ZONE','artists','Pilih bias kamu'],['boys','TOP CHART','charts','Cek peringkat'],['stage','ON STAGE','agenda','Lihat jadwal']][index]
 $('.heroimg').src='/'+img+'.webp';$('.heroimg').alt=index===2?'Lautan lightstick di arena konser':'Potret editorial grup fiktif'
 $('h1').textContent=title;$('.caption a').href='#'+link;$('.caption a').innerHTML=action+' <span>↗</span>'
 $('.control strong').textContent='0'+(index+1);$('.meter div').style.width=(index+1)*100/3+'%'
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)for(let s of ['.heroimg','.caption'])$(s).animate([{opacity:.35,transform:'translateX('+step*18+'px)'},{opacity:1,transform:'none'}],{duration:420})
}
async function load(k){
 if(pending[k])return pending[k]
 pending[k]=(async()=>{
 try{const r=await fetch('/api/feed?kind='+k,{signal:AbortSignal.timeout(15500)})
 if(!r.ok)throw Error()
 data[k]=await r.json()
 if(k!=='fans')try{persistChoice('cache'+k,data[k])}catch{}
 }catch{data[k]={...read('cache'+k,{data:[]}),failed:true}}
 delete pending[k]
 })()
 return pending[k]
}
function feedStatus(k){
 let f=data[k];if(!f)return '<p>Memuat…</p>'
 return '<small>'+(f.failed?'Gagal memperbarui. <button class="under" onclick="refresh()">Coba lagi</button> ':'')+(f.updated?esc(f.source)+' · '+new Date(f.updated).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'}):'')+'</small>'
}
function empty(t){return '<p class="empty">'+t+'</p>'}
const match=(s,q)=>s.toLowerCase().includes(q.trim().toLowerCase()),members=g=>g[3].split(' ').map(m=>m.replaceAll('_',' ').split(':'))
function events(){
 const list=(data.agenda?.data||[]).map(e=>({...e}))
 for(let g of groups){
 for(let [n,d] of [...members(g),['Debut',g[2].slice(5).replace('-','')]]){
 let date=now().slice(0,4)+'-'+d.slice(0,2)+'-'+d.slice(2)
 if(date<now())date=(Number(date.slice(0,4))+1)+date.slice(4)
 list.push({title:n==='Debut'?'Anniversary '+g[0]:'Ulang tahun '+n+' · '+g[0],date,type:'birthday',artist_slug:g[0],local:true})
 }}
 return list.map(e=>{
 if(/^\d\d:\d\d/.test(e.time_kst)){
 let t=new Date(e.date+'T'+e.time_kst.slice(0,5)+':00+09:00')
 if(isFinite(t)){e.utc=t.toISOString();let iso=new Date(+t+zones[zone]*36e5).toISOString();e.date=iso.slice(0,10);e.clock=iso.slice(11,16)+' '+zone}
 }
 return e
 }).sort((a,b)=>(a.date+(a.clock||'')).localeCompare(b.date+(b.clock||'')))
}
const upcoming=e=>(e.end_date||e.date)>=now()&&(!e.utc||Date.parse(e.utc)>Date.now()||e.end_date>=now()),key=x=>x.url||x.title+(x.utc||x.date)
function saveBtn(x){let id=items.push(x)-1,yes=saved.some(v=>key(v)===key(x));return `<button class="icon save ${yes?'on':''}" aria-label="${yes?'Hapus dari simpanan':'Simpan'}" onclick="saveItem(${id},this)">${yes?'♥':'♡'}</button>`}
function saveItem(i,b){let x=items[i],yes=saved.some(v=>key(v)===key(x));saved=yes?saved.filter(v=>key(v)!==key(x)):[x,...saved];persistChoice('saved',saved);b.outerHTML=saveBtn(x);if(page==='mine')route(false);toast(yes?'Dihapus dari koleksi':'Tersimpan di My Bias')}
function calendar(e){
 const format=d=>d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 let range=e.utc?format(new Date(e.utc))+'/'+format(new Date(Date.parse(e.utc)+36e5)):e.date.replaceAll('-','')+'/'+new Date(Date.parse(e.end_date||e.date)+86400000).toISOString().slice(0,10).replaceAll('-','')
 return 'https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',dates:range,text:e.title,details:e.source||'ksyncode',location:e.location||''})
}
const types={tour:'Konser',ticketing:'Tiket',musicshow:'Music show',birthday:'Hari spesial',awards:'Penghargaan',release:'Rilis',comeback:'Comeback',festival:'Festival',other:'Lainnya',premiere:'Premiere'}
function countdown(utc){
 const minutes=Math.ceil((Date.parse(utc)-Date.now())/60000)
 if(!(minutes>0&&minutes<43200))return ''
 return ' · '+(minutes>=1440?Math.floor(minutes/1440)+' hari ': '')+(minutes>=60?Math.floor(minutes%1440/60)+' jam ':'')+(minutes%60)+' menit lagi'
}
setInterval(()=>document.querySelectorAll('time[datetime]').forEach(el=>el.textContent=countdown(el.dateTime)),30000)
function eventRow(e){
 if(e.utc){
 const iso=new Date(Date.parse(e.utc)+zones[zone]*3600000).toISOString()
 e={...e,date:iso.slice(0,10),clock:iso.slice(11,16)+' '+zone}
 }
 let d=new Date(e.date+'T12:00')
 return `<div class="row"><div class="date">${d.getDate()}<span>${d.toLocaleString('id-ID',{month:'short'})}</span></div><div class="grow"><small>${esc(types[e.type]||e.type)} · ${d.getFullYear()} ${e.confirmed===false?'· TENTATIF':''} ${esc(e.clock||(!e.local?'· Jam belum tersedia':''))}<time datetime="${esc(e.utc)}">${countdown(e.utc)}</time></small><b>${esc(e.title)}</b><small>${esc(e.location)} ${e.end_date?'s.d. '+esc(e.end_date):''}</small><div class="tools small">${external(calendar(e),'+ Kalender')}${e.local?'':external(e.source||'https://www.kpopcal.com/','Sumber')}</div></div>${saveBtn(e)}</div>`
}
function story(x){return `<div class="row"><div class="grow"><small>${esc(x.user?x.user+' · '+x.comments+' balasan · ':'')}${new Date(x.date).toLocaleDateString('id-ID',{dateStyle:'medium'})}</small>${external(x.url,x.title,'headline')}</div>${saveBtn(x)}</div>`}
function song(x,i){return `<div class="row">${i==null?'':'<h3>'+String(i+1).padStart(2,'0')+'</h3>'}<img loading="lazy" src="${safe(x.artworkUrl100)}" alt=""><div class="grow">${external(x.url,x.name,'headline')}<small>${esc(x.artistName)} ${esc(x.releaseDate?.slice(0,10))}</small></div>${saveBtn(x)}</div>`}
function news(){return (data.news?.data||[]).filter(x=>groups.some(g=>new RegExp('\\b'+g[0]+'\\b','i').test(x.title))||/k-pop|comeback|mv\b|album|singer|idol|boy group|girl group|billboard|performances|gayo|music|agency|cortis|hybe|the boyz|chart|debut/i.test(x.title))}
function title(t,link,label='Lihat semua'){return `<div class="bar"><h2>${t}</h2>${link?'<a href="#'+link+'">'+label+' ↗</a>':'<button class="under" onclick="help()">Panduan</button>'}</div>`}
function home(){
 main.innerHTML=$('#cover').innerHTML+'<div class="wrap columns"><section>'+title('Agenda terdekat','agenda')+'<div id="soon"></div></section><section>'+title('Kabar K-pop','news')+'<div id="latest"></div></section></div><section class="dark">'+title('Top 5 Korea','charts')+'<div id="hits"></div></section>'
 $('.strip').innerHTML=groups.map((g,i)=>'<a href="#artist/'+i+'">'+g[0]+'</a>').join('')
 let x;$('.hero').ontouchstart=e=>x=e.touches[0].clientX;$('.hero').ontouchend=e=>{let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>60)slide(dx<0?1:-1)}
 index=0
}
function homeData(){
 $('#soon').innerHTML=(data.agenda?events().filter(upcoming).slice(0,4).map(eventRow).join(''):'')+feedStatus('agenda')
 $('#latest').innerHTML=news().slice(0,5).map(story).join('')+feedStatus('news')
 $('#hits').innerHTML=(data.kr?.data||[]).slice(0,5).map(song).join('')+feedStatus('kr')
}
let artists=[...groups],filter='',query='',limit=20,region='kr',artistId=0
function extend(){
 for(let x of data.agenda?.data||[]){
 let g=x.artist_slug
 if(g?.name&&g.kind==='group'&&!artists.some(a=>a[0].toLowerCase()===g.name.toLowerCase()))artists.push([g.name,g.fandom||'',String(g.debut_year||''),'','',g.agency,g.name_ko])
 }
}
function artistLine(g){
 let i=artists.indexOf(g)
 return `<div class="line"><a href="#artist/${encodeURIComponent(g[0])}">${esc(g[0])}</a><small>${esc(g[1])} · ${esc(g[2].slice(0,4))}</small><button class="icon ${likes.includes(g[0])?'on':''}" aria-label="Ikuti atau lepas ${esc(g[0])}" onclick="follow(${i})">${likes.includes(g[0])?'♥':'♡'}</button></div>`
}
function follow(i){
 const n=artists[i][0],yes=likes.includes(n)
 likes=yes?likes.filter(x=>x!==n):[...likes,n];persistChoice('likes',likes);persistChoice('following',artists.filter(a=>likes.includes(a[0])));draw();toast(yes?'Dilepas dari My Bias':'Masuk My Bias')
}
function belong(x,n){return x.artist_slug?.name===n||match(x.title,n)}
function profile(g){
 const [n,f,d,m,y,agency,ko]=g,k='albums&artist='+encodeURIComponent(n)
 const albums=(data[k]?.data||[]).filter(x=>match(x.artistName,n)||ko&&match(x.artistName,ko))
 const list=events().filter(x=>belong(x,n)&&upcoming(x)),stories=news().filter(x=>belong(x,n))
 return artistLine(g)+'<p>'+esc([ko,agency,f&&'Fandom '+f,d&&'Debut '+d].filter(Boolean).join(' · '))+'</p><div class="tools">'+external(y?'https://www.youtube.com/@'+y:'https://www.youtube.com/results?search_query='+encodeURIComponent(n+' kpop official'),'YouTube')+external('https://open.spotify.com/search/'+encodeURIComponent(n),'Spotify')+external('https://music.apple.com/id/search?term='+encodeURIComponent(n),'Apple Music')+'</div>'+
 (m?'<h3>Bias kamu</h3><div class="tools">'+members(g).map(([name,md],i)=>`<button class="${read('bias'+n,'')===name?'chosen':''}" onclick="pick(${i})">${name} · ${md.slice(2)}/${md.slice(0,2)}</button>`).join('')+'</div>':'')+
 '<div class="columns"><section><h3>Jadwal '+esc(n)+'</h3>'+(list.slice(0,12).map(eventRow).join('')||empty('Belum ada agenda mendatang.'))+feedStatus('agenda')+'<br><h3>Kabar</h3>'+(stories.map(story).join('')||empty('Belum ada kabar di feed terbaru.'))+'</section><section><h3>Album & single</h3>'+(albums.slice(0,15).map(x=>song(x)).join('')||(data[k]?empty('Cek katalog lengkap di Apple Music.'):''))+feedStatus(k)+'</section></div>'
}
function pick(i){let g=artists[artistId],n=g[0];persistChoice('bias'+n,members(g)[i][0]);if(!likes.includes(n))follow(artistId);else draw()}
function mine(){
 return '<p>Pilihanmu tersimpan di browser ini.</p>'+(artists.filter(g=>likes.includes(g[0])).map(g=>artistLine(g)+(read('bias'+g[0],'')?'<p>Bias · '+esc(read('bias'+g[0]))+'</p>':'')).join('')||'<a href="#artists" class="pill">Pilih grup favorit ↗</a>')+'<br><div class="columns"><section><h3>Agenda favorit</h3>'+(events().filter(e=>upcoming(e)&&likes.some(n=>belong(e,n))).slice(0,12).map(eventRow).join('')||empty('Jadwal grup yang kamu ikuti akan muncul di sini.'))+'<h3>Kabar favorit</h3>'+news().filter(e=>likes.some(n=>belong(e,n))).map(story).join('')+'</section><section><h3>Koleksi</h3>'+(saved.map(e=>e.name?song(e):e.url?story(e):eventRow(events().find(x=>key(x)===key(e))||e)).join('')||empty('Tekan ikon hati pada berita, lagu, atau agenda untuk menyimpannya.'))+'</section></div>'
}
function fans(){
 return '<div class="columns"><section><h3>Obrolan fans</h3><p>Cari teman nonton konser atau bagikan fan project. Diskusi terbuka di GitHub. Gunakan awalan [Fan] dan hindari membagikan data pribadi.</p>'+external('https://github.com/zvenians/ksyncode-kpop/issues/new?title=%5BFan%5D%20','Tulis topik di GitHub','pill')+'<br>'+((data.fans?.data||[]).map(story).join('')||empty('Belum ada topik yang tampil.'))+feedStatus('fans')+'</section><section><h3>Voting & fan project</h3><p>Cek periode voting di aplikasi penyelenggara. Gunakan pengingat pribadi untuk mencatat dukungan hari ini.</p><div class="tools">'+external('https://www.mnetplus.world/','Mnet Plus')+external('https://www.mubeat.tv/','Mubeat')+external('https://weverse.io/','Weverse')+'</div>'+['Cek pengumuman resmi','Cek voting yang dibuka','Bagikan fan project'].map((n,i)=>'<p><label><input type="checkbox" onchange="persistChoice(\'daily\'+this.value,this.checked?now():null)" value="'+i+'" '+(read('daily'+i,'')===now()?'checked':'')+'> '+n+'</label></p>').join('')+'<small>Daftar pribadi direset setiap hari. Centang di sini tidak mengirim suara.</small><br><h3>Kamus fandom</h3>'+[['Bias','Member favoritmu dalam satu grup.'],['Comeback','Saat artis kembali dengan rilisan dan masa promosi baru.'],['Fanchant','Seruan yang disepakati fans untuk bagian tertentu saat tampil.'],['Cupsleeve','Acara fans di kafe, biasanya untuk merayakan ulang tahun atau debut.']].map(([n,t])=>'<details><summary>'+n+'</summary><p>'+t+'</p></details>').join('')+'</section></div>'
}
const names={agenda:'Jadwal',news:'Kabar K-pop',charts:'Chart',artists:'Direktori artis',mine:'My Bias',fans:'Fan Space',artist:'Profil artis'}
function choose(f){filter=f;limit=20;controls();draw()}
function controls(){
 const opts=page==='agenda'?['Mendatang','Comeback','Konser','Tiket','Indonesia','Music show','Hari spesial','Arsip']:page==='news'?['K-pop','Semua berita']:page==='charts'?['Korea','Indonesia']:[]
 $('#filters').innerHTML=(page==='agenda'?'<select aria-label="Zona waktu" onchange="zone=this.value;persistChoice(\'zone\',zone);draw()">'+Object.keys(zones).map(z=>'<option '+(zone===z?'selected':'')+'>'+z+'</option>').join('')+'</select>':'')+opts.map((s,i)=>`<button class="${(filter||opts[0])===s?'chosen':''}" onclick="choose('${s}')">${s}</button>`).join('')
}
function draw(){
 extend();if(!dialog.open)items=[]
 if(page==='home')return homeData()
 let body=$('#body'),a=[],renderer,k='agenda'
 if(page==='fans')return body.innerHTML=fans()
 if(page==='mine')return body.innerHTML=mine()
 if(page==='artist'){
 let id=artists.findIndex(g=>g[0]===artistId||String(artists.indexOf(g))===String(artistId))
 if(id<0)return body.innerHTML=data.agenda?'<a href="#artists">Buka direktori ↗</a>':'Memuat profil…'
 artistId=id;return body.innerHTML=profile(artists[id])
 }
 if(page==='agenda'){
 a=events().filter(e=>filter==='Arsip'?!upcoming(e):upcoming(e)&&(!filter||filter==='Mendatang'||types[e.type]===filter||filter==='Comeback'&&e.type==='release'||filter==='Indonesia'&&/indonesia|jakarta|tangerang|surabaya|bali|bandung/i.test(e.title+e.location)))
 if(filter==='Arsip')a.reverse()
 renderer=eventRow
 }else if(page==='artists'){a=artists;renderer=artistLine}
 else if(page==='news'){k='news';a=filter==='Semua berita'?data.news?.data||[]:news();renderer=story}
 else{k=filter==='Indonesia'?'id':'kr';a=data[k]?.data||[];renderer=x=>song(x,data[k].data.indexOf(x))}
 a=a.filter(x=>match(Array.isArray(x)?x.join(' '):[x.title,x.name,x.location,x.artistName,x.date,x.artist_slug?.name].join(' '),query))
 body.innerHTML=feedStatus(k)+(page==='charts'?'<p>Apple Music · Semua genre berdasarkan negara.</p>':'')+(a.slice(0,limit).map(renderer).join('')||(data[k]?empty('Belum ada hasil. Coba ganti kata kunci atau filter.'):''))
 + (a.length>limit?'<button class="pill" onclick="limit+=20;draw()">Lihat lagi ↓</button>':'')+(page==='agenda'?'<p class="small">Jadwal diadaptasi dari '+external('https://www.kpopcal.com/data','K-Pop Calendar')+' · '+external('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+'. Cek sumber sebelum membeli tiket.</p>':'')
}
function refresh(){
 const current=location.hash
 const keys={home:['agenda','news','kr'],news:['news'],charts:['kr','id'],fans:['fans'],mine:['agenda','news'],artist:['agenda','news']}[page]||['agenda']
 if(page==='artist'&&artists[artistId])keys.push('albums&artist='+encodeURIComponent(artists[artistId][0]))
 for(let k of keys)load(k).then(()=>{if(location.hash===current){draw();if(page==='artist'&&artists[artistId]){let album='albums&artist='+encodeURIComponent(artists[artistId][0]);if(!data[album]&&!pending[album])load(album).then(()=>{if(location.hash===current)draw()})}}})
}
function route(top=true){
 dialog.close();$('nav').classList.remove('open')
 const [p,id]=location.hash.slice(1).split('/')
 page=Object.hasOwn(names,p)?p:'home';try{artistId=decodeURIComponent(id||'0')}catch{artistId=0}
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(page==='artist'?'artists':page)))
 document.title=(names[page]||'K-Pop Fan Zone')+' · ksyncode'
 query=filter='';limit=20
 if(page==='home')home()
 else{
 const has=['agenda','artists','charts','news'].includes(page)
 main.innerHTML='<div class="wrap reveal">'+title(names[page],page==='artist'?'artists':'','Semua artis')+(has?'<div class="tools"><input type="search" aria-label="Cari di halaman" placeholder="Cari di sini…" oninput="query=this.value;limit=20;draw()"></div><div id="filters" class="tools"></div>':'')+'<div id="body"></div></div>'
 if(has)controls()
 }
 draw();if(top){scrollTo(0,0);refresh()}
}
function searchAll(){
 modal('<h3>Cari di ksyncode</h3><input type="search" placeholder="Artis, member, kota, berita, lagu…" aria-label="Cari" oninput="results(this.value)"><div id="results"></div>')
 $('article input').focus();results('')
 Promise.all(['agenda','news','kr'].map(k=>data[k]||load(k))).then(()=>{extend();if($('#results'))results($('article input').value)})
}
function results(q){
 let out=artists.filter(g=>match(g.join(' '),q)).slice(0,6).map(g=>'<a class="row" href="#artist/'+encodeURIComponent(g[0])+'">'+esc(g[0])+' ↗</a>').join('')
 if(q.trim())out+=events().filter(e=>upcoming(e)&&match(e.title+' '+e.location,q)).slice(0,5).map(eventRow).join('')+news().filter(x=>match(x.title,q)).slice(0,4).map(story).join('')+(data.kr?.data||[]).filter(x=>match(x.name+x.artistName,q)).slice(0,4).map(x=>song(x)).join('')
 $('#results').innerHTML=out||empty('Belum ada yang cocok.')
}
function help(){modal('<h3>Panduan fans</h3><p>Jadwal dari '+external('https://www.kpopcal.com/data','K-Pop Calendar')+' diadaptasi berdasarkan '+external('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+'. Jam mengikuti zona pilihan. Tanpa jam resmi, tanggal mengikuti Korea. Acara dengan jam memakai durasi pengingat satu jam. Perubahan setelah disalin ke kalender perlu dicek lagi.</p><p>Feed diperiksa setiap 30 menit saat halaman terbuka. Berita tersaring dari Soompi atau Google News. Chart regional dari Apple Music. Album dari Deezer atau iTunes. Isi mengikuti ketersediaan sumber.</p><p>Ikuti grup dengan ikon hati. Tanggal ulang tahun dan pilihan member tersedia untuk 12 grup kurasi. Koleksi tersimpan di browser ini. Diskusi publik di GitHub perlu akun untuk menulis.</p><a class="pill" href="#fans">Buka Fan Space ↗</a>')}
for(const g of read('following'))if(!artists.some(x=>x[0]===g[0]))artists.push(g)
window.onhashchange=()=>route()
document.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]')){dialog.close();$('nav').classList.remove('open')}})
setInterval(()=>{if(!document.hidden)refresh()},1800000)
route()
