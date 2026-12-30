import axios from 'axios'

import api from '../../api/client'

import type { components } from '../../types/api.generated'

export type AIAnalysis =
  components['schemas']['ResumeAnalysisResponse']

export type ATSAnalysis =
  components['schemas']['ATSScoreResponse']

export type AnalysisMode = 'ai' | 'ats'

export type AnalysisResult =
  | { kind: 'ai'; data: AIAnalysis }
  | { kind: 'ats'; data: ATSAnalysis }

export const analysisService = {

  async getAnalysis(
    mode: AnalysisMode,
  ): Promise<AnalysisResult | null> {

    try {

      if (mode === 'ai') {
        const response = await api.get<AIAnalysis>(
          '/ai/resume-analysis/me',
        )

        return {
          kind: 'ai',
          data: response.data,
        }
      }

      const response = await api.get<ATSAnalysis>(
        '/ats/me',
      )

      return {
        kind: 'ats',
        data: response.data,
      }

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

  async generateAnalysis(
    mode: AnalysisMode,
    resumeId: string,
  ): Promise<AnalysisResult> {

    if (mode === 'ai') {

      const response = await api.post<AIAnalysis>(
        '/ai/analyze-resume',
        {
          resume_id: resumeId,
        },
        {
          timeout: 150000,
        },
      )

      return {
        kind: 'ai',
        data: response.data,
      }
    }

    const response = await api.post<ATSAnalysis>(
      '/ats/analyze',
    )

    return {
      kind: 'ats',
      data: response.data,
    }
  },
}