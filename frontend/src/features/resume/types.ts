import type { components } from '../../types/api.generated'

export type Resume =
  components['schemas']['ResumeResponse']

export type ResumeCreate =
  components['schemas']['ResumeCreate']

export type ResumeUpdate =
  components['schemas']['ResumeUpdate']

export type ResumeUploadResponse =
  components['schemas']['ResumeUploadResponse']

export interface ResumeFormData {
  title: string
  name: string
  email: string
  phone: string
  location: string
  summary: string
  skills: string
  experience: string
  education: string
  projects: string
  certifications: string
}

export const emptyResumeForm: ResumeFormData = {
  title: '',
  name: '',
  email: '',
  phone: '',
  location: '',
  summary: '',
  skills: '',
  experience: '',
  education: '',
  projects: '',
  certifications: '',
}

export function toResumeForm(
  resume: Resume,
): ResumeFormData {
  return {
    title: resume.title ?? '',
    name: resume.name ?? '',
    email: resume.email ?? '',
    phone: resume.phone ?? '',
    location: resume.location ?? '',
    summary: resume.summary ?? '',
    skills: resume.skills ?? '',
    experience: resume.experience ?? '',
    education: resume.education ?? '',
    projects: resume.projects ?? '',
    certifications: resume.certifications ?? '',
  }
}

export function toResumePayload(
  form: ResumeFormData,
): ResumeCreate {
  return {
    title: form.title.trim(),
    name: form.name.trim() || null,
    email: form.email.trim() || null,
    phone: form.phone.trim() || null,
    location: form.location.trim() || null,
    summary: form.summary.trim() || null,
    skills: form.skills.trim() || null,
    experience: form.experience.trim() || null,
    education: form.education.trim() || null,
    projects: form.projects.trim() || null,
    certifications: form.certifications.trim() || null,
  }
}

export function getResumeCompletion(
  form: ResumeFormData,
): number {
  const fields = Object.values(form)

  const completed = fields.filter(
    (value) => value.trim().length > 0,
  ).length

  return Math.round(
    (completed / fields.length) * 100,
  )
}