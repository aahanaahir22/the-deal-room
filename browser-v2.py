"""Browser regression suite: python browser-v2.py (requires Playwright and Chromium)."""
from playwright.sync_api import sync_playwright, expect
import os
BASE=os.getenv("BASE_URL","http://127.0.0.1:8765")
with sync_playwright() as p:
 b=p.chromium.launch(**({"executable_path":os.environ["CHROMIUM_PATH"]} if "CHROMIUM_PATH" in os.environ else {}),args=["--no-sandbox"])
 page=b.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
 errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
 def route(hash): 
  page.goto(BASE+"/#"+hash);page.locator("#"+hash).wait_for(state="visible")
 def click(a):page.locator('#simulator-content [data-action="'+a+'"]').first.click()
 def status(t):assert t in page.locator(".sim-status").first.inner_text()
 route("simulator");status("Prospecting");click("advance");assert "outreach" in page.locator(".sim-error").inner_text();click("outreach");click("advance");status("Discovery")
 for k in ['metrics','pain','buyer','budget','criteria','process','paper','champion','competition','security']:page.locator('[data-action="ask"][data-key="'+k+'"]').click()
 click("advance");status("Qualification");click("advance");status("Solution evaluation")
 for a in ['pitch','position','technical','advance']:click(a)
 status("Proposal")
 page.locator('[data-tab="terms"]').first.click();click("terms");assert "V1" in page.locator(".sim-workspace").inner_text()
 page.locator('[data-tab="journey"]').first.click();click("advance");status("Negotiation");
 page.locator('[data-tab="people"]').click();page.locator('[data-person="it"][data-action="person"]').press("Enter");expect(page.locator(".person-detail")).to_contain_text("Technical veto",timeout=5000);page.screenshot(path="/tmp/deal-network.png",full_page=False);page.locator('[data-tab="journey"]').first.click();
 for _ in range(6):page.locator('[data-action="negotiate"][data-choice="evidence"]').click()
 click("approve");click("advance");status("Procurement review");click("procure");click("advance");click("advance");status("won");click("health");click("expand");assert "Expansion assessment authorized" in page.locator(".sim-workspace").inner_text()
 page.reload();status("won");page.locator('[data-tab="risk"]').click()
 with page.expect_download() as download:click("download-assessment")
 assert download.value.suggested_filename.endswith(".pdf")
 page.locator('[data-tab="documents"]').click();
 assert page.locator('[data-resource]').count()==17
 # Use a fresh document after the prior export to avoid Chromium's multiple-download restriction.
 page.reload();page.locator('[data-tab="documents"]').click()
 print("Verifying current proposal PDF",flush=True)
 try:
  with page.expect_download(timeout=10000) as d:page.locator('[data-resource="10"]').click()
  assert open(d.value.path(),"rb").read(8)==b"%PDF-1.4"
 except Exception:
  print("Page errors:",errors,flush=True);raise
 route("research");page.locator("#out-account").select_option("2");page.locator('[data-action="research-draft"]').click();assert "supplier categories" in page.locator("#out-draft").input_value()
 route("value");assert "50%" in page.locator("#results").inner_text()
 route("opening");page.locator("#menu").click();ids=page.locator("#navigation a").evaluate_all("a=>a.map(x=>x.hash.slice(1))")
 for width,height in [(1440,900),(768,1024),(390,844)]:
  page.set_viewport_size({"width":width,"height":height})
  for chapter in ids:
   route(chapter);assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),(width,chapter)
 route("simulator");page.screenshot(path="/tmp/deal-mobile.png",full_page=True)
 route("research");page.screenshot(path="/tmp/deal-research-mobile.png",full_page=True)
 page.set_viewport_size({"width":1440,"height":900});route("simulator");page.screenshot(path="/tmp/deal-desktop.png",full_page=True)
 route("brief")
 for url in page.locator('a[href$=".pdf"],a[href$=".pptx"]').evaluate_all("a=>a.map(x=>x.href)"):assert page.request.get(url).ok,url
 assert not errors,errors
 print("PASS: full deal journey, evidence gates, assessment export, persistence, real account outreach, legacy ROI, 16 chapter routes at desktop/tablet/mobile, static downloads, no page errors.")
 b.close()
