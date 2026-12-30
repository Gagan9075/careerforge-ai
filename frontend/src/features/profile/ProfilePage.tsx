import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'

import {
  UserRound,
  GraduationCap,
  Globe,
  FileText,
  Save,
  LoaderCircle,
  AlertCircle,
  RotateCcw,
} from 'lucide-react'

import { toast } from 'sonner'

import { useAuthStore } from '../../stores/auth.store'
import { getApiError } from '../../lib/api-error'

import { profileService } from './profile.service'

import {
  emptyProfileForm,
  toProfileForm,
  toProfilePayload,
  getProfileCompletion,
} from './types'

import type {
  Profile,
  ProfileFormData,
} from './types'

import ProfileHeader from './components/ProfileHeader'
import ProfileField from './components/ProfileField'
import SkillsEditor from './components/SkillsEditor'


function Section({
  title,
  description,
  icon,
  children,
}: {
  title: string
  description: string
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <section className="space-y-6 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">

      <div className="flex items-center gap-3">

        <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
          {icon}
        </div>

        <div>
          <h2 className="font-semibold">{title}</h2>

          <p className="text-sm text-zinc-500">
            {description}
          </p>
        </div>

      </div>

      {children}

    </section>
  )
}


function ProfileEditor({
  profile,
  userId,
  fullName,
  email,
}: {
  profile: Profile | null
  userId: string
  fullName: string
  email: string
}) {
  const queryClient = useQueryClient()

  const [savedProfile, setSavedProfile] =
    useState<Profile | null>(profile)

  const [form, setForm] = useState<ProfileFormData>(
    () => profile
      ? toProfileForm(profile)
      : { ...emptyProfileForm, skills: [] },
  )

  const savedForm = savedProfile
    ? toProfileForm(savedProfile)
    : emptyProfileForm

  const isDirty =
    JSON.stringify(form) !== JSON.stringify(savedForm)

  const completion = getProfileCompletion(form)

  function updateField<K extends keyof ProfileFormData>(
    field: K,
    value: ProfileFormData[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const mutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      const payload = toProfilePayload(data)

      return savedProfile
        ? profileService.updateProfile(payload)
        : profileService.createProfile(payload)
    },

    onSuccess: (data) => {
      setSavedProfile(data)
      setForm(toProfileForm(data))

      queryClient.setQueryData(
        ['profile', userId],
        data,
      )

      void queryClient.invalidateQueries({
        queryKey: ['dashboard', userId],
      })

      toast.success('Profile saved successfully')
    },

    onError: (error) => {
      toast.error(getApiError(error))
    },
  })

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (mutation.isPending) return

    const urls = [
      form.github_url,
      form.linkedin_url,
      form.portfolio_url,
    ]

    for (const value of urls) {
      if (!value.trim()) continue

      try {
        const url = new URL(value.trim())

        if (!['http:', 'https:'].includes(url.protocol)) {
          throw new Error('Invalid URL protocol')
        }

        if (url.href.length > 255) {
          throw new Error('URL too long')
        }

      } catch {
        toast.error(
          'Enter valid HTTP or HTTPS links of up to 255 characters.',
        )
        return
      }
    }

    mutation.mutate(form)
  }

  function resetForm() {
    setForm(
      savedProfile
        ? toProfileForm(savedProfile)
        : { ...emptyProfileForm, skills: [] },
    )

    toast.info('Unsaved changes discarded')
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      <div>

        <h1 className="text-3xl font-bold">
          My Profile
        </h1>

        <p className="mt-2 text-zinc-400">
          Manage your professional identity and career information.
        </p>

      </div>

      <ProfileHeader
        fullName={fullName}
        email={email}
        location={form.location}
        degree={form.degree}
        completion={completion}
      />

      {!savedProfile && (
        <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 text-sm text-indigo-300">
          Welcome! Complete your profile below to get started.
        </div>
      )}

      <form onSubmit={handleSubmit}>

        <fieldset
          disabled={mutation.isPending}
          className="min-w-0 space-y-6"
        >

          <div className="grid gap-6 xl:grid-cols-2">

            <Section
              title="Personal information"
              description="Your basic contact information"
              icon={<UserRound size={22} />}
            >

              <div className="grid gap-5 sm:grid-cols-2">

                <ProfileField
                  label="Full name"
                  name="full-name"
                  value={fullName}
                  readOnly
                />

                <ProfileField
                  label="Email address"
                  name="email"
                  value={email}
                  type="email"
                  readOnly
                />

                <ProfileField
                  label="Phone number"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  maxLength={20}
                  placeholder="+91 XXXXX XXXXX"
                  onChange={(value) =>
                    updateField('phone', value)
                  }
                />

                <ProfileField
                  label="Location"
                  name="location"
                  value={form.location}
                  maxLength={150}
                  placeholder="Bengaluru, India"
                  onChange={(value) =>
                    updateField('location', value)
                  }
                />

              </div>

            </Section>

            <Section
              title="Education"
              description="Your academic background"
              icon={<GraduationCap size={22} />}
            >

              <ProfileField
                label="College / University"
                name="college"
                value={form.college}
                maxLength={200}
                placeholder="Enter your institution"
                onChange={(value) =>
                  updateField('college', value)
                }
              />

              <div className="grid gap-5 sm:grid-cols-2">

                <ProfileField
                  label="Degree"
                  name="degree"
                  value={form.degree}
                  maxLength={100}
                  placeholder="B.E. Computer Science"
                  onChange={(value) =>
                    updateField('degree', value)
                  }
                />

                <ProfileField
                  label="Graduation year"
                  name="graduation-year"
                  type="number"
                  min={2000}
                  max={2100}
                  value={form.graduation_year}
                  placeholder="2027"
                  onChange={(value) =>
                    updateField('graduation_year', value)
                  }
                />

              </div>

            </Section>

          </div>

          <Section
            title="Professional summary"
            description="Introduce yourself to potential employers"
            icon={<FileText size={22} />}
          >

            <label htmlFor="bio" className="sr-only">
              Professional summary
            </label>

            <textarea
              id="bio"
              value={form.bio}
              rows={5}
              maxLength={3000}
              onChange={(event) =>
                updateField('bio', event.target.value)
              }
              placeholder="Describe your background, technical interests, achievements and career goals..."
              className="w-full resize-y rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-sm leading-relaxed outline-none focus:border-indigo-500"
            />

            <p className="text-right text-xs text-zinc-500">
              {form.bio.length}/3000 characters
            </p>

          </Section>

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">

            <SkillsEditor
              skills={form.skills}
              onChange={(skills) =>
                updateField('skills', skills)
              }
            />

          </section>

          <Section
            title="Professional links"
            description="Connect your professional presence"
            icon={<Globe size={22} />}
          >

            <div className="grid gap-5 lg:grid-cols-3">

              <ProfileField
                label="GitHub profile"
                name="github"
                type="url"
                value={form.github_url}
                maxLength={255}
                placeholder="https://github.com/username"
                onChange={(value) =>
                  updateField('github_url', value)
                }
              />

              <ProfileField
                label="LinkedIn profile"
                name="linkedin"
                type="url"
                value={form.linkedin_url}
                maxLength={255}
                placeholder="https://linkedin.com/in/username"
                onChange={(value) =>
                  updateField('linkedin_url', value)
                }
              />

              <ProfileField
                label="Portfolio website"
                name="portfolio"
                type="url"
                value={form.portfolio_url}
                maxLength={255}
                placeholder="https://yourportfolio.com"
                onChange={(value) =>
                  updateField('portfolio_url', value)
                }
              />

            </div>

          </Section>

          <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950/95 p-4 backdrop-blur">

            <p className={`text-sm ${
              isDirty
                ? 'text-amber-400'
                : 'text-zinc-500'
            }`}>

              {isDirty
                ? 'You have unsaved changes'
                : savedProfile
                  ? 'All changes saved'
                  : 'Your profile has not been created yet'}

            </p>

            <div className="flex flex-wrap gap-3">

              <button
                type="button"
                disabled={!isDirty || mutation.isPending}
                onClick={resetForm}
                className="flex items-center gap-2 rounded-xl border border-zinc-800 px-4 py-3 text-sm font-medium hover:bg-zinc-900 disabled:opacity-40"
              >
                <RotateCcw size={16} />
                Discard
              </button>

              <button
                type="submit"
                disabled={
                  mutation.isPending ||
                  (!!savedProfile && !isDirty)
                }
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold transition hover:bg-indigo-500 disabled:opacity-50"
              >

                {mutation.isPending ? (
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <Save size={18} />
                )}

                {mutation.isPending
                  ? 'Saving...'
                  : savedProfile
                    ? 'Save changes'
                    : 'Create profile'}

              </button>

            </div>

          </div>

        </fieldset>

      </form>

    </div>
  )
}


export default function ProfilePage() {
  const user = useAuthStore((state) => state.user)

  const profileQuery = useQuery({
    queryKey: ['profile', user?.id],

    queryFn: () => profileService.getMyProfile(),

    enabled: !!user?.id,

    retry: false,

    staleTime: 30_000,
  })

  if (!user || profileQuery.isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">

        <div className="space-y-4 text-center">

          <LoaderCircle
            size={32}
            className="mx-auto animate-spin text-indigo-400"
          />

          <p className="text-sm text-zinc-400">
            Loading your profile...
          </p>

        </div>

      </div>
    )
  }

  if (profileQuery.isError) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 text-center">

        <AlertCircle
          size={35}
          className="mx-auto mb-4 text-red-400"
        />

        <h2 className="text-xl font-semibold">
          Unable to load profile
        </h2>

        <p className="mt-3 text-sm text-zinc-400">
          {getApiError(profileQuery.error)}
        </p>

        <button
          type="button"
          onClick={() => void profileQuery.refetch()}
          className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium hover:bg-indigo-500"
        >
          Try again
        </button>

      </div>
    )
  }

  return (
    <ProfileEditor
      key={user.id}
      profile={profileQuery.data ?? null}
      userId={user.id}
      fullName={user.full_name}
      email={user.email}
    />
  )
}