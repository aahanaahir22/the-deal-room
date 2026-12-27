from playwright.sync_api import sync_playwright,expect
import os,json,zipfile
BASE=os.getenv('BASE_URL','http://127.0.0.1:8840')
with sync_playwright() as p:
 engine=os.getenv('BROWSER_ENGINE','chromium')
 b=getattr(p,engine).launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if engine=='chromium' and 'CHROMIUM_PATH' in os.environ else {}),args=['--no-sandbox'] if engine=='chromium' else [])
 page=b.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(BASE);expect(page.locator('h1')).to_contain_text('The Deal');expect(page.locator('h1')).to_contain_text('Room.');expect(page.locator('.hero-art .hero-paper')).to_be_visible()
 page.screenshot(path='/tmp/deal3-'+engine+'-desktop.png',full_page=False)
 for case in ['northline','cedar','atlas','meridian','harbor']:
  page.locator('#case').select_option(case)
  for i in range(6):
   page.locator('.choice').first.click();expect(page.locator('#challenge-progress')).to_have_text(f'{i+1} / 6')
  expect(page.locator('#challenge-progress')).to_have_text('6 / 6')
  expect(page.locator('#ledger-check')).to_contain_text('Hash chain verified')
  if case=='atlas':expect(page.locator('#challenge-card h3')).to_have_text('Disqualify')
  if case=='cedar':expect(page.locator('#challenge-card h3')).to_contain_text('Rescope')
 with page.expect_download() as dl:page.locator('#export-challenge').click()
 assert json.load(open(dl.value.path()))['chainValid']
 page.locator('[data-field="adoption"]').fill('0');expect(page.locator('#financial-metrics')).to_contain_text('-100.0%')
 page.locator('[data-field="minutes"]').fill('99');expect(page.locator('#model-error')).to_contain_text('Minutes saved');expect(page.locator('#download-cash')).to_be_disabled()
 page.locator('#reset-model').click();expect(page.locator('#model-error')).to_have_text('')
 page.locator('#run-risk').click();expect(page.locator('#uncertainty')).to_contain_text('positive modeled NPV')
 with page.expect_download() as dl:page.locator('#download-cash').click()
 assert len(open(dl.value.path()).readlines())==37
 page.reload()
 with page.expect_download() as dl:page.get_by_role('link',name='Editable Excel model').click()
 with zipfile.ZipFile(dl.value.path()) as z:assert 'xl/workbook.xml' in z.namelist()
 for width in [320,390,768,1024,1440]:
  page.set_viewport_size({'width':width,'height':900});page.goto(BASE);page.wait_for_timeout(150)
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
  if width==390:page.screenshot(path='/tmp/deal3-'+engine+'-mobile.png',full_page=True)
 page.goto(BASE+'/#simulator');expect(page.locator('#simulator')).to_be_visible()
 page.goto(BASE+'/workspace.html');expect(page.locator('h1')).to_contain_text('workspace')
 assert not errors,errors
 b.close();print('PASS: five six-step challenge outcomes, ledger JSON, financial invalid input/recovery, 500 scenarios, monthly CSV, five viewport widths, legacy simulator route, workspace page.')
