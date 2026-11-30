# Eatable v35 — Prevent lost community recipe submissions

## Cause confirmed from v34 source

`render()` rebuilds the entire app via `app.innerHTML = html`. It is called during user/session initialization, background refreshes, language changes, and other UI updates. The community submission form did not have draft persistence, so partially entered text disappeared during a rerender. Browser navigation/reloading could also lose unsent recipes. This patch fixes the client-side loss mechanism; it does not claim that every possible live-site failure is resolved.

## What v35 changes

- **Autosave every edit** to a draft stored per signed-in account AND per form (`new` or the recipe ID being revised). It saves all recipe text/number/select/checkbox fields, including multiline ingredients and instructions.
- **Preserve drafts across internal app rerenders, route navigation, and browser refreshes** in the same browser, provided browser storage is enabled. Restore on returning to Share a recipe and after login.
- **Keep the selected photo through same-form internal rerenders** by moving the actual file-input DOM node. Browsers do not permit auto-restoring the selected file across a full reload or browser restart. The UI clearly warns users to choose the photo again.
- **Save draft and Discard local draft buttons** with clear confirmation for discarding. Saved text is account-scoped on the device, not synced to other devices.
- **Do not discard the text if validation, network, photo upload, or Supabase submission fails.** Draft is removed only after the backend confirms a successful insert or revision. A subsequent refresh of My Submissions can fail without making the confirmed submission appear unsuccessful.
- **Protect writing focus** during rerenders, preserving field focus, selection, and scroll position where possible.
- Language support: English and Italian messages.

## Installation (no SQL)

1. Back up your currently deployed `src/app.js`.
2. Add **new** file `src/community-drafts.js` from this package to your GitHub repo. Do not put it in the root; it must be in `src/` next to `app.js`.
3. If your deployed `src/app.js` matches the v34 version, replace it with this package's `src/app.js`. If you have edited it since v34, merge changes using `patches/app.js.patch` instead of overwriting later work.
4. Commit, deploy in Vercel, and hard-refresh your website.
5. No Supabase migration, new tables, environment variables, or RLS changes are necessary.

## Beta testing script

1. Sign in as a normal user, go to **Share a recipe**, and enter a title, description, several ingredients, and several steps. Leave other required fields blank. Refresh the browser. Confirm typed values return automatically.
2. Edit the ingredients field, switch the site language EN→IT→EN, and confirm the values (and cursor position when possible) remain.
3. Select a photo, then trigger a same-page rerender (e.g. language switch). Verify the file selection remains. Refresh: the written fields return, but the photo must be selected again.
4. Disable network access and try submitting a completed recipe. Confirm submission fails WITHOUT clearing any fields; reconnect and resubmit.
5. Confirm clicking **Save draft** shows a successful message. Navigate away and come back; fields remain. Click **Discard local draft**, confirm, and ensure the form returns to its initial values.
6. Successfully submit. Return to Share a recipe and confirm the old draft does not reappear.
7. On the same browser, sign into a different Eatable account; confirm the first user's draft isn't shown.
8. Check `My submissions` for the newly submitted recipe. Confirm there is only one entry.

## Limitations and security notes

- Draft content is stored on the current browser/device, NOT on Supabase. It won't automatically appear on another device. Clearing site data, private browsing mode, storage limits or disabled browser storage can delete it. In this case in-session recovery is attempted, and the UI warns persistence is unavailable.
- Draft text remains on this browser until submitted or discarded. Avoid typing sensitive information on shared devices. Browser storage is not encrypted by Eatable, though storage is origin-scoped.
- Browsers prohibit persistence of File inputs; photos need to be reselected after a full reload or switching devices.
- A draft which was lost **before this update** cannot be reconstructed by this patch.
- This is a targeted patch built on v34 files, **not an entire deployable website**. Use it with your existing Eatable repository, preserving its other files and features.

## Tests

Run `npm test` from the extracted package. Local tests cover account isolation, multiline field round-trip, stored draft clearing, storage-disabled fallback, file exclusion, and integration guardrails. JavaScript syntax is checked with `node --check src/app.js` and `node --check src/community-drafts.js`.
