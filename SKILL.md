---
name: html-landing-page
description: Build beautiful, scroll-driven HTML landing pages from structured content (outlines, specs, reports, bullet points) with built-in 16:9 PDF slide export. Use this skill whenever the user asks to create a landing page, one-pager, or long-form HTML page from existing content — especially consulting deliverables, research summaries, strategy documents, or any structured text that needs to become a polished web experience. Also trigger when the user wants an HTML page that can double as a PDF slide deck, or asks to "turn this into a landing page", "make a web version of this", or "build a page from this content". Do NOT use for slide decks (use html-slides), React apps, dashboards, or general frontend components (use frontend-design).
---

Build scroll-driven HTML landing pages from structured content, with clean export to 16:9 PDF slides via Puppeteer.

The user provides structured content — a slide spec, outline, report, or set of bullet points — and you transform it into a single self-contained HTML file that works as both a beautiful web experience and a print-ready PDF deck.

**All input content must be used verbatim.** Do not rewrite, summarize, rephrase, or editorialize the user's text. Your job is to design the visual experience around their words, not to change them. Titles, bullet points, callouts — use them exactly as provided.

## Visual Direction

The user drives the visual identity. They may provide:
- A **brand guide** or theme (colors, fonts, logos) — follow it faithfully
- A **reference URL or screenshot** — match that aesthetic
- A **theme-factory theme** or other styling skill — integrate those tokens
- **Nothing specific** — in which case, design a distinctive palette and typography pairing from scratch. Use CSS custom properties for all colors so the theme is easy to swap later.

Whatever the source, define the full palette in `:root` variables: dark tone, light tone, accent, secondary background, muted text colors. Load fonts from Google Fonts (or use system fonts if brand-specified). Use `clamp()` for fluid type sizing.

The one constant: every page should feel premium and editorial, not template-y. Vary your design choices across pages — don't converge on the same fonts, colors, or layouts every time.

## Page Structure

Read the content carefully before designing. The narrative arc determines the section structure — what's the argument, where are the turns, where are the climactic moments?

**Section patterns** to draw from (mix and match based on content):
- **Hero**: Full-viewport opening with oversized headline, accent color on a key phrase via `<em>`, subdued subheadline
- **Card grid**: 2-col or 3-col cards with hover lifts — for parallel points, summaries
- **Split layout**: Two columns contrasting two ideas — for before/after, improved/stalled
- **Step flow**: Vertical timeline with numbered markers and connecting line — for sequences, causal chains
- **Deep-dive with large number**: Oversized ghost number (01, 02, 03) beside content blocks — for pillars, chapters
- **Horizontal timeline**: Phase dots on a gradient line — for roadmaps
- **Centered interlude**: Centered text on contrasting background — for punctuation moments
- **Closing CTA**: Dramatic centered headline — for the final ask

**Visual rhythm**: Alternate between light and dark background sections. This creates visual chapters and keeps the eye engaged. Use generous vertical padding.

**Callout bars**: Left-bordered blocks with a section's key takeaway. Place after most sections.

**Interactivity**:
- Scroll-reveal animations via IntersectionObserver (`.reveal` class with staggered delays)
- Sticky nav with backdrop blur on scroll
- Hover states on cards (lift, border accent, top-bar reveal)
- Smooth anchor scrolling
- **Keyboard arrow navigation** — Up/Down (or Left/Right) arrows snap-scroll between sections, presentation-style

## Output Format

```
Single self-contained .html file:
├── <style> block (all CSS inline, no external sheets except Google Fonts)
├── @media print { ... } block for PDF export
├── <nav> sticky navigation with section links
├── <section> per content block (hero, body sections, closing)
├── <footer> minimal
└── <script> for scroll reveal + nav behavior + keyboard section navigation
```

## Critical: The Print/PDF Stylesheet

Every landing page must include a `@media print` block that turns each `<section>` into a 16:9 slide. This dual-use (web + PDF) capability is the core value of this skill.

```css
@media print {
  @page { size: 16in 9in landscape; margin: 0; }

  /* Preserve backgrounds — browsers strip them by default in print */
  *, *::before, *::after {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    color-adjust: exact !important;
  }

  /* Bump base font — print renders smaller than screen */
  html { font-size: 18px; }

  /* Hide web-only chrome */
  nav, footer, .hero-scroll, .hero-cta { display: none !important; }

  /* CRITICAL: Kill ALL animations.
     CSS animations with fill-mode:both (or forwards) keep elements
     at their 'from' keyframe state in print — typically opacity:0.
     This is the #1 cause of "invisible text in PDF" bugs. */
  * { animation: none !important; }

  /* Also reset reveal transitions */
  .reveal {
    opacity: 1 !important;
    transform: none !important;
    transition: none !important;
  }

  /* Hide decorative pseudo-elements (radial glows, etc.)
     that composite over text and muddy colors in print */
  .hero::before, .hero::after, .closing::before {
    display: none !important;
  }

  /* Force white text on dark sections — print compositing
     can darken semi-transparent whites */
  /* List every dark-background section explicitly */

  /* Each section = one 16:9 page */
  section, .hero, .closing {
    min-height: 0 !important;
    height: 9in;
    width: 16in;
    padding: 0.8in 1.2in !important;
    display: flex;
    flex-direction: column;
    justify-content: center;
    page-break-after: always;
    break-after: page;
    page-break-inside: avoid;
    break-inside: avoid;
    overflow: hidden;
    box-sizing: border-box;
  }

  .container {
    max-width: 100% !important;
    padding: 0 !important;
    width: 100%;
  }

  /* Tighten spacing to fit content within slide bounds */
  /* Adjust gaps, paddings, and font sizes as needed per page */
}
```

### Print pitfalls to avoid

1. **animation-fill-mode:both** — The biggest trap. If any element has `animation: name Xs ease Xs both`, it starts at the `from` keyframe (`opacity: 0`) and stays there in print because the animation never runs. Always add `* { animation: none !important; }` in the print block.

2. **Decorative pseudo-elements** — `::before`/`::after` with semi-transparent radial gradients look great on screen but composite over text in print, making white text appear gray. Hide them with `display: none !important`.

3. **Semi-transparent text colors** — `rgba(255,255,255,0.6)` renders differently in print. For dark-background sections, force solid `#ffffff` on headings and use opacity on the element itself for muted text, or use explicit `rgba` with `!important`.

4. **Viewport mismatch** — Puppeteer's default viewport (800x600) is much smaller than a 16:9 page, causing content to shrink. The export script must set viewport to match: `1536 x 864` (16in x 9in at 96 DPI).

5. **Content overflow** — Dense sections (especially deep-dives with 3+ sub-points) may overflow a single slide. Test by exporting and reduce spacing/font-size in the print block until everything fits.

## The Export Script

A reusable export script is provided at `scripts/export-pdf.js`. Use it to convert any landing page HTML to a 16:9 PDF:

```bash
node /Users/vlad/.claude/skills/html-landing-page/scripts/export-pdf.js <input.html> [output.pdf]
```

If the output path is omitted, it replaces `.html` with `.pdf` in the same directory. Ensure `puppeteer` is installed (`npm install puppeteer`) before running.

## Workflow

1. Read the source content carefully. Understand the narrative arc.
2. Check if the user provided visual direction (brand guide, theme, reference). If so, use it. If not, design a fresh palette and typography.
3. Design the section structure. Map each content block to a section pattern. Alternate light/dark. Place the most dramatic layouts at key turning points.
4. Build the HTML with all CSS in a `<style>` block. Include the full print stylesheet.
5. Run the export: `npm install puppeteer && node /Users/vlad/.claude/skills/html-landing-page/scripts/export-pdf.js <output.html>`
7. Visually QA the PDF — convert pages to images and inspect every slide. Fix any overflow, invisible text, or color issues.

## Keyboard Navigation

Every landing page must include a keyboard navigation script that lets users move between sections with arrow keys (presentation-style). Include this in the `<script>` block:

```javascript
// Keyboard arrow navigation between sections
const sections = Array.from(document.querySelectorAll('section'));
let currentSection = 0;

function updateCurrentSection() {
  const scrollY = window.scrollY + window.innerHeight / 2;
  for (let i = sections.length - 1; i >= 0; i--) {
    if (sections[i].offsetTop <= scrollY) {
      currentSection = i;
      break;
    }
  }
}

window.addEventListener('scroll', updateCurrentSection, { passive: true });

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
    e.preventDefault();
    currentSection = Math.min(currentSection + 1, sections.length - 1);
    sections[currentSection].scrollIntoView({ behavior: 'smooth' });
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
    e.preventDefault();
    currentSection = Math.max(currentSection - 1, 0);
    sections[currentSection].scrollIntoView({ behavior: 'smooth' });
  }
});
```

## What NOT to do

- Don't reuse the same layout structure from a previous page. Every landing page should have a unique visual identity tailored to its content.
- Don't ignore the user's visual direction. If they provide a brand guide or theme, follow it — don't impose your own palette on top.
- Don't skip the print stylesheet. The dual-use (web + PDF) capability is the core value of this skill.
- Don't use `animation-fill-mode: both` or `forwards` without also adding `animation: none !important` in the print block.
