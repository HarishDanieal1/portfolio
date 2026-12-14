"""Recompute the CSP hash for the inline theme script in index.html.

Run after editing that inline script:  python3 tools/update-csp.py
"""
import base64, hashlib, re, sys

PATH = "index.html"
html = open(PATH, encoding="utf-8").read()
script = re.search(r"<script>(.*?)</script>", html, re.S)
if not script:
    sys.exit("No inline <script> found in " + PATH)
digest = "sha256-" + base64.b64encode(hashlib.sha256(script.group(1).encode()).digest()).decode()
new_html, n = re.subn(r"'sha256-[A-Za-z0-9+/=]+'", "'" + digest + "'", html, count=1)
if n != 1:
    sys.exit("No existing sha256 entry found in the Content-Security-Policy meta tag")
open(PATH, "w", encoding="utf-8").write(new_html)
print("Updated CSP hash:", digest)
