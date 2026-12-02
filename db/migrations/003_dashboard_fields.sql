-- Content that used to be written inside a component now lives in the database.
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS about_highlights text[] NOT NULL DEFAULT '{}';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS case_study_url text;

-- Start with the three highlights that were shown on the About section (editable from the dashboard later).
UPDATE profiles SET about_highlights = ARRAY[
  'React.js & Modern Front-End Development',
  'Responsive Websites & User-Focused Interfaces',
  'Real Client Projects & Production Experience'
] WHERE cardinality(about_highlights) = 0;
