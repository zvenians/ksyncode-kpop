"""Run against scripts/dev.cjs or a deployed site in an isolated browser profile."""
import io
import sys
import wave
from datetime import date, timedelta
from pathlib import Path
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4178/'
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    p = browser.new_page(viewport={'width': 390, 'height': 844})
    p.set_default_timeout(22000)
    errors = []
    p.on('pageerror', lambda exc: errors.append(str(exc)))
    p.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' and not msg.text.startswith('Failed to load resource') else None)

    def act(key):
        p.locator('[data-do="'+key+'"]:visible').first.click()

    def go(section, ready):
        p.goto(url+'#'+section, wait_until='domcontentloaded')
        p.locator(ready).first.wait_for()
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'), section

    def fill(form, items):
        for k,v in items.items():
            p.locator(form+' [name="'+k+'"]').fill(v)

    go('home','#front .row')
    for _ in range(4):
        p.locator('[aria-label=Selanjutnya]').click()
    act('menu')
    p.locator('nav a[href="#artists"]').click()
    act('search')
    p.locator('dialog input').fill('Jungkook')
    p.locator('dialog a[href="#artist/BTS"]').click()
    p.locator('#disc a.story').first.wait_for()
    assert 'BTS' in p.locator('#disc .row').first.inner_text()
    act('member')
    act('pick')
    p.locator('[aria-pressed=true][data-do=follow]').wait_for()
    act('watch')
    silence=io.BytesIO()
    with wave.open(silence,'wb') as wav:
        wav.setparams((1,2,8000,0,'NONE','NONE'))
        wav.writeframes(bytes(64000))
    p.locator('#track').set_input_files(dict(name='silent.wav',mimeType='audio/wav',buffer=silence.getvalue()))
    p.locator('audio').wait_for()
    go('mine','#uploads')
    assert 'Jin' in p.locator('main').inner_text()
    p.locator('main a[href="#artist/BTS"]').first.click()
    p.locator('audio').wait_for()
    p.locator('#autoplay').uncheck()
    act('removeTrack')
    print('OK navigation, global search, album identity, bias, watched, audio storage')
    go('agenda','.event')
    p.locator('select[name=zone]').select_option('WIB')
    act('save')
    act('detail')
    act('remind')
    fill('#reminder',{'date':'2030-03-22T13:30'})
    p.locator('#reminder button').click()
    assert 'calendar.google.com' in p.locator('dialog a').first.get_attribute('href')
    p.keyboard.press('Escape')
    go('radar','#uploads')
    act('dropReminder')
    p.locator('input[data-daily]').first.check()
    go('news','.news .report')
    p.locator('#query').fill('zzzzzzzzxx')
    p.locator('.empty').wait_for()
    go('charts','.charts .row')
    p.get_by_role('button',name='Indonesia',exact=True).click()
    go('concert','.event')
    p.get_by_role('button',name='Indonesia',exact=True).click()
    p.locator('main a[href^="#trip/"]').first.click()
    p.locator('#budget').wait_for()
    p.locator('[name=place]').select_option('GBK')
    p.locator('#prices .row').first.wait_for()
    p.locator('.seats [data-do=seat]').first.click()
    show=date.fromisoformat(p.locator('[name=show]').input_value())
    assert p.locator('[name=venue]').input_value()
    fill('#budget',dict(ticket='1000000',fee='100000',people='2',rooms='1',depart=str(show),back=str(show+timedelta(days=2)),hotel='400000',flight='2200000',transit='10000',airport='140000'))
    assert 'Rp3.860.000' in p.locator('#cost').inner_text(),p.locator('#cost').inner_text()
    p.locator('[name=mode]').select_option('car')
    fill('#budget',{'car':'300000'})
    assert 'Rp4.140.000' in p.locator('#cost').inner_text()
    p.locator('#budget .submit').click()
    p.locator('#plans summary').click()
    p.locator('#plans a').first.click()
    p.locator('#budget').wait_for()
    assert p.locator('[name=car]').input_value()=='300000'
    print('OK schedule, reminders, news, charts, airport prices, shared costs, save trip')
    go('binder','#album')
    act('editCard')
    fill('#cardEdit',{'group':'BTS','variant':'<test> & "edi"','member':'Jin','price':'100000','qty':'2'})
    p.locator('[name=photo]').set_input_files(str(Path(__file__).parents[1]/'public/binder.webp'))
    p.locator('#cardEdit .submit').click()
    assert '?' not in p.url and p.url.endswith('#binder')
    p.locator('.photo img').wait_for()
    act('editCard')
    fill('#cardEdit',{'group':'BTS','variant':'<test> & "edi"','member':'Jin','qty':'1'})
    p.locator('#cardEdit .submit').click()
    p.locator('.photo img').wait_for()
    assert p.locator('.photo').count()==1 and '× 3' in p.locator('.photo').inner_text()
    act('shareAlbum')
    payload=p.locator('[data-do=copyAlbum]').get_attribute('data-v')
    go('shared/'+payload,'#content .row')
    assert '<test>' in p.locator('main').inner_text() and '100.000' not in p.locator('main').inner_text()
    go('binder','.photo')
    p.locator('[name=state]').select_option('Duplikat')
    p.locator('.photo').click()
    act('deleteCard')
    act('deleteConfirmed')
    p.locator('#album .empty').wait_for()
    go('fans','#threads')
    act('writePost')
    fill('#post',{'title':'Uji lokal','body':'Hanya pratinjau'})
    p.locator('#post .submit').click()
    assert '/issues/new?' in p.locator('dialog a').get_attribute('href')
    p.keyboard.press('Escape')
    p.locator('input[name=calm]').check()
    p.locator('#prefs button').click()
    print('OK binder, photos, private fields, duplicates, preview without publication, moderation filters')
    go('journal','#memory')
    act('passport')
    fill('#passportForm',{'alias':'Test','start':'2020-03-01'})
    p.locator('#passportForm button').click()
    fill('#memory',{'title':'Konser','note':'Catatan percobaan'})
    p.locator('#memory button').click()
    for i in range(3):
        p.locator('[data-do=makeCard]').nth(i).click()
        with p.expect_download() as d:
            act('png')
        assert d.value.path().stat().st_size>1500
        p.keyboard.press('Escape')
    act('dropEntry')
    act('removeEntry')
    go('play','#quiz')
    for i in range(5):
        p.locator('[data-do=game]').nth(i).click()
        if i<2:
            for _ in range(5):
                act('answer')
                act('nextQuiz')
        if i==2:
            while p.locator('[data-do=battle]').count():
                act('battle')
        if i==3:
            for _ in range(3):
                act('compat')
    print('OK passport, journal, PNG, trivia, guess, battle, compatibility, random')
    assert not errors,errors
    browser.close()
