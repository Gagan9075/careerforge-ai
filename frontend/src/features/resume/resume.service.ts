import axios from 'axios'

import api from '../../api/client'

import type {
  Resume,
  ResumeCreate,
  ResumeUpdate,
  ResumeUploadResponse,
} from './types'

export const resumeService = {
  async getMyResume(): Promise<Resume | null> {
    try {
      const response = await api.get<Resume>(
        '/resume/me',
      )

      return response.data
    } catch (error) {
      if (
        axios.isAxiosError(error) &&
        error.response?.status === 404
      ) {
        return null
      }

      throw error
    }
  },

  async createResume(
    data: ResumeCreate,
  ): Promise<Resume> {
    const response = await api.post<Resume>(
      '/resume',
      data,
    )

    return response.data
  },

  async updateResume(
    data: ResumeUpdate,
  ): Promise<Resume> {
    const response = await api.put<Resume>(
      '/resume/me',
      data,
    )

    return response.data
  },

  async uploadResume(
    file: File,
  ): Promise<ResumeUploadResponse> {
    const formData = new FormData()

    formData.append('file', file)

    const response = await api.post<ResumeUploadResponse>(
      '/resume/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 120000,
      },
    )

    return response.data
  },
}