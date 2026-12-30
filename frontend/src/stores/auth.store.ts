import { create } from 'zustand'

import { authService } from '../features/auth/auth.service'

import type {
  User,
  LoginRequest,
} from '../features/auth/types'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean

  login: (data: LoginRequest) => Promise<void>
  logout: () => void
  initialize: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,

  token: sessionStorage.getItem('careerforge_token'),

  isAuthenticated: false,

  isLoading: true,

  login: async (data) => {
    const response = await authService.login(data)

    sessionStorage.setItem(
      'careerforge_token',
      response.access_token,
    )

    try {
      const user = await authService.getMe()

      set({
        user,
        token: response.access_token,
        isAuthenticated: true,
        isLoading: false,
      })
    } catch (error) {
      get().logout()
      throw error
    }
  },

  logout: () => {
    sessionStorage.removeItem('careerforge_token')

    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    })
  },

  initialize: async () => {
    const token = sessionStorage.getItem('careerforge_token')

    if (!token) {
      get().logout()
      return
    }

    try {
      const user = await authService.getMe()

      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      })
    } catch {
      get().logout()
    }
  },
}))

window.addEventListener('careerforge:unauthorized', () => {
  useAuthStore.getState().logout()
})