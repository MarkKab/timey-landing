"""Run against the built landing served locally, never against a live account.
Usage: python scripts/demo-source/browser-locale-test.py http://127.0.0.1:8738
"""
from pathlib import Path
import sys, os
import re
from playwright.sync_api import sync_playwright, expect
base=sys.argv[1].rstrip('/')
checks={
    'ru': ('Моушн для бренда','Студия «Контур»','Главная','Клиенты','Проекты','Статистика','Архив','Настройки','Вымышленные данные','/', 'Изменения доступны в полной версии Timey.'),
    'en': ('Brand motion design','Contour Studio','Home','Clients','Projects','Statistics','Archive','Settings','Sample data','/en/', 'Changes are available in the full version of Timey.'),
    'be': ('Моўшн для брэнда','Студыя «Контур»','Галоўная','Кліенты','Праекты','Статыстыка','Архіў','Налады','Выдуманыя даныя','/be/', 'Змены даступныя ў поўнай версіі Timey.'),
}
paths=['/','/clients','/projects','/statistics','/archive','/settings']
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--no-proxy-server'])
    for viewport in [{'width':1440,'height':900},{'width':393,'height':777}]:
        context=browser.new_context(viewport=viewport,device_scale_factor=2 if viewport['width']==393 else 1)
        # Simulate a browser with a stale, unrelated locale preference.
        context.add_init_script("localStorage.setItem('language','en')")
        context.route('**/*',lambda route: route.continue_() if route.request.url.startswith(base+'/') else route.abort())
        page=context.new_page()
        errors=[]; api=[]
        page.on('pageerror',lambda err: errors.append(str(err)))
        page.on('request',lambda req: api.append(req.url) if '/api/' in req.url else None)
        for lang, data in checks.items():
            project,client,*rest=data
            nav=rest[:6]
            notice,landing,locked=rest[6:]
            query='' if lang=='ru' else '?lang='+lang
            page.goto(base+'/demo/'+query+'#/')
            expect(page.locator('html')).to_have_attribute('lang',lang)
            expect(page.get_by_text(project,exact=True).first).to_be_visible()
            expect(page.locator('.timey-demo-notice')).to_contain_text(notice)
            expect(page.locator('a[data-demo-link]').first).to_have_attribute('href',landing)
            assert page.evaluate("localStorage.getItem('language')")=='en'
            assert page.evaluate("navigator.serviceWorker.getRegistrations().then(x=>x.length)") == 0
            # The visible timer button is intentionally blocked in the read-only demo.
            play=page.locator('.r59-full-home-start').first
            if play.count():
                play.click(force=True)
                expect(page.locator('#demo-status')).to_have_text(locked)
                assert not page.locator('.r59-full-home-start[data-running="yes"]').count()
            # Capture an accurate demo screenshot for the localized landing mockup.
            if lang in ('en','be'):
                page.add_style_tag(content='.timey-demo-notice{display:none!important} #demo-status{display:none!important}')
                page.screenshot(path=f'/tmp/timey-demo-{lang}-'+('desktop' if viewport['width']==1440 else 'mobile')+'.png')
            for route, label in zip(paths[1:],nav[1:]):
                page.evaluate("(route)=>location.hash=route",route)
                expect(page.locator('main .page-title')).to_have_text(label)
                # wait for the lazy route actual content, not only the persistent nav
                expect(page.locator('main')).not_to_be_empty()
                if route=='/clients': expect(page.get_by_text(client,exact=True).first).to_be_attached()
                if route=='/projects': expect(page.get_by_text(project,exact=True).first).to_be_attached()
                page.wait_for_timeout(100)
            assert page.url.startswith(base+'/demo/'+query)
            print(f'PASS {lang} {viewport["width"]}: six views, data, read-only and locale links')
            # Unavailable locale falls back to Russian, regardless of browser preference.
        page.goto(base+'/demo/?lang=invalid#/')
        expect(page.locator('html')).to_have_attribute('lang','ru')
        assert not errors, errors
        assert not api, api
        context.close()
    browser.close()
