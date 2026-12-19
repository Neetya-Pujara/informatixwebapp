export type Level = 'beginner' | 'medium' | 'advanced';

export type Profile = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  nickname: string | null;
  pronouns: string;
  city: string;
  province: string;
  grade: number;
  parental_consent: boolean;
  parental_consent_at: string;
  signup_answers: { question_id: string; question: string; answer: string | string[] | null }[];
  avatar_url: string | null;
  points: number;
  level: Level;
  created_at: string;
};

export type Settings = {
  level_medium_points: number;
  level_advanced_points: number;
  blocked_pronouns: string[];
  min_grade: number;
  max_grade: number;
  consent_form_url: string;
  contact_email: string;
};

export type SignupQuestion = {
  id: string;
  label: string;
  help_text: string;
  kind: 'short_text' | 'long_text' | 'single_choice' | 'multi_choice' | 'url';
  options: string[];
  required: boolean;
  position: number;
  active: boolean;
};

export type EventRow = {
  id: string;
  title: string;
  description: string;
  location: string;
  starts_at: string;
  ends_at: string | null;
  organizers: string;
  organizer_emails: string;
  rsvp_url: string | null;
  points: number;
  image_url: string | null;
  recap: string;
  recap_photos: string[];
};

export type ProblemSet = {
  id: string;
  title: string;
  description: string;
  deadline: string;
  difficulty: Level;
  maker: string;
  points: number;
  published: boolean;
};

export type Problem = { id: string; problem_set_id: string; title: string; url: string; position: number };

export type Course = {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  contest_url: string | null;
  points_completion: number;
  points_distinction: number;
  position: number;
  published: boolean;
};

export type Lesson = {
  id: string;
  course_id: string;
  title: string;
  description: string;
  youtube_url: string;
  problem_url: string | null;
  position: number;
  created_at: string;
};

export type NewsPost = {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  body: string;
  cover_image_url: string | null;
  published: boolean;
  published_at: string;
};

export type Badge = {
  id: string;
  name: string;
  description: string;
  icon: string;
  criteria: 'manual' | 'points' | 'problem_sets_completed' | 'courses_completed' | 'events_attended' | 'distinctions';
  threshold: number;
  position: number;
  active: boolean;
};

export type LeaderboardRow = {
  rank: number;
  display_name: string;
  avatar_url: string | null;
  points: number;
  level: Level;
  is_me: boolean;
};
