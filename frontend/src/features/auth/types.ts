import type { components } from '../../types/api.generated'

export type LoginRequest =
  components['schemas']['UserLogin']

export type RegisterRequest =
  components['schemas']['UserRegister']

export type TokenResponse =
  components['schemas']['TokenResponse']

export type User =
  components['schemas']['UserResponse']

export type ForgotPasswordRequest =
  components['schemas']['ForgotPasswordRequest']

export type ResetPasswordRequest =
  components['schemas']['ResetPasswordRequest']

export type ChangePasswordRequest =
  components['schemas']['ChangePasswordRequest']

export type MessageResponse =
  components['schemas']['MessageResponse']