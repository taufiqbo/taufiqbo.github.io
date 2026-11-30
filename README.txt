MOHAMAD TAUFIQ — SOC / BLUE TEAM PORTFOLIO

QUICK LOCAL PREVIEW (Windows PowerShell or Terminal)
1. Unzip the downloaded folder.
2. Open a terminal inside the taufiqbo.github.io folder.
3. Run: python -m http.server 8000
4. Open: http://localhost:8000
5. Press Ctrl+C in the terminal to stop.

If 'python' is not found on Windows, try: py -m http.server 8000

Everything needed for the site is in this folder: index.html, resume.pdf, the .webp images,
og-card.png (link-preview image) and js/ (motion.js plus the GSAP and Lenis files in js/vendor/).
Google Fonts load when internet access is available; system fonts are fallback.

GITHUB PAGES
1. Make GitHub repository: taufiqbo.github.io
2. Upload the CONTENTS of this folder (index.html, resume.pdf, images, js/), not the enclosing folder.
3. Settings > Pages > Deploy from branch > main > /(root) > Save.
4. Visit https://taufiqbo.github.io/

PUBLICATION CHECK
- cyberhealth-framework.webp was removed: it showed another person's email (Organizations page).
- Phase 3 Atomic Red Team screenshots (art-*.webp) come from the SOC_LAB repo.
- resume.pdf includes your phone number; remove it from the public copy if you prefer.
- Check the attached resume.pdf is the version you want publicly downloadable.
- Sample lab screenshot IPs and phishing indicators are investigation evidence, not active links.

MOTION
- js/motion.js holds all animation: hero intro, stat count-up, scroll reveals, project/tab
  transitions (GSAP Flip), the M365 attack-chain diagram (DrawSVG) and Lenis smooth scroll.
- GSAP 3.15.1 and Lenis 1.3.27 are self-hosted in js/vendor/ (no CDN needed).
- Visitors with "reduce motion" turned on see the finished page with no animation.
  If js/ fails to load, the site still works without motion.

DEEP LINKS
- Link straight to a case study: #projects/<id>/<case number>
  e.g. https://taufiqbo.github.io/#projects/m365/1
  ids: soc, m365, ch, pqc, more. Each project has a "Copy link" button.
