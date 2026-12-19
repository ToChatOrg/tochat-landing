---
name: verify
description: See a change working on the landing pages before calling it done. Serves the folder locally and checks the changed page on mobile and desktop, without submitting the real lead form.
---

# Verify a change on the landing pages

1. `bash scripts/check.sh` first: it catches missing images and broken local links.
2. Serve the folder: `python -m http.server 8123` (or `npx serve -l 8123 .`), then open http://localhost:8123/<page>.html. The local server doesn't apply vercel.json's clean URLs, so open the .html file name.
3. Check the changed page at 375px wide first, then at 1280px: Hebrew right to left, nothing overflows or overlaps, images load, and the console has no errors.
4. Click every button and link the change touches and check where it leads (phone, WhatsApp, the form).
5. Never submit the lead form: it sends a real lead to the CRM. Check that it shows and that its fields validate, and stop there.
6. Report what you did, with screenshots at both widths. If you couldn't check something, say so.
