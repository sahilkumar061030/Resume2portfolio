export interface PersonalInfo {
  name: string | null;
  headline: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  about: string | null;
}

export interface SocialLink {
  platform: string;
  url: string;
  label?: string | null;
}

export interface Education {
  institution: string;
  degree?: string | null;
  field_of_study?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  grade?: string | null;
  description?: string | null;
}

export interface Experience {
  company: string;
  role?: string | null;
  location?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  highlights: string[];
}

export interface Skill {
  name: string;
  category: string;
}

export interface Project {
  title: string;
  description?: string | null;
  technologies: string[];
  github_url?: string | null;
  live_url?: string | null;
  links?: SocialLink[];
  highlights: string[];
}

export interface Certification {
  name: string;
  issuer?: string | null;
  date?: string | null;
  credential_url?: string | null;
}

export interface Achievement {
  title: string;
  description?: string | null;
  date?: string | null;
}

export interface ResumeProfile {
  personal_info: PersonalInfo;
  social_links: SocialLink[];
  education: Education[];
  experience: Experience[];
  skills: Skill[];
  projects: Project[];
  certifications: Certification[];
  achievements: Achievement[];
}

export interface GeneratePortfolioResponse {
  success: boolean;
  message: string;
  profile: ResumeProfile;
}

export interface ApiErrorPayload {
  success: false;
  error_code: string;
  message: string;
}
