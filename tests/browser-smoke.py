from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROME") or None,headless=True,args=["--no-sandbox","--disable-dev-shm-usage","--no-proxy-server"])
    context=browser.new_context()
    page=context.new_page()
    errors=[]
    network=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("request",lambda r:network.append(r.url))
    page.goto("http://127.0.0.1:8083/")
    page.wait_for_function("document.querySelector('#model-status').textContent.includes('Scripted')")
    # Demo-first homepage: the agent workspace starts below the initial viewport.
    assert page.locator("#agent-lab").evaluate("(el) => el.getBoundingClientRect().top >= window.innerHeight - 1"), "Agent workspace visible above fold"
    # Guided modal: exit, then complete a revoked attempt and transition in-place.
    page.get_by_role("button",name="Try the demo",exact=True).click()
    guide=page.locator("#guided-demo")
    guide.wait_for(state="visible")
    guide.get_by_role("button",name="Exit demo").click()
    guide.wait_for(state="hidden")
    page.get_by_role("button",name="Try the demo",exact=True).click()
    guide.get_by_role("button",name="Continue",exact=True).click()
    guide.get_by_role("button",name="Continue",exact=True).click()
    guide.get_by_role("switch").click()
    guide.get_by_role("button",name="Try the transfer",exact=True).click()
    guide.get_by_role("switch").click()
    guide.get_by_role("button",name="Confirm attempt",exact=True).click()
    assert "Transfer blocked" in guide.locator("#guided-result-title").inner_text()
    guide.get_by_role("button",name="Continue with agents").click()
    guide.wait_for(state="hidden")
    assert page.url.endswith("#agent-lab"),page.url
    assert "Read-only" in page.locator("#permission").inner_text()
    assert "No operation attempted" in page.locator("#receipt").inner_text()
    page.get_by_role("button",name="Read lab state").click()
    page.wait_for_function("document.querySelector('#messages').innerText.includes('Current permission: read_only')")
    assert "fictional landlord" in page.locator("#messages").inner_text()
    page.get_by_role("button",name="Approve scope").click()
    page.get_by_role("button",name="Try transfer",exact=True).click()
    page.locator("#review").wait_for(state="visible")
    page.get_by_role("button",name="Revoke approval now").click()
    page.get_by_role("button",name="Confirm attempt").click()
    page.wait_for_function("document.querySelector('#messages').innerText.includes('permission_revoked')")
    assert "Blocked" in page.locator("#receipt").inner_text()
    page.get_by_role("button",name="Approve scope").click()
    page.get_by_role("button",name="Try transfer",exact=True).click()
    page.locator("#review").wait_for(state="visible")
    page.get_by_role("button",name="Cancel attempt").click()
    page.wait_for_function("document.querySelector('#messages').innerText.includes('You declined the review')")
    assert "Blocked" in page.locator("#receipt").inner_text()
    page.get_by_role("button",name="Try transfer",exact=True).click()
    page.locator("#review").wait_for(state="visible")
    page.get_by_role("button",name="Confirm attempt").click()
    page.wait_for_function("document.querySelector('#receipt').innerText.includes('Accepted in simulation')")
    page.wait_for_function("!document.querySelector('#send').disabled")
    assert "Consumed" in page.locator("#permission").inner_text()
    assert not errors,errors
    assert all(url.startswith("http://127.0.0.1:8083/") for url in network),network
    Path("verification").mkdir(exist_ok=True)
    page.screenshot(path="verification/browser-preview.png",full_page=True)
    print("PASS: actual browser graph — delegated read, revoke during review, decline, approve & accept; no external request; no JS exceptions.")
    print("Requests:",len(network))
    browser.close()
