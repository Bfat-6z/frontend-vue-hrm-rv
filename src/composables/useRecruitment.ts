/**
 * @file useRecruitment.ts
 * @description Composable for recruitment management
 */

import { ref, computed } from 'vue';
import type { JobPosting, Candidate, CreateJobPostingData, CreateCandidateData } from '@/types/recruitment';

const _jobs = ref<JobPosting[]>([]);
const _candidates = ref<Candidate[]>([]);
const _loading = ref(false);

export function useRecruitment() {
  const jobs = computed(() => _jobs.value);
  const candidates = computed(() => _candidates.value);
  const loading = computed(() => _loading.value);

  async function fetchJobs(): Promise<void> {
    _loading.value = true;
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      _jobs.value = [
        {
          id: 'job-1',
          title: 'Senior Frontend Developer',
          department: 'IT',
          employment_type: 'full-time',
          experience_level: 'senior',
          salary_min: 25000000,
          salary_max: 40000000,
          requirements: 'Vue.js, TypeScript, 5+ years experience',
          description: 'We are looking for a senior frontend developer...',
          deadline: '2026-03-31',
          status: 'active',
          applicants_count: 12,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ];
    } finally {
      _loading.value = false;
    }
  }

  async function createJob(data: CreateJobPostingData): Promise<boolean> {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      const newJob: JobPosting = {
        id: `job-${Date.now()}`,
        ...data,
        status: 'draft',
        applicants_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      _jobs.value.unshift(newJob);
      return true;
    } catch {
      return false;
    }
  }

  async function fetchCandidates(): Promise<void> {
    _loading.value = true;
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      _candidates.value = [];
    } finally {
      _loading.value = false;
    }
  }

  async function createCandidate(data: CreateCandidateData): Promise<boolean> {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      const newCandidate: Candidate = {
        id: `cand-${Date.now()}`,
        ...data,
        status: 'screening',
        current_stage: 'Sàng lọc',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      _candidates.value.unshift(newCandidate);
      return true;
    } catch {
      return false;
    }
  }

  return {
    jobs,
    candidates,
    loading,
    fetchJobs,
    createJob,
    fetchCandidates,
    createCandidate
  };
}
