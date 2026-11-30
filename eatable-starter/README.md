# Eatable v40 — Community recipe author credits

Small update based on the **v39 `src/app.js`** homepage implementation, the latest v34 `src/discovery.js`, and v35 local community draft module. Other homepage features are unchanged.

## Install in this order

1. Back up your Supabase database and GitHub source before updating.
2. In **Supabase → SQL Editor**, run `sql/17_community_author_credit.sql` in the Eatable database. It extends existing tables and installs the public-credit sync trigger. It **does not republish or delete** any recipes.
3. In GitHub, upload `src/community-author.js` (new file) and update:
   - `src/app.js`
   - `src/discovery.js`
   - `src/community-drafts.js`
   If you have local changes after v39 (or to discovery/drafts since v34/v35), merge from `patches/` instead of replacing complete files.
4. Commit, deploy in Vercel, refresh the page, then test in **both English and Italian**.
5. Run `npm test` from this patch folder to execute the offline tests if desired. The tests do not contact your database.

## What the visitor sees

In **Share a recipe**, there's an unchecked box **Show my name when this recipe is published**. Checking it reveals a field to set or edit the public credit name (up to 80 characters). The name is optional only when credit is off. This selection is kept in locally saved drafts.

After an admin approves the submission:
- With explicit consent: **Added by Mina Hassan** / **Ricetta di Mina Hassan**.
- Without consent: **Shared by an Eatable member** / **Condivisa da un membro di Eatable**.

Credit appears under community recipe names on recipe detail pages and community cards, and is shown to moderators before approval.

**Privacy:** Anonymous by default. Only the contributor's chosen public credit name is copied into `community_recipes`; their email and private user ID never enter the public credit data. Existing published recipes remain anonymous unless contributors explicitly opt in through an allowed editing flow. After publication, a contributor who opted in can remove their name from **My submissions** without deleting the recipe. An administrator can see the private selection for moderation.

## Verification

- Register or sign in with a test account; submit a recipe with author credit **unchecked** and approve it using an admin account. Confirm the anonymous byline.
- Submit a second recipe with the checkbox **checked**, enter a display name, submit, approve, and verify the named byline.
- Start a submission, check the box, enter the name and refresh. Confirm both the checkbox and name are recovered from the local draft (photo still must be selected again).
- Make sure no account email or private user identifier appears in the HTML or public recipe response.
- In My submissions, choose **Remove my public name** on an approved named recipe. Confirm the public byline becomes anonymous without changing the published recipe.
- Verify original homepage search, sign-up invitation, moderation, and photos still work.

## Live database check (optional)

```sql
SELECT cr.id, cr.title_en, cr.author_credit_name,
       rs.show_author_credit, rs.status
FROM public.community_recipes cr
LEFT JOIN public.recipe_submissions rs ON rs.id=cr.id
ORDER BY cr.published_at DESC LIMIT 20;
```

This update is tested locally only; it has **not** been run against the live database.
