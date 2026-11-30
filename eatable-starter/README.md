# Eatable v39 — Discreet homepage account invitation

This update is based directly on **v38 (homepage repair)**.

## What changes

- Adds ONE slim, bordered sign-up section between the homepage hero and featured recipes.
- Presents the reason to register plainly: favorites, collections, and sharing recipes.
- Offers **Create a free account** (direct sign-up) and **Sign in** (existing login).
- Supports English and Italian.
- Hides this section after a member signs in.
- Uses new `eatable-member-*` classes and includes the required scoped CSS directly in the rendered section. **No CSS file changes are necessary**, even if older v36/v37 CSS remains appended.
- Leaves the hero, recipe cards, Lebanese Table, community area, ingredient search, and community draft saving as in v38.

## Installation

1. In GitHub, back up `src/app.js` (or create a branch).
2. If the deployed code is **exactly v38**, replace **only** `src/app.js` with `src/app.js` in this ZIP.
3. If you have other edits, apply `patches/v38-to-v39.patch` manually, resolving conflicts carefully. Don't overwrite a newer customized version.
4. Commit, deploy to a Vercel Preview deployment first, and inspect on desktop and phone.
5. Open `/en/` and `/it/` while signed out. Test both actions. Then sign in and confirm that the section disappears.

No Supabase migration, new CSS upload, or registration backend changes.

## Why this differs from v36 and v37

The new section is not placed inside the already busy search hero. It is intentionally compact and styled in the same source file, so a missing CSS upload cannot produce unstyled, run-together links. No icons, emoji, or decorative badges are used in this new section.

## Important

This is tested against the v38 JavaScript, not a live Vercel deployment. If the currently deployed files differ materially from v38, integrate the patch rather than replacing the entire source.
