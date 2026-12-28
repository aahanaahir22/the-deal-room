from playwright.sync_api import sync_playwright, expect
import os, json
BASE=os.getenv('BASE_URL','http://127.0.0.1:8765')
with sync_playwright() as p:
    engine=os.getenv('BROWSER_ENGINE','chromium')
    browser=getattr(p,engine).launch(args=['--no-sandbox'] if engine=='chromium' else [])
    page=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(BASE)
    expect(page.get_by_role('link',name='Open Deal Autopsy')).to_be_visible()
    page.get_by_role('link',name='Open Deal Autopsy').click()
    expect(page.locator('#verdict')).to_have_text('Disqualify current scope')
    expect(page.locator('#findings')).to_contain_text('Mandatory technical requirement')
    page.locator('#autopsy-case').select_option('ready')
    expect(page.locator('#verdict')).to_have_text('Pursue scoped pilot')
    page.locator('#technical').select_option('blocked')
    page.get_by_role('button',name='Diagnose deal').click()
    expect(page.locator('#comparison')).to_contain_text('Pursue scoped pilot → Disqualify current scope')
    with page.expect_download() as dl:
        page.get_by_role('button',name='Export report').click()
    report=json.load(open(dl.value.path()))
    assert report['current']['recommendation']=='Disqualify current scope'
    assert report['baseline']['recommendation']=='Pursue scoped pilot'
    page.locator('#autopsy-case').select_option('budget')
    expect(page.locator('#verdict')).to_have_text('Renegotiate / rescope')
    page.locator('#autopsy-case').select_option('hidden')
    page.locator('[data-a-term=minutes]').evaluate('(el) => el.closest("details").open=true')
    page.locator('[data-a-term=minutes]').fill('100')
    page.get_by_role('button',name='Diagnose deal').click()
    expect(page.locator('#autopsy-error')).to_contain_text('Invalid financial assumptions')
    page.get_by_role('button',name='Reset case').click()
    expect(page.locator('#autopsy-error')).to_have_text('')
    page.locator('#persona').select_option('cto')
    page.get_by_role('button',name='Define a scoped proof of concept').click()
    expect(page.locator('#transcript')).to_contain_text('A limited test')
    page.get_by_role('button',name='Identify mandatory integration requirements').click()
    page.get_by_role('button',name='Ask for technical acceptance evidence').click()
    expect(page.locator('#competency')).to_contain_text('3 of 3')
    with page.expect_download() as dl:
        page.get_by_role('button',name='Download competency report').click()
    assert len(json.load(open(dl.value.path()))['turns'])==3
    page.locator('[data-b-term=discount]').fill('12')
    page.get_by_role('button',name='Compare proposal economics').click()
    expect(page.locator('#compare-result')).to_contain_text('New approval required')
    with page.expect_download() as dl:
        page.get_by_role('button',name='Export comparison').click()
    assert json.load(open(dl.value.path()))['requiresReview']
    expect(page.locator('#pipeline-metrics')).to_contain_text('$122,000')
    page.locator('#pipeline-file').set_input_files({'name':'authorized-fixture.csv','mimeType':'text/csv','buffer':b'id,name,stage,amount,opened,closed,outcome\nx,Fixture,proposal,500,2026-01-01,,open'})
    page.get_by_role('button',name='Analyze dataset').click()
    expect(page.locator('#pipeline-metrics')).to_contain_text('$500')
    expect(page.locator('#pipeline-source')).to_contain_text('User-provided local CSV')
    with page.expect_download() as dl:
        page.get_by_role('button',name='Export analysis').click()
    assert json.load(open(dl.value.path()))['openValue']==500
    page.get_by_role('button',name='Load fictional example').click()
    expect(page.locator('#pipeline-metrics')).to_contain_text('$122,000')
    for width in [320,390,768,1024,1440]:
        page.set_viewport_size({'width':width,'height':900})
        page.goto(BASE+'/lab.html')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
        if width in [390,1440]:
            page.screenshot(path=f'/tmp/deal-lab-{engine}-{width}.png')
    assert not errors,errors
    browser.close()
    print('PASS: lab navigation, technical veto, recovered/ready case, baseline compare, invalid inputs, report downloads, stakeholder rubric, offer comparison, local CSV, five responsive widths')
