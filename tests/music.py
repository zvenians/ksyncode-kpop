"""Check automatic playback, browser refusal, group changes and a saved opt-out."""
import sys
import tempfile
import wave
from pathlib import Path
import time
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4178/'
with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
    library = Path(temp) / 'Collection'
    for name in ['BTS/01 Other.wav','BTS/02. SWIM.wav','BLACKPINK - JUMP.wav', '트와이스/Song.wav', 'LIVE - Song.wav','IVE - cover.wav']:
        file = library / name
        file.parent.mkdir(exist_ok=True, parents=True)
        with wave.open(str(file), 'wb') as output:
            output.setparams((1, 2, 8000, 0, 'NONE', 'NONE'))
            output.writeframes(bytes(4 * 8000 * 2))  # Four seconds of silence
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page.set_default_timeout(15000)
    errors=[]
    leaks=[]
    page.on('request',lambda r:leaks.append(r.url) if (r.method=='POST' or (r.resource_type=='media' and not r.url.startswith('blob:'))) else None)
    page.on('pageerror',lambda exc:errors.append(str(exc)))

    def wait_for_playback(check):
        until=time.monotonic()+15
        while time.monotonic()<until:
            if page.evaluate(check):
                return
            page.wait_for_timeout(100)
        raise AssertionError((check,page.evaluate("[playingFor, player?.paused, player?.currentTime, player?.error?.message]")))

    # One refusal emulates entering via a shared link without prior interaction.
    page.add_init_script("""(() => {
        const play = HTMLMediaElement.prototype.play
        window.attempts=0
        HTMLMediaElement.prototype.play=function(){
            if(++window.attempts===1) return Promise.reject(new DOMException('gesture required','NotAllowedError'))
            return play.call(this)
        }
    })()""")
    page.goto(url+'#card/BTS',wait_until='domcontentloaded')
    page.locator('#soundToggle:enabled').wait_for()
    page.locator('#soundToggle').tap()
    page.locator('#popularSong').filter(has_text='BTS').wait_for()
    assert not page.locator('audio').count()
    page.locator('#musicFolder').set_input_files(str(library))
    page.locator('#collectionStatus').filter(has_text='3').wait_for()
    wait_for_playback("player && player.title==='SWIM' && player.src.startsWith('blob:')")
    # Only ID3v2.3 text frames, no recording. A tag must override a misleading file name.
    def frame(key,value):
        payload = b'\0'+value.encode('ascii')
        return key+len(payload).to_bytes(4,'big')+b'\0\0'+payload
    def identify(artist):
        frames=frame(b'TPE1',artist)+frame(b'TIT2','Butter')
        header=b'ID3\x03\x00\x00\x00\x00\x00'+bytes([len(frames)])
        return page.evaluate("""async bytes=>{
          const file=new File([Uint8Array.from(bytes)], 'BLACKPINK - Song.mp3', {type:'audio/mpeg'})
          const t=await trackMatcher(await getCharts())(file)
          return t ? [t.artist,t.title,Number.isFinite(t.rank)] : null
        }""", list(header+frames))
    assert identify('BTS')==['BTS','Butter',True]
    assert identify('Other artist') is None
    page.locator('#audioNote').filter(has_text='Tekan putar').wait_for(state='attached')
    assert page.evaluate("window.attempts===1 && player.paused")
    page.locator('#tab-sayings').tap()
    page.locator('#soundToggle[data-playing=true]').wait_for()
    wait_for_playback('player.readyState>=2 && player.currentTime>0')
    assert page.locator('#autoplay').is_checked()
    assert page.locator('audio').evaluate('a=>a.loop && a.duration===4')
    page.locator('audio').evaluate('a=>{window.previousAudio=a; a.volume=0.27}')
    page.locator('#tab-identity').tap()
    page.locator('select[name=band]').select_option('BLACKPINK')
    wait_for_playback("player && player!==window.previousAudio && player.title==='JUMP' && player.currentTime>0 && !player.paused")
    assert page.evaluate("previousAudio.paused && !previousAudio.isConnected && player.volume===0.27")
    assert page.locator('audio').count()==1
    page.locator('#soundToggle').tap()
    page.locator('#soundToggle[data-playing=false]').wait_for()
    page.locator('select[name=band]').select_option('TWICE')
    wait_for_playback("player && player.title==='Song' && player.readyState>=1")
    assert page.evaluate('player.paused')
    page.locator('#soundToggle').tap()
    page.locator('#soundToggle[data-playing=true]').wait_for()
    print('OK one folder, ranked tracks, blocked first play, trusted tap, independent starts, pause and volume')
    page.locator('#autoplay').uncheck()
    assert page.evaluate("player.paused && localStorage.getItem('autoMusic')==='false'")
    page.goto(url+'#artist/BTS',wait_until='domcontentloaded')
    page.locator('#soundToggle:enabled').wait_for()
    page.reload(wait_until='domcontentloaded')
    page.locator('#musicSettings').tap()
    wait_for_playback("player && player.title==='SWIM'")
    assert not page.locator('#autoplay').is_checked()
    assert page.evaluate("player.paused && playingFor==='BTS'")
    page.evaluate('window.attempts=1')
    page.locator('#autoplay').check()
    page.locator('#soundToggle[data-playing=true]').wait_for()
    page.evaluate("window.previousAudio=player")
    page.goto(url+'#artist/BLACKPINK',wait_until='domcontentloaded')
    wait_for_playback("playingFor==='BLACKPINK' && player && !player.paused && player.title==='JUMP'")
    assert page.evaluate("previousAudio.paused && !previousAudio.isConnected")
    page.evaluate('window.previousAudio=player')
    page.goto(url+'#artists',wait_until='domcontentloaded')
    page.locator('.artistline').first.wait_for()
    assert page.evaluate('!player && previousAudio.paused')
    page.goto(url+'#artist/IVE',wait_until='domcontentloaded')
    page.locator('#musicSettings').tap()
    page.locator('#forgetMusic').tap()
    page.locator('#collectionStatus').filter(has_text='dihapus').wait_for()
    assert page.evaluate("!player && !read('musicGroups',[]).length")
    assert page.evaluate("mediaDB('autoTrack/BTS').then(x=>!x)")
    page.locator('#musicFolder').set_input_files(str(library / 'BTS'))
    page.locator('#collectionStatus').filter(has_text='1').wait_for()
    assert page.evaluate("!player")
    for code in ['en','ko','id']:
        page.locator('#language').select_option(code)
        for w in [320,390]:
            page.set_viewport_size({'width':w,'height':660})
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.goto(url+'#artist/BTS',wait_until='domcontentloaded')
    page.locator('#musicSettings').tap()
    page.locator('#removeTrack').tap()
    wait_for_playback("!player && !read('musicGroups',[]).length")
    assert not leaks,leaks
    assert not errors,errors
    print('OK opt-out retained, profile autoplay, no overlap, playback stops away from cards and profiles')
    browser.close()
