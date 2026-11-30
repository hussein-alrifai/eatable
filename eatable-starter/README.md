# Eatable v36 — Homepage sign-up invitation

## Purpose

Make creating an account visible from the homepage without restricting guest recipe browsing. This patch builds on **v35 `src/app.js`** (which already includes community form autosave) and **does not modify** recipes, drafts, ingredients, Supabase policies, or account creation APIs.

## Features

- A prominent, mobile-responsive **Create a free account / Sign in** invitation beneath the homepage ingredient search; copy in English and Italian.
- A **Join free / Registrati gratis** header link for guests on desktop and a **Create account** entry in the mobile menu.
- Calls to action lead to the existing Supabase account form, not a second account system.
- Sign-up links open `/en/account?mode=signup` or `/it/account?mode=signup` **directly in sign-up mode**, including on new visits and refreshes. Sign-in links open the sign-in form.
- The invitation and header sign-up option disappear for authenticated users. Existing account navigation remains.
- No misleading count of members, email address capture on the homepage, fake testimonials, or compulsory registration to explore recipes.

## Install in GitHub

1. Back up `src/app.js` and `assets/styles.css` from your **currently deployed** site.
2. If your live `src/app.js` is v35, replace it with **`src/app.js`** from this package. If you've edited your app since v35, apply **`patches/app.js.patch`** instead so the v35 draft safety fix and newer features survive.
3. Open your *existing* `assets/styles.css`. **Append** the contents of `assets/append-to-styles.css` to its end. **Do not overwrite** your current stylesheet with an older one.
4. Commit both changes; deploy through Vercel. No Supabase migration or environmental variable changes required.
5. Hard-refresh and test both `/en` and `/it` on desktop and phone.

## Smoke tests

1. Signed out: homepage shows a membership invitation under ingredient search; header on desktop offers **Join free**. Browse recipes without an account to confirm guest access remains unchanged.
2. Click **Create a free account**. URL should be `/en/account?mode=signup`, and the account form should show **Display name, Email, Password**.
3. Navigate back; click **Sign in**. `/en/account` should show **Email, Password** without the Display name field.
4. Refresh both account URLs and confirm the selected account mode survives. Switch between sign-up/sign-in inside the account page and verify the URL updates accordingly.
5. Use Italian `/it`; confirm labels are translated and links stay under `/it`.
6. Log in; the homepage invite and header Join free button should disappear. Log out; they return.
7. On mobile, verify the CTA fits within the viewport, and the menu provides **Crea un account / Create a free account**.
8. Confirm the v35 community submission autosave is unaffected by filling in a recipe, refreshing, and reopening it.

## Notes

There is no inline login form on the homepage: both CTA links go to the existing secure authentication flow. This keeps Supabase password processing and account validations in one place. The update has been tested statically and locally, not deployed to your live Eatable site.
