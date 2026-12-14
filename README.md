# torik-ai-com-build

Static files for torik-ai.com. Run `python3 -m http.server 8000 --bind 127.0.0.1`
from this directory and open http://127.0.0.1:8000/. The local server does
not apply hosting redirects from `_redirects`.

The homepage is `index.html` and `home/`. It uses the exported site’s fonts,
wordmark styling and star field. The chart uses synthetic data and runs in
the browser. Booking opens an email draft for the visitor to send.

The homepage uses the same GPU animation as Technology. After an export,
check the chunk path and module ID in `home/chrome.js` against the new
`startGpuSilk` export. Verify the pulse, pause and play controls. A still
engraving replaces the animation when reduced motion or data saving is
enabled, or when the GPU renderer is unavailable.

The original Next.js homepage export now lives under `technology/` with
its interactive examples and readiness checklist. Keep its HTML and
page data together. When replacing the static export, preserve the standalone
homepage, its CSS and JS, and the Technology route. Check that any referenced
hashed assets still exist under `_next/static/`.

## Preview checks

- On a phone, open the menu, visit Products and check both Steward and Prime links.
- Select employer 04 for the short payment and 07 for the unpaid month.
  With the tab offline, rerun the check. Expect five findings across 12
  employers and $18,765.50 outstanding.
- Open Book a live demo, change products and verify the email subject.
- Check the pilot readiness link and the original /#rules link. Both should
  land at their respective sections of /technology/.
