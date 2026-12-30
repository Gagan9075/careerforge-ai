import apiClient from '../../api/client'

import type {
  Job,
  JobMatch,
  JobSearchParams,
  JobDiscoveryParams,
  JobSaveResponse,
  SavedJob,
} from './jobs.types'


export const jobsService = {

  async getJobs(): Promise<Job[]> {

    const response = await apiClient.get<Job[]>('/jobs/')

    return response.data

  },


  async searchJobs(
    params: JobSearchParams
  ): Promise<Job[]> {

    const response = await apiClient.get<Job[]>(
      '/jobs/search',
      { params }
    )

    return response.data

  },


  async discoverJobs(
    params: JobDiscoveryParams
  ): Promise<Job[]> {

    const response = await apiClient.post<Job[]>(
      '/jobs/discover',
      null,
      { params }
    )

    return response.data

  },


  async getJob(jobId: string): Promise<Job> {

    const response = await apiClient.get<Job>(
      `/jobs/${jobId}`
    )

    return response.data

  },


  async matchJob(jobId: string): Promise<JobMatch> {

    const response = await apiClient.get<JobMatch>(
      `/jobs/${jobId}/match`
    )

    return response.data

  },


  async saveJob(
    jobId: string
  ): Promise<JobSaveResponse> {

    const response = await apiClient.post<JobSaveResponse>(
      `/jobs/${jobId}/save`
    )

    return response.data

  },


  async unsaveJob(
    jobId: string
  ): Promise<JobSaveResponse> {

    const response = await apiClient.delete<JobSaveResponse>(
      `/jobs/${jobId}/save`
    )

    return response.data

  },


  async getSavedJobs(): Promise<SavedJob[]> {

    const response = await apiClient.get<SavedJob[]>(
      '/jobs/saved'
    )

    return response.data

  },

}