const categories = [
  {
    label: 'Resume completeness',
    key: 'completeness_score',
    max: 20,
  },
  {
    label: 'Technical skills',
    key: 'skills_score',
    max: 20,
  },
  {
    label: 'Work experience',
    key: 'experience_score',
    max: 15,
  },
  {
    label: 'Projects',
    key: 'projects_score',
    max: 15,
  },
  {
    label: 'Education',
    key: 'education_score',
    max: 10,
  },
  {
    label: 'Certifications',
    key: 'certifications_score',
    max: 5,
  },
  {
    label: 'Structure',
    key: 'structure_score',
    max: 10,
  },
  {
    label: 'Contact information',
    key: 'contact_score',
    max: 5,
  },
] as const

type ScoreKey = typeof categories[number]['key']

export function getAtsCategories(
  analysis: Record<ScoreKey, number>,
) {
  return categories.map((category) => ({
    ...category,

    value: analysis[category.key],

    percentage: Math.round(
      (analysis[category.key] / category.max) * 100,
    ),
  }))
}

export function getScoreColor(score: number) {
  if (score >= 80) return '#10b981'

  if (score >= 60) return '#6366f1'

  if (score >= 40) return '#f59e0b'

  return '#ef4444'
}

export function getScoreLabel(score: number) {
  if (score >= 80) return 'Strong'

  if (score >= 60) return 'Good'

  if (score >= 40) return 'Fair'

  return 'Needs improvement'
}