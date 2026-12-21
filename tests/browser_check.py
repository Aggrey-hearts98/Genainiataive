"""Browser checks against a running local preview; uses the installed Playwright Python package.

Run with: /opt/homebrew/Caskroom/miniconda/base/bin/python tests/browser_check.py
The default preview URL is http://localhost:3000; override with AANLABS_BASE_URL.
All saved test requests should be directed to a temporary preview database.
"""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = os.environ.get('AANLABS_BASE_URL', 'http://localhost:3000')
OUTPUT = Path('/tmp/aanlabs-review')
OUTPUT.mkdir(exist_ok=True)
pages = ['/', '/about.html', '/research.html', '/resources.html', '/team.html', '/insights.html', '/collaborate.html', '/elekiah-portfolio.html', '/index1.html', '/shahid-portfolio.html', '/insight-science-without-barriers.html', '/insight-from-data-to-decisions.html', '/insight-building-scientific-capacity.html', '/privacy.html', '/credits.html']
errors = []
report = {'layouts': [], 'accessibility': [], 'interactions': []}

def load_images(page):
    page.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(image => image.loading = 'eager')")
    page.evaluate("Promise.all(Array.from(document.images).map(image => image.decode().catch(() => {})))")
    page.evaluate('document.fonts.ready')

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True, timeout=30000)
    for width, height, label in [(1440,1000,'desktop'), (768,1024,'tablet'), (390,844,'mobile'), (320,720,'small-mobile')]:
        print('Checking', label, flush=True)
        context = browser.new_context(viewport={'width':width,'height':height}, device_scale_factor=1)
        page = context.new_page()
        page.on('pageerror', lambda error: errors.append(str(error)))
        for url in pages:
            response = page.goto(BASE + url, wait_until='networkidle')
            assert response.status == 200, url
            load_images(page)
            details = page.evaluate("""() => ({
                width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
                brokenImages: Array.from(document.images).filter(img => !img.complete || !img.naturalWidth).map(img => img.src),
                heading: document.querySelector('h1').textContent,
                fonts: [...document.fonts].filter(font => font.status === 'loaded').map(font => font.family + ' ' + font.weight)
            })""")
            assert details['scrollWidth'] <= width, f'{label} overflow: {url}: {details}'
            assert not details['brokenImages'], f'Broken images on {url}: {details}'
            assert details['fonts'], f'Fonts did not load: {url}'
            report['layouts'].append({'page':url,'viewport':label,'overflow':False,'images':'ok'})
            if label in ['desktop','mobile'] and url in ['/', '/about.html', '/resources.html', '/team.html', '/collaborate.html']:
                filename = 'home' if url == '/' else url.strip('/').replace('.html','')
                page.screenshot(path=str(OUTPUT/f'{filename}-{label}.png'),full_page=True,animations='disabled')
            if label == 'desktop' and Path('/tmp/aanlabs-axe.min.js').exists():
                page.evaluate(Path('/tmp/aanlabs-axe.min.js').read_text())
                violations = page.evaluate("async () => (await axe.run(document, {runOnly: {type:'tag', values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v => ({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n => ({target:n.target,summary:n.failureSummary}))}))")
                report['accessibility'].append({'page':url,'violations':violations})
                (OUTPUT/'report.json').write_text(json.dumps(report,indent=2))
                print('Accessibility:', url, len(violations), 'rules to review', flush=True)
        if label == 'mobile':
            page.goto(BASE + '/')
            page.get_by_role('button',name='Open navigation',exact=True).click()
            assert page.get_by_role('button',name='Close navigation',exact=True).get_attribute('aria-expanded') == 'true'
            page.locator('#main-nav').get_by_role('link',name='Resources',exact=True).click()
            assert page.url.endswith('/resources.html')
            assert page.get_by_role('button',name='Open navigation',exact=True).get_attribute('aria-expanded') == 'false'
            report['interactions'].append('Mobile navigation opens, follows links, and closes')
        context.close()

    context = browser.new_context(viewport={'width':1440,'height':1000})
    page = context.new_page()
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(BASE+'/resources.html')
    page.get_by_role('button',name='Learning',exact=True).click()
    assert page.locator('.resource-card:visible').count() == 3
    page.get_by_role('searchbox',name='Find a resource').fill('zzzzzz')
    assert page.locator('.empty-state').is_visible()
    page.get_by_role('button',name='Show all resources').click()
    assert page.locator('.resource-card:visible').count() == 9
    page.get_by_role('searchbox',name='Find a resource').fill('BioRender')
    assert page.locator('.resource-card:visible').count() == 1
    assert 'q=BioRender' in page.url
    report['interactions'].append('Resource categories, search, empty state, reset, and shareable query work')

    page.get_by_role('button',name='Search the website').click()
    page.get_by_role('searchbox',name='Search the website').fill('Elekiah')
    page.locator('.search-result').filter(has_text='Elekiah Anguko').wait_for()
    assert page.locator('.search-result').count() == 1
    page.keyboard.press('Escape')
    page.locator('.search-dialog').wait_for(state='hidden')
    page.keyboard.press('Control+k')
    assert page.locator('.search-dialog').is_visible()
    page.get_by_role('button',name='Close search',exact=True).click()
    report['interactions'].append('Site search matches real content; keyboard shortcut and Escape work')

    page.goto(BASE+'/collaborate.html?type=Technical+Development')
    assert page.locator('select[name=type]').input_value() == 'Technical Development'
    page.locator('[data-contact-type="Research Collaboration"]').click()
    assert page.locator('select[name=type]').input_value() == 'Research Collaboration'
    page.locator('input[name=name]').fill('Browser Test Researcher')
    page.locator('input[name=email]').fill('browser-test@example.org')
    page.locator('input[name=organization]').fill('Preview verification')
    page.locator('textarea[name=message]').fill('This is a browser test request for the local preview database only.')
    page.locator('input[name=consent]').check()
    page.route('**/api/collaborate',lambda route: route.abort('failed'))
    page.get_by_role('button',name='Send collaboration request').click()
    page.locator('#formStatus').filter(has_text='could not connect').wait_for()
    assert page.locator('input[name=name]').input_value() == 'Browser Test Researcher'
    page.unroute('**/api/collaborate')
    with page.expect_response('**/api/collaborate') as request:
        page.get_by_role('button',name='Send collaboration request').click()
    assert request.value.status == 201
    assert page.locator('.form-success').is_visible()
    assert not page.locator('#collabForm').is_visible()
    page.get_by_role('button',name='Send another request').click()
    assert page.locator('#collabForm').is_visible()
    assert page.locator('input[name=name]').input_value() == ''
    report['interactions'].append('Contact deep links, selection, offline recovery, real save, success, and reset work')

    page.locator('.faq-item').first.locator('summary').click()
    assert page.locator('.faq-item').first.get_attribute('open') is not None
    report['interactions'].append('FAQ accordions open correctly')

    context.close()
    context = browser.new_context(reduced_motion='reduce')
    page = context.new_page()
    page.goto(BASE+'/')
    assert page.locator('.helix-float').first.evaluate("element => getComputedStyle(element).animationName") == 'none'
    assert page.locator('.floating-icon img').evaluate('image => image.currentSrc').endswith('science-motion-still.svg')
    report['interactions'].append('Reduced-motion preference stops artwork and replaces the GIF with a still')
    context.close()
    browser.close()

report['javascript_errors'] = errors
(OUTPUT/'report.json').write_text(json.dumps(report,indent=2))
assert not errors, errors
print(json.dumps({'layouts_checked':len(report['layouts']),'interactions':report['interactions'],'javascript_errors':errors,'accessibility_violations':sum(len(entry['violations']) for entry in report['accessibility']),'artifacts':str(OUTPUT)},indent=2))
