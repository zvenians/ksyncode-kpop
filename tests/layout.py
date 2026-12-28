"""Check all primary views for horizontal overflow in three languages."""
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4178/'
views = [
    ('home','#front .row'), ('agenda','.event'), ('concert','.list .event'),
    ('artists','.artistline'), ('artist/BTS','#videos a'), ('news','.news .row'),
    ('charts','.charts .row'), ('fans','#threads'), ('mine','#uploads'),
    ('binder','#album'), ('journal','#memory'), ('play','#quiz'),
    ('radar','#uploads'), ('trip','#prices .row'), ('card','#proof')
]
with sync_playwright() as playwright:
    browser=playwright.chromium.launch()
    page=browser.new_page(reduced_motion='reduce')
    errors=[]
    count=0
    page.on('pageerror',lambda exc: errors.append(str(exc)))
    for section,selector in views:
        page.goto(url+'#'+section,wait_until='domcontentloaded')
        page.locator(selector).first.wait_for(state='attached')
        for code in ['id','en','ko']:
            page.locator('#language').select_option(code)
            assert page.locator('html').get_attribute('lang')==code
            for width in [320,390,768,1101,1366]:
                page.set_viewport_size({'width':width,'height':844})
                if page.evaluate("document.documentElement.scrollWidth>innerWidth"):
                    errors.append((section,code,width))
                count+=1
    assert not errors, errors
    print('OK',count,'view, language and width combinations')
    browser.close()
