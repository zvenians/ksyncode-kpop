"""Scroll ownership, keyboard navigation, motion preferences and touch layout."""
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4178/'
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={'width':950, 'height':430})
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.goto(url+'#artists',wait_until='domcontentloaded')
    page.locator('.artistline').first.wait_for()
    page.locator('html.lenis').wait_for()
    page.wait_for_timeout(450)
    page.mouse.move(450,300)
    page.mouse.wheel(0,620)
    page.wait_for_timeout(85)
    halfway = page.evaluate('scrollY')
    page.wait_for_timeout(1000)
    end = page.evaluate('scrollY')
    assert 0 < halfway < end and abs(end-620)<2, (halfway,end)
    page.mouse.wheel(0,620)
    page.wait_for_timeout(45)
    page.evaluate("location.hash='binder'")
    page.locator('#album').wait_for(state='attached')
    page.wait_for_timeout(450)
    assert page.evaluate('scrollY') == 0
    page.locator('[data-do=editCard]').first.focus()
    page.keyboard.press('Enter')
    page.locator('html.lenis-stopped dialog[open]').wait_for()
    page.wait_for_timeout(270)
    pos = page.evaluate('scrollY')
    page.mouse.move(450,280)
    page.mouse.wheel(0,320)
    page.wait_for_timeout(350)
    assert page.locator('dialog').evaluate('el=>el.scrollTop')>0
    assert page.evaluate('scrollY') == pos
    page.keyboard.press('Escape')
    page.locator('html.lenis:not(.lenis-stopped)').wait_for()
    page.emulate_media(reduced_motion='reduce')
    page.locator('html:not(.lenis)').wait_for()
    page.keyboard.press('Tab')
    assert page.evaluate("document.activeElement.matches(':focus-visible')")
    page.emulate_media(reduced_motion='no-preference')
    page.locator('html.lenis').wait_for()
    assert not errors, errors
    browser.close()
    print('OK wheel, route reset, dialog scrolling, keyboard and motion preference changes')

    for engine in [pw.webkit, pw.chromium]:
        browser = engine.launch()
        phone = browser.new_page(is_mobile=True, has_touch=True, viewport={'width':375, 'height':667})
        phone.on('pageerror',lambda exc:errors.append(str(exc)))
        for path,selector in [('home','#front .row'),('card','#passEditor'),('trip','#budget'),('binder','#album')]:
            phone.set_viewport_size({'width':375,'height':667})
            phone.goto(url+'#'+path,wait_until='domcontentloaded')
            phone.locator(selector).first.wait_for(state='attached')
            assert not phone.locator('html.lenis').count()
            if path=='binder':
                phone.locator('[data-do=editCard]').first.tap()
                phone.locator('dialog[open]').wait_for()
            if path=='card':
                phone.locator('#tab-sayings').tap()
                phone.locator('[data-line="2"]').tap()
                proof=phone.locator('#proof').bounding_box()
                assert 0<=proof['y'] and proof['y']+proof['height']<=phone.locator('[data-line="2"]').bounding_box()['y']
            for width,height in [(320,568),(375,667),(430,932),(844,390),(1024,768)]:
                phone.set_viewport_size({'width':width,'height':height})
                assert phone.evaluate("""() => [document.documentElement,...document.querySelectorAll(
                    'dialog[open],.picked,.filePrompt,#quoteChoices button'
                )].every(e=>e.scrollWidth<=e.clientWidth+2)"""), (engine.name,path,width)
            if path=='binder':
                phone.locator('dialog [data-do=close]').tap()
        assert not errors,errors
        browser.close()
        print('OK native touch and 20 mobile layouts in',engine.name)
