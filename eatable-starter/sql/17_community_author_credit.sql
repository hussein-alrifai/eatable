-- Eatable v40: voluntary, privacy-preserving author credits for community recipes.
-- Run on the Eatable Supabase database BEFORE deploying v40 code.
-- Existing approved recipes continue showing an anonymous byline.
BEGIN;

ALTER TABLE public.recipe_submissions
  ADD COLUMN IF NOT EXISTS show_author_credit boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS author_credit_name text;

ALTER TABLE public.community_recipes
  ADD COLUMN IF NOT EXISTS author_credit_name text;

-- Anonymous submissions never store a public credit name; named credits require consent.
ALTER TABLE public.recipe_submissions
  DROP CONSTRAINT IF EXISTS eatable_author_credit_consent_check;
ALTER TABLE public.recipe_submissions
  ADD CONSTRAINT eatable_author_credit_consent_check CHECK (
    (show_author_credit = false AND author_credit_name IS NULL)
    OR
    (show_author_credit = true AND author_credit_name IS NOT NULL
      AND char_length(btrim(author_credit_name)) BETWEEN 1 AND 80
      AND author_credit_name !~ '[<>]')
  );

ALTER TABLE public.community_recipes
  DROP CONSTRAINT IF EXISTS eatable_public_author_credit_length_check;
ALTER TABLE public.community_recipes
  ADD CONSTRAINT eatable_public_author_credit_length_check CHECK (
    author_credit_name IS NULL OR char_length(btrim(author_credit_name)) BETWEEN 1 AND 80
  );

-- The submission table uses column-restricted grants; authorize these new fields
-- while keeping existing RLS rules (owner for edits, admin for moderation).
GRANT INSERT (show_author_credit, author_credit_name)
  ON public.recipe_submissions TO authenticated;
GRANT UPDATE (show_author_credit, author_credit_name)
  ON public.recipe_submissions TO authenticated;

-- The original publication trigger runs first on status updates.
-- This separate trigger then writes only the author's consented display name
-- to the public read-only community table, never their UUID/email/profile.
CREATE OR REPLACE FUNCTION private.eatable_sync_public_author_credit()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  IF NEW.status = 'approved' THEN
    UPDATE public.community_recipes
       SET author_credit_name = CASE
         WHEN NEW.show_author_credit THEN btrim(NEW.author_credit_name)
         ELSE NULL
       END
     WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS zz_eatable_author_credit_after_review ON public.recipe_submissions;
CREATE TRIGGER zz_eatable_author_credit_after_review
AFTER UPDATE OF status, show_author_credit, author_credit_name
ON public.recipe_submissions
FOR EACH ROW
EXECUTE FUNCTION private.eatable_sync_public_author_credit();

-- An administrator could already have approved rows when this migration runs;
-- retain their anonymous credit until the contributor explicitly opts in.
UPDATE public.community_recipes cr
SET author_credit_name = CASE
  WHEN rs.show_author_credit THEN btrim(rs.author_credit_name)
  ELSE NULL
END
FROM public.recipe_submissions rs
WHERE cr.id = rs.id AND rs.status = 'approved';

COMMENT ON COLUMN public.recipe_submissions.show_author_credit IS
  'Contributor explicitly opts into publishing their chosen recipe credit name.';
COMMENT ON COLUMN public.community_recipes.author_credit_name IS
  'Public credited name with contributor consent; never contains account identity by default.';

-- Contributors can revoke their own public author credit after publication.
-- This server-side function verifies ownership and never permits edits to recipe content.
CREATE OR REPLACE FUNCTION public.eatable_hide_my_author_credit(p_recipe_id uuid)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE n integer;
BEGIN
  UPDATE public.recipe_submissions
     SET show_author_credit = false, author_credit_name = NULL
   WHERE id = p_recipe_id
     AND author_id = (SELECT auth.uid())
     AND status = 'approved';
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n > 0;
END;
$$;
REVOKE ALL ON FUNCTION public.eatable_hide_my_author_credit(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.eatable_hide_my_author_credit(uuid) TO authenticated;

COMMIT;
