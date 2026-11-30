# Eatable v37 — Refined homepage & navigation

This update is based directly on **Eatable v36** and retains the v35 community-draft protection and v34 recipe-detail support present in that version.

## What changed

- **Simpler header:** plain-text navigation and fewer shortcuts. Returning members can still access My Kitchen, Account and Admin (if authorized). Other destinations remain accessible through the menu or their respective pages.
- **Calmer homepage:** ingredient search is the first action; the account invitation is a separate, full-width strip *below* the hero, not another card stacked inside it.
- **Clearer registration:** a small Create account action in the header and the account strip; Sign in is secondary. Both use the existing authentication route, with no additional login system.
- **No decorative emoji/sparkle icons on the homepage:** simple recipe placeholders when photographs are missing, text-only cuisine tiles, text-only mobile navigation, and a restrained typographic Lebanese heritage panel.
- **Plain bilingual wording:** English and Italian home copy. Lebanese heritage remains distinctive without visual clutter.
- **Mobile styles:** compact header, clean wrapping, reduced card radius, and responsive membership strip.

No existing users, recipes, ingredient lists, Supabase database rows, or account permissions are changed. There is **no SQL migration**.

## Installation (for a v36 deployment)

1. Save a copy of the `src/app.js` and `assets/styles.css` currently on GitHub.
2. Replace the repository file **`src/app.js`** with the file at `src/app.js` in this ZIP.
3. Open **`assets/styles.css`** in the repository. Append the full contents of **`assets/append-to-styles-v37.css`** at its end, after your existing v36 CSS rules. **Do not replace your stylesheet with this small CSS file.** The old v36 CSS can stay because its classes are no longer used on the homepage.
4. Commit both updates and deploy through Vercel.
5. Use Ctrl+Shift+R on desktop (or a new/private tab on mobile) to refresh the bundled JavaScript and CSS.

**If you have edited `src/app.js` since v36**, merge `patches/app-v36-to-v37.patch` into your latest code instead of overwriting newer changes. This ZIP intentionally contains only the homepage/navigation modifications, not a complete site archive.

## What to verify

1. **Guest, English `/en`:** search field works, membership strip appears below the hero, and both Sign in / Create account navigate correctly.
2. **Guest, Italian `/it`:** Italian copy appears, including the Lebanese heritage panel; both account links remain under `/it`.
3. **Logged in:** the guest membership strip disappears. My Kitchen / Account remain available. Admin entry appears only for authorized admins.
4. **Phone:** the menu opens, the four bottom navigation tabs use text labels, no horizontal overflow, and registration remains accessible.
5. **Existing functions:** test ingredient search, the recipe-detail page, and v35 community submission draft recovery. These were not intentionally changed.

## Local checks

- `node --check src/app.js` passes.
- `node tests/homepage-regression.mjs` passes 27 source-level assertions, including English/Italian language, guest/member flows, link routes, search retention and v34/v35 code continuity.
- A **static illustrative layout** was checked in Chromium at desktop 1440 px and mobile 390 px; no horizontal overflow was measured. Preview images are in `preview/` and are not captures of the live website.

## Rollback

Restore the backup of `src/app.js` and remove the appended **v37** CSS block from the bottom of `assets/styles.css`, then redeploy. Keep the v36 CSS and existing Supabase setup intact.

## Scope

This is a homepage and site-navigation polish, not a redesign of every admin screen, recipe-detail page or community page. The broader Eatable codebase still contains some iconography in those sections. Claims that a design is “AI-undetectable” are not measurable; the goal is a specific, human-feeling editorial identity and better usability.
