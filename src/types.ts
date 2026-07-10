export interface Petition {
  id: number;
  title: string;
  description: string;
  region: string | null;
  scope: string;
  image_url: string | null;
  author_id: number;
  author_name: string;
  support_count: number;
  share_count: number;
  view_count: number;
  status: string;
  candidate_id: number | null;
  candidate_name: string | null;
  candidate_progress: string | null;
  candidate_result: string | null;
  candidate_result_image?: string | null;
  reject_reason?: string | null;
  is_supported_by_me: boolean;
  created_at: string;
}

export interface Candidate {
  id: number;
  user_id?: number;
  source?: string;
  fio: string;
  region: string;
  photo_url: string | null;
  topics: string[];
  petitions_in_progress: number;
  petitions_completed: number;
}

export interface CandidateDetail extends Candidate {
  bio: string | null;
  social_links: Record<string, string>;
  // petitions_in_progress is array in detail, but number in list
}

export interface User {
  id: number;
  source: string;
  username: string | null;
  surname: string;
  name: string | null;
  patronymic: string | null;
  phone_number: string;
  birth_date: string | null;
  region: string | null;
  email: string | null;
  gender: string | null;
  city: string | null;
  wish_to_join: boolean | null;
  home_address: string | null;
  news_subscription: boolean;
  created_at: string;
  balance: number;
  role: string;
  grade: string;
}
