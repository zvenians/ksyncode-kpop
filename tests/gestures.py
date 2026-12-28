"""Exercise actual touch contacts, preview placement and persistence in the card studio."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4178/'
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(is_mobile=True, has_touch=True, device_scale_factor=2,
                            viewport={'width':390, 'height':844})
    page.set_default_timeout(15000)
    errors = []
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url+'#card/BLACKPINK',wait_until='domcontentloaded')
    page.locator('#exports button:enabled').first.wait_for()
    page.locator('#tab-identity').focus()
    page.keyboard.press('ArrowRight')
    assert page.locator('#artwork').is_visible()
    assert page.locator('[name=zoom]').is_disabled()
    page.keyboard.press('ArrowRight')
    assert page.locator('#sayings').is_visible()
    page.locator('[data-format=pdf]').tap()
    assert page.locator('#identity').is_visible()
    assert page.locator('[name=display]').evaluate('e=>e===document.activeElement')
    with page.expect_file_chooser() as picker:
        page.locator('#pickPortrait').tap()
    picker.value.set_files(str(Path(__file__).parents[1]/'public/cover.webp'))
    page.locator('#faceZone.movable').wait_for()
    page.locator('[name=display]').fill('Jasmine Park')
    page.locator('#tab-artwork').tap()
    page.locator('[name=zoom]').evaluate("el=>el.scrollIntoView({block:'center'})")
    page.wait_for_timeout(200)
    cdp = page.context.new_cdp_session(page)

    def touch(phase,*contacts):
        cdp.send('Input.dispatchTouchEvent',{'type':'touch'+phase, 'touchPoints':[
            {'x':x,'y':y,'id':i+1} for i,(x,y) in enumerate(contacts)]})
        page.wait_for_timeout(45)

    def center(selector):
        rect=page.locator(selector).bounding_box()
        return rect['x']+rect['width']/2, rect['y']+rect['height']/2

    def value(name):
        return float(page.locator('[name='+name+']').input_value())

    def pinch(selector,initial,final):
        x,y=center(selector)
        touch('Start',(x,y-initial),(x,y+initial))
        for i in range(1,6):
            radius=initial+(final-initial)*i/5
            touch('Move',(x,y-radius),(x,y+radius))
        touch('End')

    def drag(selector):
        x,y=center(selector)
        touch('Start',(x,y))
        touch('Move',(x+10,y+6))
        touch('Move',(x+18,y+15))
        touch('End')

    initial=page.evaluate('scrollY')
    for zone,scale,horizontal,vertical,other in [
        ('#faceZone','zoom','panX','panY','wallZoom'),
        ('#stageZone','wallZoom','wallX','horizon','zoom')
    ]:
        unchanged=value(other)
        pinch(zone,18,36)
        assert 194<=value(scale)<=206,(zone,value(scale))
        drag(zone)
        assert value(horizontal)<50 and value(vertical)<50,(zone,value(horizontal),value(vertical))
        pinch(zone,36,24)
        assert 125<=value(scale)<=142,(zone,value(scale))
        assert value(other)==unchanged
        assert page.evaluate('scrollY')==initial
        assert page.evaluate('visualViewport.scale')==1
    print('OK portrait and background drag, two-finger pinch in/out, independent crops and page position')
    page.locator('#tab-portraitTools').tap()
    page.locator('[name=fitPhoto]').check()
    pinch('#faceZone',12,31)
    assert not page.locator('[name=zoom]').is_disabled()
    page.locator('#resetPhotos').tap()
    assert value('wallZoom')==value('zoom')==100
    assert all(value(key)==50 for key in ['panX','panY','wallX','horizon'])
    assert page.locator('[name=display]').input_value()=='Jasmine Park'
    assert page.locator('#portrait').input_value().endswith('cover.webp')
    assert page.locator('#faceZone.movable').count()==1
    print('OK fit mode, reset, name and portrait retained')
    page.locator('#enlargePass').tap()
    page.locator('.screening[open] #proof').wait_for()
    page.locator('#turnPass').tap()
    rect=page.locator('#proof').bounding_box()
    assert rect['height']>560 and 0<=rect['x']<=16 and abs(rect['y']+rect['height']/2-422)<12,rect
    assert page.locator('dialog').evaluate("d=>d.clientHeight===d.scrollHeight")
    pinch('#stageZone',18,31)
    assert 163<=value('wallZoom')<=181
    drag('#stageZone')
    assert value('wallX')<50 and value('horizon')>50
    old=value('wallZoom')
    page.keyboard.press('Escape')
    page.locator('.liveCard #proof').wait_for()
    assert value('wallZoom')==old and page.locator('[name=display]').input_value()=='Jasmine Park'
    assert page.locator('#enlargePass').evaluate('e=>e===document.activeElement')
    page.locator('#enlargePass').tap()
    page.locator('.screening .close').tap()
    page.locator('.liveCard #proof').wait_for()
    page.locator('#resetPhotos').tap()
    print('OK full-screen rotated gestures, Escape, close control, focus and unchanged crop')
    for edition in ['film','vinyl','cinema','encore']:
        page.locator('#tab-identity').tap()
        page.locator('[value='+edition+']').check()
        page.locator('#enlargePass').tap()
        page.locator('.screening #proof').wait_for()
        page.wait_for_timeout(350)
        pinch('#faceZone',14,24)
        assert 161<=value('zoom')<=182,(edition,value('zoom'))
        pinch('#stageZone',15,27)
        assert 171<=value('wallZoom')<=189,(edition,value('wallZoom'))
        page.locator('.screening .close').tap()
        page.locator('.liveCard #proof').wait_for()
        page.locator('#resetPhotos').tap()
    print('OK portrait and group pinch in all four designs')

    for w,h in [(320,568),(375,667),(390,844),(390,395),(430,932),(768,1024),(844,390)]:
        page.set_viewport_size({'width':w,'height':h})
        for key in ['display','zoom','wallZoom','quote']:
            tab={'display':'identity','zoom':'artwork','wallZoom':'stageTools','quote':'sayings'}[key]
            page.locator('#tab-'+tab).tap()
            if key=='zoom':
                page.locator('#tab-portraitTools').tap()
            field=page.locator('[name='+key+']')
            field.evaluate("el=>{el.scrollIntoView({block:'center'});el.focus()}")
            page.wait_for_timeout(120)
            frame=page.locator('#proof').bounding_box()
            control=field.bounding_box()
            assert -1<=frame['y'] and frame['y']+frame['height']<=h+1,(w,h,key,frame)
            assert control['y']>=0 and control['y']+control['height']<=h+1,(w,h,key,control)
            assert frame['y']+frame['height']<=control['y'] or frame['x']+frame['width']<=control['x'], (w,h,key,frame,control)
    assert not errors,errors
    print('OK 28 focused field and preview combinations, including reduced height and landscape')
    browser.close()

    for engine in (pw.chromium,pw.webkit):
        browser=engine.launch()
        page=browser.new_page(is_mobile=True,has_touch=True,viewport={'width':320,'height':568})
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url+'#card/ALLDAY%20PROJECT',wait_until='domcontentloaded')
        page.locator('#passEditor').wait_for()
        for language in ('id','en','ko'):
            page.locator('#language').select_option(language)
            for tab in ('identity','artwork','stageTools','sayings'):
                page.locator('#tab-'+tab).tap()
                for width,height in [(320,568),(390,844),(667,375),(820,1180)]:
                    page.set_viewport_size(dict(width=width,height=height))
                    page.wait_for_timeout(65)
                    issues=page.evaluate("""() => [...document.querySelectorAll(
                       'html, .studio, #passEditor, .editTabs, .photoTabs, .swatches, .printTools, .studio button, .studio .picked'
                    )].filter(node=>node.clientWidth && node.scrollWidth>node.clientWidth+2)
                    .map(node=>[node.id,node.className,node.scrollWidth,node.clientWidth])""")
                    assert not issues,(engine.name,language,tab,width,issues)
                page.set_viewport_size(dict(width=320,height=568))
        print('OK',engine.name,'48 editor layouts, including the photo settings, three languages and long band name')
        assert not errors, errors
        browser.close()
