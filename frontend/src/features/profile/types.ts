import type { components } from '../../types/api.generated'

export type Profile =
  components['schemas']['ProfileResponse']

export type ProfileCreate =
  components['schemas']['ProfileCreate']

export type ProfileUpdate =
  components['schemas']['ProfileUpdate']

export interface ProfileFormData {
  phone: string
  location: string
  college: string
  degree: string
  graduation_year: string
  skills: string[]
  bio: string
  github_url: string
  linkedin_url: string
  portfolio_url: string
}

export const emptyProfileForm: ProfileFormData = {
  phone: '',
  location: '',
  college: '',
  degree: '',
  graduation_year: '',
  skills: [],
  bio: '',
  github_url: '',
  linkedin_url: '',
  portfolio_url: '',
}

export function toProfileForm(
  profile: Profile,
): ProfileFormData {
  return {
    phone: profile.phone ?? '',
    location: profile.location ?? '',
    college: profile.college ?? '',
    degree: profile.degree ?? '',

    graduation_year:
      profile.graduation_year?.toString() ?? '',

    skills: (profile.skills ?? '')
      .split(',')
      .map((skill) => skill.trim())
      .filter(Boolean),

    bio: profile.bio ?? '',
    github_url: profile.github_url ?? '',
    linkedin_url: profile.linkedin_url ?? '',
    portfolio_url: profile.portfolio_url ?? '',
  }
}

export function toProfilePayload(
  form: ProfileFormData,
): ProfileCreate {
  return {
    phone: form.phone.trim() || null,
    location: form.location.trim() || null,
    college: form.college.trim() || null,
    degree: form.degree.trim() || null,

    graduation_year: form.graduation_year
      ? Number(form.graduation_year)
      : null,

    skills: form.skills.length
      ? form.skills.join(', ')
      : null,

    bio: form.bio.trim() || null,
    github_url: form.github_url.trim() || null,
    linkedin_url: form.linkedin_url.trim() || null,
    portfolio_url: form.portfolio_url.trim() || null,
  }
}

export function getProfileCompletion(
  form: ProfileFormData,
): number {
  const fields = [
    form.phone.trim(),
    form.location.trim(),
    form.college.trim(),
    form.degree.trim(),
    form.graduation_year,
    form.skills.length > 0,
    form.bio.trim(),
    form.github_url.trim(),
    form.linkedin_url.trim(),
    form.portfolio_url.trim(),
  ]

  const completed = fields.filter(Boolean).length

  return Math.round((completed / fields.length) * 100)
}