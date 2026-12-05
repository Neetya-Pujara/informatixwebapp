-- =====================================================================
-- Starter content (optional). Run after the two migrations.
-- Everything here can be edited or deleted from the admin panel.
-- =====================================================================

-- Default sign-up questions (the fixed ones -- name, pronouns, city,
-- province, grade, parental consent -- are built into the form).
insert into public.signup_questions (label, help_text, kind, options, required, position) values
  ('How did you find out about Informatix Girls?', '', 'single_choice',
   array['Instagram', 'LinkedIn', 'A friend', 'My school or teacher', 'A parent', 'Library or community event', 'Other'], true, 1),
  ('We''re improving the platform. What features would you like to see?', 'Optional, but we read every answer.', 'long_text',
   '{}', false, 2),
  ('How much time can you commit?', 'You can change your pace any time.', 'single_choice',
   array['Easy: 30 minutes a day', 'Medium: 1 hour a day', 'Challenge: 2 hours a day'], true, 3),
  ('LinkedIn profile link', 'Optional.', 'url', '{}', false, 4);

-- Starter badges (awarded automatically when the rule is met)
insert into public.badges (name, description, icon, criteria, threshold, position) values
  ('First Steps',      'Joined Informatix Girls.',                 '🌱', 'points',                 0,    1),
  ('Problem Solver',   'Completed your first problem set.',        '🧩', 'problem_sets_completed', 1,    2),
  ('Set Collector',    'Completed 5 problem sets.',                '📚', 'problem_sets_completed', 5,    3),
  ('Course Graduate',  'Finished every lesson in a course.',       '🎓', 'courses_completed',      1,    4),
  ('Show Up Star',     'Attended your first event.',               '⭐', 'events_attended',        1,    5),
  ('Distinction',      'Earned a certificate of Distinction.',     '🏆', 'distinctions',           1,    6),
  ('Rising Coder',     'Reached 300 points.',                      '🚀', 'points',                 300,  7),
  ('Top of the Board', 'Reached 1000 points.',                     '👑', 'points',                 1000, 8),
  ('Student of the Month', 'Awarded by the Informatix Girls team.', '💖', 'manual',                0,    9);
