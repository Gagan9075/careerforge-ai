import type { components } from '../../types/api.generated'


export type Application =
  components['schemas']['ApplicationResponse']


export type ApplicationCreate =
  components['schemas']['ApplicationCreate']


export type ApplicationUpdate =
  components['schemas']['ApplicationUpdate']


export const APPLICATION_STATUSES = [
  { value: 'applied', label: 'Applied' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer Received' },
  { value: 'accepted', label: 'Offer Accepted' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
] as const


export function getStatusLabel(status: string): string {

  return APPLICATION_STATUSES.find(
    (item) => item.value === status
  )?.label ?? status.replaceAll('_', ' ')

}


export function getStatusColor(status: string): string {

  switch (status) {

    case 'applied':
      return 'bg-blue-500/10 text-blue-400'

    case 'shortlisted':
      return 'bg-purple-500/10 text-purple-400'

    case 'interview':
      return 'bg-amber-500/10 text-amber-400'

    case 'offer':
    case 'accepted':
      return 'bg-emerald-500/10 text-emerald-400'

    case 'rejected':
      return 'bg-red-500/10 text-red-400'

    default:
      return 'bg-zinc-800 text-zinc-400'

  }

}
