-- Regroup skills into Frontend / Tools / Other / Soft Skills and show the soft skills from the CV.
UPDATE skills SET category = 'Tools' WHERE category IN ('Tools & Integrations', 'Deployment');
UPDATE skills SET category = 'Other' WHERE category = 'Development';
UPDATE skills SET is_published = true WHERE category = 'Soft Skills';
-- Mobile number from the CV (only filled if empty, so admin edits are never overwritten).
UPDATE profiles SET phone = '+20 1141341192' WHERE phone IS NULL;
