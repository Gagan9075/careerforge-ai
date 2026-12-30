import axios from 'axios'

import api from '../../api/client'

import type {
  Profile,
  ProfileCreate,
  ProfileUpdate,
} from './types'

export const profileService = {
  async getMyProfile(): Promise<Profile | null> {
    try {
      const response = await api.get<Profile>(
        '/profile/me',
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

  async createProfile(
    data: ProfileCreate,
  ): Promise<Profile> {
    const response = await api.post<Profile>(
      '/profile',
      data,
    )

    return response.data
  },

  async updateProfile(
    data: ProfileUpdate,
  ): Promise<Profile> {
    const response = await api.put<Profile>(
      '/profile/me',
      data,
    )

    return response.data
  },
}