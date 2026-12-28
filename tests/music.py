"""Exercise an empty production catalogue and a test-only, same-origin collection of silence."""
import io
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import wave
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4178/'
root = Path(__file__).resolve().parents[1]
groups = {g['name']:str(g['deezer']) for g in json.loads((root/'public/groups.json').read_text(encoding='utf8'))}
with io.BytesIO() as data:
    with wave.open(data,'wb') as output:
        output.setparams((1,2,8000,0,'NONE','NONE'))
        output.writeframes(bytes(4*8000*2))
    silence=data.getvalue()
with tempfile.TemporaryDirectory() as temp:
    for group,titles in [('BTS',['Butter','SWIM','Unlisted']),('BLACKPINK',['JUMP']),('TWICE',['TAKEDOWN (JEONGYEON, JIHYO, CHAEYOUNG)'])]:
        folder=Path(temp)/groups[group]
        folder.mkdir()
        for title in titles:
            (folder/(title+'.wav')).write_bytes(silence)
    script="console.log(JSON.stringify(require('./scripts/soundtracks.cjs')(process.argv[1])))"
    catalog=json.loads(subprocess.check_output(['node','-e',script,temp],cwd=root))
    assert [v['title'] for v in catalog['BTS']]==['SWIM','Butter']
    assert set(catalog)=={'BTS','BLACKPINK','TWICE'}

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page.set_default_timeout(18000)
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    outside=[]
    page.on('request',lambda r:outside.append(r.url) if r.resource_type=='media' and not r.url.startswith(url+'soundtracks/') else None)

    def wait_for_playback(check):
        until=time.monotonic()+15
        while time.monotonic()<until:
            if page.evaluate(check):
                return
            page.wait_for_timeout(100)
        raise AssertionError((check,page.evaluate("[playingFor, player?.paused, player?.currentTime, player?.error?.message]")))

    page.goto(url+'#artist/BTS',wait_until='domcontentloaded')
    page.locator('#musicSettings').tap()
    page.locator('#popularSong').filter(has_text='SWIM').wait_for()
    assert not page.locator('audio,#musicFolder,#connectMusic,input[accept^="audio"]').count()
    assert page.evaluate('!player')
    for code in ['en','ko','id']:
        page.locator('#language').select_option(code)
        for w in [320,390]:
            page.set_viewport_size({'width':w,'height':660})
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    print('OK published site without recordings, catalogue link, no file chooser, no external audio')

    # Serve test bytes in the browser only. No test recording is installed on the site.
    page.route('**/soundtracks.json',lambda r:r.fulfill(json=catalog))
    page.route('**/soundtracks/**',lambda r:r.fulfill(body=silence,content_type='audio/wav'))
    page.add_init_script("""(() => {
        const play=HTMLMediaElement.prototype.play
        window.attempts=0
        HTMLMediaElement.prototype.play=function(){
            if (++window.attempts===1) return Promise.reject(new DOMException('gesture required','NotAllowedError'))
            return play.call(this)
        }
    })()""")
    page.goto(url+'?test#card/BTS',wait_until='domcontentloaded')
    page.locator('#audioNote').filter(has_text='Tekan putar').wait_for(state='attached')
    assert page.evaluate("window.attempts===1 && player.paused && player.title==='SWIM'")
    page.locator('#tab-sayings').tap()
    wait_for_playback('player.readyState>=2 && player.currentTime>0 && !player.paused')
    page.locator('#musicSettings').tap()
    assert page.locator('#autoplay').is_checked()
    page.locator('audio').evaluate('a=>{window.previousAudio=a; a.volume=0.27}')
    page.locator('#tab-identity').tap()
    page.locator('select[name=band]').select_option('BLACKPINK')
    wait_for_playback("player && player.title==='JUMP' && player.currentTime>0 && !player.paused")
    assert page.evaluate("previousAudio.paused && !previousAudio.isConnected && player.volume===0.27")
    assert page.locator('audio').count()==1
    page.locator('#soundToggle').tap()
    page.locator('select[name=band]').select_option('TWICE')
    wait_for_playback("player && player.title.startsWith('TAKEDOWN') && player.readyState>=1")
    assert page.evaluate('player.paused')
    page.locator('#soundToggle').tap()
    page.locator('#soundToggle[data-playing=true]').wait_for()
    page.locator('#autoplay').uncheck()
    assert page.evaluate("player.paused && localStorage.getItem('autoMusic')==='false'")
    print('OK ranked test audio, gesture after browser refusal, group change, no overlap, volume')
    page.goto(url+'#artist/BTS',wait_until='domcontentloaded')
    page.locator('#musicSettings').tap()
    wait_for_playback("player && player.title==='SWIM'")
    assert not page.locator('#autoplay').is_checked()
    assert page.evaluate("player.paused && playingFor==='BTS' && !attempts")
    page.evaluate('window.attempts=1')
    page.locator('#autoplay').check()
    page.locator('#soundToggle[data-playing=true]').wait_for()
    page.evaluate('window.previousAudio=player')
    page.goto(url+'#artist/BLACKPINK',wait_until='domcontentloaded')
    wait_for_playback("playingFor==='BLACKPINK' && player && !player.paused && player.title==='JUMP' && player.currentTime>0")
    assert page.evaluate('previousAudio.paused && !previousAudio.isConnected')
    page.route('**/SWIM.wav',lambda r:r.fulfill(status=404))
    page.goto(url+'#artist/BTS',wait_until='domcontentloaded')
    wait_for_playback("playingFor==='BTS' && player && player.title==='Butter' && !player.paused && player.currentTime>0")
    page.goto(url+'#artist/IVE',wait_until='domcontentloaded')
    page.locator('#musicSettings').tap()
    assert page.evaluate("!player && playingFor==='IVE'")
    page.goto(url+'#artists',wait_until='domcontentloaded')
    page.locator('.artistline').first.wait_for()
    assert page.evaluate('!player && !playingFor')
    assert not outside+errors,(outside,errors)
    print('OK saved opt-out, automatic profile playback with test data and clean stop')
    browser.close()
