import os
from playwright.sync_api import sync_playwright

SITE=os.environ.get("SITE","https://imaosglobal.github.io/Ima-kernel/")
EXPECTED_SHA=os.environ.get("EXPECTED_SHA","")

with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={"width":390,"height":844},locale="he-IL")
    page_errors=[]
    page.on("pageerror",lambda e: page_errors.append(str(e)))

    def load(url,label):
        r=page.goto(url,wait_until="networkidle",timeout=60000)
        assert r and r.status==200,f"{label} HTTP {r.status if r else None}"
        page.wait_for_selector("#root",state="attached",timeout=15000)
        marker=page.locator('meta[name="ima-build-version"]').get_attribute("content")
        assert EXPECTED_SHA and marker==EXPECTED_SHA,f"{label} build marker mismatch"
        assert page.locator("#root").inner_text(timeout=3000),f"{label} root empty"

    load(SITE,"normal")
    load(SITE+"?ima-smoke="+EXPECTED_SHA,"cache-busted")

    for width in (390,768,1280):
        page.set_viewport_size({"width":width,"height":844})
        page.wait_for_timeout(250)
        assert page.locator(".site-header").is_visible(),f"header hidden at {width}px"
        assert page.locator(".entry").is_visible(),f"presence entry hidden at {width}px"
        assert page.locator(".presence-greeting").is_visible(),f"presence greeting hidden at {width}px"
        assert page.locator(".holo-stage").is_visible(),f"holographic IMA hidden at {width}px"
        assert page.locator(".site-header select[aria-label]").count()==1,f"language selector missing at {width}px"

    page.set_viewport_size({"width":390,"height":844})
    assert page.locator(".ima-public.presence-first").count()==1,"presence-first IMA surface missing"
    assert page.locator("#entry-google-login").count()==1,"Google sign-in mount missing"
    assert page.locator(".chat-section").count()==0,"chat must remain behind authentication"
    assert page.locator(".presence-chat").count()==0,"chat must remain behind authentication"
    assert page.locator(".campaign-strip").count()==0,"brochure campaign strip must not return"
    assert page.locator(".holo-stage").count()==1,"holographic IMA surface missing"
    campaign_link=page.locator(".presence-footer a[href*='campaign.html']")
    assert campaign_link.count()==1,"quiet footer campaign link missing"

    campaign_link.click()
    page.wait_for_load_state("networkidle")
    assert "/campaign.html" in page.url,f"campaign navigation failed: {page.url}"
    assert page.locator(".holo").count()==1,"campaign hologram missing"
    assert "AliExpress" not in page.locator("body").inner_text(),"old unrelated campaign content remains"

    for path in ("/support.html","/privacy.html","/feedback.html"):
        rr=page.request.get(SITE.rstrip("/")+path)
        assert rr.ok,f"public artifact missing: {path} ({rr.status})"

    assert not page_errors,f"browser runtime errors: {page_errors}"

    print("IMA_BROWSER_SMOKE=PASS")
    browser.close()
