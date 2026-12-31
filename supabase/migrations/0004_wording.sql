-- Wording update (Dec 2026): remove "Everyone starts at the Beginner level" from
-- FAQ question 1 so intermediate students aren't put off. Only changes the
-- answer if it still has the original text (an admin's own edit is left alone).
update public.faqs
   set answer = replace(answer, 'Everyone starts at the Beginner level—no prior coding or competitive programming experience is needed.',
                                'No prior coding or competitive programming experience is needed.')
 where answer like '%Everyone starts at the Beginner level—no prior coding or competitive programming experience is needed.%';

-- FAQ 2: the program is international now (only changes the original wording).
update public.faqs
   set answer = replace(answer, 'programs across Canada;', 'programs in Canada and around the world;')
 where answer like '%programs across Canada;%';
