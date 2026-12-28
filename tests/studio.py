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
    assert page.locator('[name=quote]').input_value()=='We purple you.'
    page.locator('[data-line="1"]').click()
    assert page.locator('[name=quote]').input_value()=='Bang! Tan!'
    assert page.locator('[name=band] option').count()>=46
    page.locator('[name=display]').fill('서울에서 만나요')
    page.locator('[name=portrait]').set_input_files(str(Path(__file__).parents[1]/'public/cover.webp'))
    page.locator('#passEditor summary').click()
    page.locator('input[name=zoom]').fill('155')
    page.locator('input[name=panX]').fill('10')
    for lang,name in [('en','Download PDF'),('ko','PDF 다운로드'),('id','Unduh PDF')]:
        page.locator('#language').select_option(lang)
        assert page.locator('[data-format=pdf]').inner_text()==name
        assert page.locator('[name=display]').input_value()=='서울에서 만나요'
    page.locator('[name=band]').select_option('TWICE')
    assert page.locator('[name=quote]').input_value()=='One in a million!'
    page.locator('#exports button:enabled').first.wait_for()
    for fmt in ['png','pdf']:
        with page.expect_download() as download:
            page.locator('[data-format='+fmt+']').click()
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
    print('OK local photo, crop controls, group and language switch, 2022x1275 PNG, 85.60x53.98 mm PDF and print styles')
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
