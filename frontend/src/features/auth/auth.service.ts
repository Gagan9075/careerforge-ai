import api from '../../api/client'

import type {
  LoginRequest,
  RegisterRequest,
  TokenResponse,
  User,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  MessageResponse,
} from './types'

export const authService = {
  async login(data: LoginRequest): Promise<TokenResponse> {
    const response = await api.post<TokenResponse>(
      '/auth/login',
      data,
    )

    return response.data
  },

  async register(data: RegisterRequest): Promise<User> {
    const response = await api.post<User>(
      '/auth/register',
      data,
    )

    return response.data
  },

  async getMe(): Promise<User> {
    const response = await api.get<User>('/auth/me')

    return response.data
  },

  async forgotPassword(
    data: ForgotPasswordRequest,
  ): Promise<MessageResponse> {
    const response = await api.post<MessageResponse>(
      '/auth/forgot-password',
      data,
    )

    return response.data
  },

  async resetPassword(
    data: ResetPasswordRequest,
  ): Promise<MessageResponse> {
    const response = await api.post<MessageResponse>(
      '/auth/reset-password',
      data,
    )

    return response.data
  },

  async changePassword(
    data: ChangePasswordRequest,
  ): Promise<MessageResponse> {
    const response = await api.post<MessageResponse>(
      '/auth/change-password',
      data,
    )

    return response.data
  },
}