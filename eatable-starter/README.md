# Eatable v38 — Homepage repair (rollback of v37)

This update is intentionally conservative. It restores the homepage composition and recipe cards from the pre-v36 version while retaining:

- The v35 community recipe draft autosave and recovery.
- The v34 recipe detail page improvements.
- Ingredient search and sorting from v30.6.
- The v29 admin-selected homepage photograph.
- The account sign-up/sign-in flow, including `/en/account?mode=signup` and `/it/account?mode=signup`.

## Why the screenshots look broken

The v37 homepage introduced entirely new HTML classes (`v37-member-band`, `v37-recipe-placeholder`, `v37-heritage-art`, `v37-nav-create`). Those classes needed CSS that was separate from the JavaScript. In the screenshots their layout styles are not taking effect, causing text to run together and image placeholders to collapse.

## Installation (no CSS file replacement needed)

1. In GitHub, make a backup of the current `src/app.js` file or use your Git history.
2. Replace **only** `src/app.js` with the file in this pack. Use the patch instead if you have edited the file since v37.
3. Commit and deploy via Vercel.
4. Open your website in a fresh private window or hard-refresh (`Ctrl+Shift+R`).

You **do not** need to change `assets/styles.css`. The old v36/v37 appended CSS is scoped to classes that are no longer rendered, so it won't affect this repaired page. It can be removed later as housekeeping, not as a prerequisite.

## Design changes

- Return to the earlier, stable hero layout and greeting.
- Use **one** visible registration CTA in the desktop header; Sign In remains beside it. Both use established Eatable CSS classes, so no extra stylesheet is necessary.
- Remove the full-width sign-up strip that disrupted the page hierarchy.
- Restore original recipe-card structure. Recipes without photos use a legible two-line text fallback (no food emoji).
- Restore the Lebanese feature layout. It uses an actual Lebanese recipe photograph when available; otherwise it uses the original patterned panel with separated Arabic and English text.
- Restore cuisine cards and section spacing as they were before v37.

## Verification

Guest account:
- Header shows **Sign in** and **Create account** on desktop.
- Create account opens the sign-up form (rather than the sign-in tab).
- On mobile, both account actions are in the menu.

Homepage:
- Hero search still works.
- Recipe cards with and without photos render without overlapping labels.
- The Lebanese feature contains a photograph or readable fallback, not an empty tan block.
- The separate sign-up strip no longer appears.

Signed-in account:
- Registration CTAs are absent.
- My Kitchen and Account remain available, as does Admin for an administrator.
- Recipe drafts continue to autosave while editing.

No Supabase SQL changes. The ZIP is a source patch, not a complete deployable Vercel site. Test in a preview deployment before promoting to production.
