"""Check automatic playback, browser refusal, group changes and a saved opt-out."""
import sys
import time
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4178/'
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page.set_default_timeout(15000)
    errors=[]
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
    page.locator('#audioNote').filter(has_text='Tekan putar').wait_for(state='attached')
    assert page.evaluate("window.attempts===1 && player.paused")
    page.locator('#tab-sayings').tap()
    page.locator('#soundToggle[data-playing=true]').wait_for()
    wait_for_playback('player.readyState>=2 && player.currentTime>0')
    assert not page.locator('input[accept^="audio"]').count()
    page.locator('#musicSettings').tap()
    assert page.locator('#autoplay').is_checked()
    assert page.locator('audio').evaluate('a=>a.loop && a.duration>59 && a.duration<61')
    page.locator('audio').evaluate('a=>{window.previousAudio=a; a.volume=0.27}')
    page.locator('#tab-identity').tap()
    page.locator('select[name=band]').select_option('BLACKPINK')
    wait_for_playback("player && player!==window.previousAudio && player.currentTime>18 && !player.paused")
    assert page.evaluate("previousAudio.paused && !previousAudio.isConnected && player.volume===0.27")
    assert page.locator('audio').count()==1
    page.locator('#soundToggle').tap()
    page.locator('#soundToggle[data-playing=false]').wait_for()
    page.locator('select[name=band]').select_option('TWICE')
    wait_for_playback("player && player.currentTime>36")
    assert page.evaluate('player.paused')
    page.locator('#soundToggle').tap()
    page.locator('#soundToggle[data-playing=true]').wait_for()
    print('OK automatic score, blocked first play, trusted tap, independent starts, pause and volume')
    page.locator('#autoplay').uncheck()
    assert page.evaluate("player.paused && localStorage.getItem('autoMusic')==='false'")
    page.goto(url+'#artist/BTS',wait_until='domcontentloaded')
    page.locator('#soundToggle:enabled').wait_for()
    page.locator('#musicSettings').tap()
    assert not page.locator('#autoplay').is_checked()
    assert page.evaluate("player.paused && playingFor==='BTS'")
    page.locator('#autoplay').check()
    page.locator('#soundToggle[data-playing=true]').wait_for()
    page.evaluate("window.previousAudio=player")
    page.goto(url+'#artist/BLACKPINK',wait_until='domcontentloaded')
    wait_for_playback("playingFor==='BLACKPINK' && player && !player.paused && player.currentTime>18")
    assert page.evaluate("previousAudio.paused && !previousAudio.isConnected")
    page.evaluate('window.previousAudio=player')
    page.goto(url+'#artists',wait_until='domcontentloaded')
    page.locator('.artistline').first.wait_for()
    assert page.evaluate('!player && previousAudio.paused')
    assert not errors,errors
    print('OK opt-out retained, profile autoplay, no overlap, playback stops away from cards and profiles')
    browser.close()
