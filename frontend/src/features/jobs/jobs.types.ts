import type { components } from '../../types/api.generated'


export type Job = components['schemas']['JobResponse']


export type JobMatch =
  components['schemas']['JobMatchResponse']


export interface JobSearchParams {
  search?: string
  location?: string
  employment_type?: string
  limit?: number
}


export interface JobDiscoveryParams {
  role: string
  location?: string
  limit?: number
}


export type SavedJob = Pick<
  Job,
  | 'title'
  | 'company'
  | 'location'
  | 'employment_type'
  | 'experience_level'
  | 'min_experience_years'
  | 'max_experience_years'
  | 'source'
  | 'source_url'
  | 'application_url'
  | 'is_active'
> & {
  job_id: string
}


export interface JobSaveResponse {
  job_id: string
  message: string
}