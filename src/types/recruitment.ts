/**
 * @file recruitment.ts
 * @description Recruitment type definitions
 */

export type JobStatus = 'draft' | 'active' | 'closed' | 'filled';
export type EmploymentType = 'full-time' | 'part-time' | 'contract' | 'internship';
export type ExperienceLevel = 'entry' | 'mid' | 'senior' | 'lead' | 'executive';
export type CandidateStatus = 'screening' | 'interview' | 'technical' | 'final' | 'offer' | 'hired' | 'rejected';

export interface JobPosting {
  id: string;
  title: string;
  department: string;
  employment_type: EmploymentType;
  experience_level: ExperienceLevel;
  salary_min: number;
  salary_max: number;
  requirements: string;
  description: string;
  deadline: string;
  status: JobStatus;
  applicants_count: number;
  created_at: string;
  updated_at: string;
}

export interface CreateJobPostingData {
  title: string;
  department: string;
  employment_type: EmploymentType;
  experience_level: ExperienceLevel;
  salary_min: number;
  salary_max: number;
  requirements: string;
  description: string;
  deadline: string;
}

export interface Candidate {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  position_applied: string;
  source: string;
  resume_url?: string;
  cover_letter?: string;
  status: CandidateStatus;
  current_stage: string;
  rating?: number;
  created_at: string;
  updated_at: string;
}

export interface CreateCandidateData {
  full_name: string;
  email: string;
  phone: string;
  position_applied: string;
  source: string;
  resume_url?: string;
  cover_letter?: string;
}
