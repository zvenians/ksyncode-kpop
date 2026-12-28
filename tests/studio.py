"""Exercise the editor without sending a portrait to any server."""
import sys
import struct
from pathlib import Path
import pymupdf
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4178/'
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={'width':390,'height':844})
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.on('request',lambda req:errors.append(req.method) if req.method not in ('GET','HEAD') else None)
    page.goto(url+'#card/BTS',wait_until='domcontentloaded')
    page.locator('#exports button:enabled').first.wait_for()
    assert page.locator('[name=quote]').input_value()=='I purple you.'
    page.locator('#tab-sayings').click()
    page.locator('[data-line="1"]').click()
    assert page.locator('[name=quote]').input_value()=='Bang! Tan!'
    assert page.locator('[name=band] option').count()>=46
    page.locator('#tab-identity').click()
    page.locator('[name=display]').fill('서울에서 만나요')
    page.locator('[name=portrait]').set_input_files(dict(name='bad.png',mimeType='image/png',buffer=b'invalid'))
    page.locator('#artState').get_by_text('Pilih JPG, PNG',exact=False).wait_for()
    assert page.locator('#portrait').input_value()==''
    assert page.locator('#portrait + .filePrompt').inner_text()=='Pilih foto'
    page.locator('[name=portrait]').set_input_files(str(Path(__file__).parents[1]/'public/cover.webp'))
    page.locator('#faceZone.movable').wait_for()
    page.evaluate("document.fonts.ready")
    assert page.evaluate("""document.fonts.check('600 194px "Card Serif"')""")
    def base_color():
        page.wait_for_timeout(120)
        return page.locator('#proof').evaluate("c=>c.getContext('2d').getImageData(1600,920,1,1).data[0]")
    assert base_color()<60
    def photo_pixels():
        page.wait_for_timeout(150)
        return page.locator('#proof').evaluate("""c=>Array.from(
          c.getContext('2d').getImageData(244,141,80,80).data)""")
    original=photo_pixels()
    page.locator('[value=silver]').check()
    silver=photo_pixels()
    assert original!=silver
    assert max(abs(silver[i]-silver[i+2]) for i in range(0,len(silver),4))<32
    page.locator('[value=pearl]').check()
    assert base_color()>200
    for edition in ['cinema','film','vinyl','encore']:
        page.locator('[value='+edition+']').check()
        page.wait_for_timeout(130)
        if edition in ('cinema','encore'):
            assert base_color()>200
        assert page.locator('[name=display]').input_value()=='서울에서 만나요'
        assert page.locator('#faceZone.movable').count()==1
        assert page.locator('#faceZone').evaluate('e=>e.style.transform')==('rotate(-5deg)' if edition=='encore' else 'rotate(0deg)')
        if edition=='vinyl':
            assert page.evaluate("""() => {
                const box=editions.vinyl[0], image={width:1200,height:800}
                const p=photoPlacement(box,image,0,100,fitZoom(box,image))
                return Math.abs(p.x+p.w/2-box.x-box.w/2)<.01 &&
                    Math.abs(p.y+p.h/2-box.y-box.h/2)<.01 &&
                    Math.hypot(p.w,p.h)<=box.w+.01
            }""")
    assert page.evaluate("""document.fonts.check('112px "Fan Ink"') && document.fonts.check('232px Tour')""")
    page.locator('#tab-artwork').click()
    page.locator('input[name=zoom]').fill('155')
    page.locator('input[name=panX]').fill('10')
    page.locator('[name=fitPhoto]').check()
    page.locator('#tab-stageTools').click()
    page.locator('[name=fitGroup]').check()
    assert page.locator('[name=zoom]').is_disabled()
    assert page.locator('[name=wallZoom]').is_disabled()
    page.locator('[name=fitGroup]').uncheck()
    page.locator('#tab-portraitTools').click()
    page.locator('[name=fitPhoto]').uncheck()
    page.locator('[name=panY]').fill('64')
    page.locator('#tab-stageTools').click()
    page.locator('[name=wallpaper]').set_input_files(str(Path(__file__).parents[1]/'public/binder.webp'))
    page.locator('#photoCredit').get_by_text('Latar pribadi').wait_for()
    page.locator('[name=tint][value="#99f3e0"]').check()
    assert page.locator('#tintLabel').inner_text()=='Mint'
    for slider in ['wallZoom','wallX','horizon']:
        page.locator('[name='+slider+']').fill('124' if slider=='wallZoom' else '64')
    page.locator('#tab-sayings').click()
    page.locator('[name=quote]').fill('A personal message that wraps over two lines and stays on the card.')
    assert page.locator('#quoteChoices [aria-pressed=true]').count()==0
    for lang,name in [('en','Download PDF'),('ko','PDF 다운로드'),('id','Unduh PDF')]:
        page.locator('#language').select_option(lang)
        assert page.locator('[data-format=pdf]').inner_text()==name
        assert page.locator('[name=display]').input_value()=='서울에서 만나요'
    page.locator('#tab-identity').click()
    page.locator('[name=band]').select_option('TWICE')
    assert page.locator('[value=pearl]').is_checked()
    assert page.locator('[name=quote]').input_value()=='One in a million!'
    assert page.locator('#wallpaper + .filePrompt').text_content().strip()=='Pilih foto'
    page.locator('#exports button:enabled').first.wait_for()
    page.evaluate("window.print=()=>document.body.dataset.printRequested='yes'")
    page.locator('[data-format=print]').click()
    assert page.locator('body').get_attribute('data-print-requested')=='yes'
    for edition in ['encore','cinema','vinyl','film']:
        page.locator('[value='+edition+']').check()
        for fmt in ['png','pdf']:
            with page.expect_download() as download:
                page.locator('[data-format=pdf] svg' if fmt=='pdf' else '[data-format=png]').click()
            path=download.value.path()
            assert path.stat().st_size>10000
            if fmt=='png':
                assert struct.unpack('>II',path.read_bytes()[16:24])==(2022,1275)
            else:
                doc=pymupdf.open(stream=path.read_bytes(),filetype='pdf')
                assert len(doc)==1 and not doc.is_repaired
                assert abs(doc[0].rect.width*25.4/72-85.6)<.01
                assert abs(doc[0].rect.height*25.4/72-53.98)<.01
                assert doc[0].get_images()[0][2:4]==(2022,1275)
    page.emulate_media(media='print')
    box=page.locator('#proof').bounding_box()
    assert abs(box['width']*25.4/96-85.6)<.01 and abs(box['height']*25.4/96-53.98)<.01
    assert not page.locator('header').is_visible()
    page.emulate_media(media='screen')
    assert not errors,errors
    print('OK all four designs, local photo, crop controls, group and language switch, 2022x1275 PNG, 85.60x53.98 mm PDF and print styles')
    # Exercise all choices in one session without refetching the artist photos.
    page.route('https://cdn-images.dzcdn.net/**',lambda route:route.fulfill(path=str(Path(__file__).parents[1]/'public/stage.webp'),content_type='image/webp',headers={'Access-Control-Allow-Origin':'*'}))
    result=page.evaluate("""() => {
      let n=0
      const select=document.querySelector('select[name=band]')
      for(const option of select.options) {
        select.value=option.value
        select.dispatchEvent(new Event('change',{bubbles:true}))
        const buttons=[...document.querySelectorAll('#quoteChoices button')]
        if(buttons.length!==3||new Set(buttons.map(b=>b.textContent)).size!==3)throw Error(option.value)
        for (const b of buttons){
          b.click()
          if(b.textContent.trim()!==document.querySelector('[name=quote]').value ||
             document.querySelectorAll('#quoteChoices [aria-pressed=true]').length!==1 ||
             !document.querySelector('#quoteType a[href^="https://"]'))throw Error(option.value)
          n++
        }
      }
      return n
    }""")
    assert result==138,result
    assert page.evaluate('cardQuotes.BLACKPINK[0][0]')=='BLACKPINK in your area!'
    assert page.evaluate('Object.values(cardQuotes).flat().every(([line,url,type])=>line.length<=72 && !!type)')
    print('OK 138 card choices, attribution links and selection state')
    page.goto(url+'#trip',wait_until='domcontentloaded')
    page.locator('#budget').wait_for()
    selected=page.locator('[name=showPicker]').select_option(index=1)[0]
    page.locator('[name=showPicker] option:first-child[value="'+selected+'"]').wait_for(state='attached')
    assert page.locator('#budget [name=show]').input_value()==page.evaluate('currentEvent.date')
    assert page.locator('#budget [name=venue]').input_value()==page.evaluate("currentEvent.location||''")
    assert not page.locator('#budget [name=show]').is_visible()
    print('OK dates and venue from concert selection')
    page.locator('[name=fund]').fill('172000')
    def revised_schedule(route):
        response=route.fetch()
        feed=response.json()
        item=next(item for item in feed['data'] if item['id']==selected)
        item.update(date='2031-12-01',end_date=None,time_kst='',location='Tokyo Dome, Tokyo, Japan')
        route.fulfill(response=response,json=feed)
    page.route('**/api/feed?kind=agenda',revised_schedule)
    page.locator('[data-do="checkTrip"]').click()
    page.locator('input[name=show][value="2031-12-01"]').wait_for(state='attached')
    assert page.locator('[name=fund]').input_value()=='172000'
    assert page.locator('[name=to]').input_value()=='NRT'
    assert page.locator('[name=depart]').input_value()=='2031-12-01'
    assert not errors,errors
    print('OK simulated schedule change, airport mapping and draft retained')
    browser.close()
