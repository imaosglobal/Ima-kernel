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
        return marker

    assert load(SITE,"normal")==load(SITE+"?ima-smoke="+EXPECTED_SHA,"cache-busted")

    for width in (390,768,1280):
        page.set_viewport_size({"width":width,"height":844})
        page.wait_for_timeout(250)
        assert page.locator(".public-header").is_visible(),f"header hidden at {width}px"
        assert page.locator(".public-hero").is_visible(),f"hero hidden at {width}px"
        assert page.locator(".public-label").is_visible(),f"IMA label hidden at {width}px"
        assert page.locator("select[aria-label='Language']").count()==1,f"language selector missing at {width}px"

    page.set_viewport_size({"width":390,"height":844})
    assert page.locator(".ima-public").count()==1,"canonical IMA public surface missing"
    assert page.locator("#google-login").count()==1,"canonical Google mount missing"
    assert page.locator(".public-chat").count()==0,"chat must remain behind authentication"
    assert page.locator(".public-primary").count()==0,"chat CTA must remain behind authentication"
    page.wait_for_timeout(3000)
    assert page.locator(".public-hero").inner_text(),"authentication surface empty"

    for path in ("/support.html","/privacy.html","/feedback.html"):
        rr=page.request.get(SITE.rstrip("/")+path)
        assert rr.ok,f"public artifact missing: {path} ({rr.status})"

    assert page.locator(".resilience-center").count()==0,"internal resilience content must not be on entry page"
    assert page.locator(".canonical-connectors").count()==0,"internal connector content must not be on entry page"
    assert not page_errors,f"browser runtime errors: {page_errors}"

    print("IMA_BROWSER_SMOKE=PASS")
    browser.close()
