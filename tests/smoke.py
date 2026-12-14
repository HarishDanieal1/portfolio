"""Smoke tests for the portfolio. Serves the site locally and drives it with Playwright.

Run from the project folder:  python3 tests/smoke.py
Needs Python Playwright and a Chrome/Chromium (set CHROME_PATH if it is not at /usr/bin/google-chrome).
"""
import asyncio
import functools
import http.server
import os
import re
import socketserver
import sys
import threading

from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = os.environ.get("CHROME_PATH", "/usr/bin/google-chrome")
PORT = 8765
URL = f"http://127.0.0.1:{PORT}/index.html"
results = []


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS  " if ok else "FAIL  ") + name + (f"  [{detail}]" if detail and not ok else ""))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a, **k):
        pass


def serve():
    handler = functools.partial(Quiet, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def luminance(rgb):
    def f(c):
        c /= 255
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = rgb
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def ratio(a, b):
    la, lb = luminance(a), luminance(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def parse(css):
    nums = [float(x) for x in re.findall(r"[\d.]+", css)[:4]]
    return nums


# Worst-case backgrounds behind the text in each band (the gradient's most contrasting stop)
BAND_BG = {"light": (198, 243, 230), "dark": (74, 42, 168)}
PAPER_BG = {"light": (243, 248, 247), "dark": (8, 5, 25)}

NOISE = ("Failed to load resource", "profile-img", "Resume", "fonts.g", "ERR_NAME_NOT_RESOLVED", "ERR_CONNECTION", "ERR_BLOCKED", "403")


async def main():
    httpd = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])

        for theme in ("light", "dark"):
            ctx = await b.new_context(viewport={"width": 1366, "height": 900})
            await ctx.add_init_script(f"localStorage.setItem('theme','{theme}')")
            pg = await ctx.new_page()
            bad = []
            pg.on("pageerror", lambda e: bad.append(str(e)))
            pg.on("console", lambda m: bad.append(m.text) if m.type == "error" and not any(n in m.text for n in NOISE) else None)
            await pg.route("**/fonts.g*/**", lambda r: r.abort())
            await pg.goto(URL, wait_until="load")
            await pg.wait_for_timeout(1500)
            check(f"[{theme}] no script errors or CSP violations", not bad, "; ".join(bad)[:200])
            check(f"[{theme}] theme attribute applied", await pg.evaluate("document.documentElement.dataset.theme") == theme)
            check("test-run panel removed", await pg.locator(".run").count() == 0)

            # Colours really change across header, hero, contact and footer
            def bg(sel):
                return pg.evaluate(f"(()=>{{const e=document.querySelector('{sel}');const cs=getComputedStyle(e);return cs.backgroundColor+'|'+cs.backgroundImage.slice(0,40)}})()")
            hdr = await pg.evaluate("getComputedStyle(document.querySelector('.site-header')).backgroundColor")
            lum = luminance([int(float(x)) for x in re.findall(r"[\d.]+", hdr)[:3]])
            check(f"[{theme}] header is {'light' if theme == 'light' else 'dark'}", (lum > 0.5) == (theme == "light"), hdr)
            hero_img = await pg.evaluate("getComputedStyle(document.querySelector('.hero')).backgroundImage")
            foot = await pg.evaluate("getComputedStyle(document.querySelector('.site-footer')).backgroundColor")
            flum = luminance([int(float(x)) for x in re.findall(r"[\d.]+", foot)[:3]])
            check(f"[{theme}] footer follows theme", (flum > 0.5) == (theme == "light"), foot)

            # Contrast of key text, against worst-case band or paper background
            pairs = [
                ("h1 name", ".hero h1", BAND_BG), (".role line", ".hero .role", BAND_BG),
                ("role intro text", ".role-text", BAND_BG), ("nav link", ".nav a", None),
                ("role tab", ".role-tab:not([aria-selected=true])", BAND_BG), ("outline button", ".btn-line", BAND_BG),
                ("social link", ".socials a", BAND_BG), ("about text", "#about p", PAPER_BG),
                ("project summary", ".project .summary", PAPER_BG), ("project stack", ".project .stack", PAPER_BG),
                ("contact lead", ".contact .lead", BAND_BG), ("footer text", ".site-footer", None),
            ]
            for label, sel, table in pairs:
                col = await pg.evaluate(f"getComputedStyle(document.querySelector('{sel}')).color")
                fg = [int(float(x)) for x in re.findall(r"[\d.]+", col)[:3]]
                if table is None:
                    bgcol = await pg.evaluate("getComputedStyle(document.querySelector('%s')).backgroundColor" % (".site-header" if "nav" in label else ".site-footer"))
                    back = tuple(int(float(x)) for x in re.findall(r"[\d.]+", bgcol)[:3])
                else:
                    back = table[theme]
                r = ratio(fg, back)
                check(f"[{theme}] contrast {label} >= 4.5", r >= 4.5, f"{r:.2f}")

            # Toggle flips every surface
            await pg.click("#theme-toggle")
            await pg.wait_for_timeout(200)
            other = "dark" if theme == "light" else "light"
            check(f"[{theme}] toggle switches to {other}", await pg.evaluate("document.documentElement.dataset.theme") == other)
            hdr2 = await pg.evaluate("getComputedStyle(document.querySelector('.site-header')).backgroundColor")
            check(f"[{theme}] header colour changed after toggle", hdr2 != hdr, f"{hdr} -> {hdr2}")
            await pg.screenshot(path=f"/tmp/shots/final-{theme}-toggled.png")
            await ctx.close()

        # ---- behaviour (light theme, desktop)
        ctx = await b.new_context(viewport={"width": 1366, "height": 900})
        await ctx.add_init_script("localStorage.setItem('theme','light')")
        pg = await ctx.new_page()
        await pg.route("**/fonts.g*/**", lambda r: r.abort())
        await pg.goto(URL, wait_until="load")
        await pg.wait_for_timeout(1200)

        await pg.click("#tab-test")
        check("role: tab selected", await pg.get_attribute("#tab-test", "aria-selected") == "true")
        check("role: hero data-role set", await pg.evaluate("document.querySelector('.hero').dataset.role") == "test")
        check("role: text changed", "quality engineering" in (await pg.inner_text("#role-text")).lower())
        check("role: other skills dimmed", await pg.evaluate("[...document.querySelectorAll('.skill-row.dim')].map(e=>e.dataset.role).sort().join()") == "ai,dev")
        check("role: unrelated projects dimmed", await pg.evaluate("document.querySelectorAll('.project.dim').length") == 3)
        await pg.focus("#tab-test")
        await pg.keyboard.press("ArrowRight")
        check("role: arrow key moves to AI engineer", await pg.evaluate("document.querySelector('.role-tab[aria-selected=true]').dataset.role") == "ai")
        await pg.click("#tab-all")
        check("role: All clears dimming", await pg.evaluate("document.querySelectorAll('.dim').length") == 0)

        await pg.evaluate("document.querySelector('#projects').scrollIntoView()")
        await pg.wait_for_timeout(1500)
        btn1 = "#projects .project:nth-child(1) .project-head button"
        btn2 = "#projects .project:nth-child(2) .project-head button"
        check("project: closed by default", await pg.get_attribute(btn1, "aria-expanded") == "false")
        await pg.click(btn1)
        await pg.wait_for_timeout(700)
        check("project: opens and shows details", await pg.is_visible("#proj-1 .pb-grid") and await pg.get_attribute(btn1, "aria-expanded") == "true")
        await pg.click(btn2)
        await pg.wait_for_timeout(700)
        check("project: only one open at a time", await pg.evaluate("document.querySelectorAll('.project.open').length") == 1)
        check("project: closed body is inert", await pg.evaluate("document.getElementById('proj-1').inert") is True)

        # Contact form: validation, honeypot, success and failure paths
        await pg.evaluate("document.querySelector('#contact').scrollIntoView()")
        await pg.wait_for_timeout(1200)
        await pg.click("#contact-form button[type=submit]")
        check("form: empty submit shows an error", "Fill in" in await pg.inner_text("#form-status"))
        sent = []
        async def ok_route(route):
            sent.append(1); await route.fulfill(status=200, body="OK")
        await pg.route("**/forms/contact.php", ok_route)
        await pg.fill("#f-name", "Test User"); await pg.fill("#f-email", "t@example.com")
        await pg.fill("#f-subject", "Hello"); await pg.fill("#f-message", "Testing the form.")
        await pg.click("#contact-form button[type=submit]")
        await pg.wait_for_timeout(500)
        check("form: success message shown", "Message sent" in await pg.inner_text("#form-status"))
        check("form: request was sent once", len(sent) == 1)
        sent.clear()
        await pg.fill("#f-name", "Bot"); await pg.fill("#f-email", "b@example.com")
        await pg.fill("#f-subject", "Spam"); await pg.fill("#f-message", "Spam"); await pg.evaluate("document.getElementById('f-website').value='http://spam'")
        await pg.click("#contact-form button[type=submit]")
        await pg.wait_for_timeout(300)
        check("form: honeypot blocks the request", len(sent) == 0)
        await pg.unroute("**/forms/contact.php")
        await pg.route("**/forms/contact.php", lambda r: r.fulfill(status=500, body="boom"))
        await pg.fill("#f-name", "Test User"); await pg.fill("#f-email", "t@example.com")
        await pg.fill("#f-subject", "Hello"); await pg.fill("#f-message", "Testing the form.")
        await pg.click("#contact-form button[type=submit]")
        await pg.wait_for_timeout(500)
        check("form: server error shows email fallback", "Email Harishdanial1997@gmail.com" in await pg.inner_text("#form-status"))

        # Security hygiene
        check("security: CSP meta present", await pg.locator("meta[http-equiv=Content-Security-Policy]").count() == 1)
        check("security: external links use noopener noreferrer",
              await pg.evaluate("[...document.querySelectorAll('a[target=_blank]')].every(a=>/noopener/.test(a.rel)&&/noreferrer/.test(a.rel))"))
        src = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
        check("security: no inline event handlers or style attributes in the markup",
              not re.search(r"<[^>]+\s(on[a-z]+|style)\s*=", src))
        check("security: only one inline script (hashed in the CSP)", len(re.findall(r"<script(?![^>]*\bsrc=)", src)) == 1)
        csp_viol = []
        pg.on("console", lambda m: csp_viol.append(m.text) if "Content Security Policy" in m.text else None)
        await pg.reload(wait_until="load"); await pg.wait_for_timeout(800)
        check("security: no CSP violations on reload", not csp_viol, "; ".join(csp_viol)[:200])
        await ctx.close()

        # ---- reduced motion
        ctx = await b.new_context(viewport={"width": 1366, "height": 900}, reduced_motion="reduce")
        pg = await ctx.new_page()
        await pg.route("**/fonts.g*/**", lambda r: r.abort())
        await pg.goto(URL, wait_until="load")
        await pg.wait_for_timeout(600)
        check("reduced motion: no canvas animation", await pg.locator(".stars-canvas").count() == 0)
        check("reduced motion: nothing hidden for reveal", await pg.locator(".reveal").count() == 0)
        await ctx.close()

        # ---- overflow on small and large screens
        for w, h in ((360, 740), (390, 844), (768, 1024), (1024, 768), (1366, 900), (1920, 1080), (2560, 1440)):
            ctx = await b.new_context(viewport={"width": w, "height": h})
            pg = await ctx.new_page()
            await pg.route("**/fonts.g*/**", lambda r: r.abort())
            await pg.goto(URL, wait_until="load")
            await pg.wait_for_timeout(800)
            sw = await pg.evaluate("document.documentElement.scrollWidth")
            check(f"no horizontal scroll at {w}px", sw <= w, str(sw))
            if w == 390:
                await pg.screenshot(path="/tmp/shots/final-mobile-light.png")
            await ctx.close()

        # ---- layout uses the screen: content fills the width, hero fits the first screen on laptops
        for w, h in ((1280, 720), (1366, 768), (1440, 900), (1920, 1080), (2560, 1440)):
            ctx = await b.new_context(viewport={"width": w, "height": h})
            pg = await ctx.new_page()
            await pg.route("**/fonts.g*/**", lambda r: r.abort())
            await pg.goto(URL, wait_until="load")
            await pg.wait_for_timeout(900)
            box = await pg.evaluate("(()=>{const r=document.querySelector('.hero .wrap').getBoundingClientRect();const cs=getComputedStyle(document.querySelector('.hero .wrap'));return [r.left,r.right,parseFloat(cs.paddingLeft),parseFloat(cs.paddingRight)]})()")
            used = (box[1] - box[0] - box[2] - box[3]) / w
            check(f"layout {w}px: content uses at least 80% of the width (or the cap)", used >= 0.80 or w >= 2400, f"{used:.2f}")
            bottoms = await pg.evaluate("[...document.querySelectorAll('.hero .btn, .hero .socials a, .role-tab')].map(e=>e.getBoundingClientRect().bottom)")
            check(f"layout {w}px: hero actions visible without scrolling", max(bottoms) <= h, f"{max(bottoms):.0f} > {h}")
            two = await pg.evaluate("getComputedStyle(document.querySelector('.hero-layout')).gridTemplateColumns.split(' ').length")
            check(f"layout {w}px: hero is two columns", two == 2)
            await ctx.close()
        for w, h in ((1024, 768), (768, 1024), (390, 844)):
            ctx = await b.new_context(viewport={"width": w, "height": h})
            pg = await ctx.new_page()
            await pg.route("**/fonts.g*/**", lambda r: r.abort())
            await pg.goto(URL, wait_until="load")
            await pg.wait_for_timeout(600)
            one = await pg.evaluate("getComputedStyle(document.querySelector('.hero-layout')).gridTemplateColumns.split(' ').length")
            check(f"layout {w}px: hero is a single column", one == 1)
            await ctx.close()

        # ---- no JavaScript: content still readable
        ctx = await b.new_context(java_script_enabled=False)
        pg = await ctx.new_page()
        await pg.route("**/fonts.g*/**", lambda r: r.abort())
        await pg.goto(URL, wait_until="load")
        check("no-JS: project details visible", await pg.is_visible("#proj-1 .pb-grid"))
        await ctx.close()
        await b.close()
    httpd.shutdown()

    failed = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(failed)} passed, {len(failed)} failed")
    sys.exit(1 if failed else 0)


asyncio.run(main())
