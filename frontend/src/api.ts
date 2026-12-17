import type { Feedback } from './library'
import axios from 'axios'
import type {
  AnalysisResult,
  InterviewQuestionsResult,
  ImprovementResult,
  ImprovedResumeResult,
} from './types'

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

const criteria = new WeakMap<File, string[]>()
const sessions = new WeakMap<File, string>()

function sessionConfig(file?: File | null) {
  return { headers: { 'X-Resume-Session': file ? sessions.get(file) : undefined } }
}

async function withResumeRestore<T>(
  request: () => Promise<T>,
  resumeFile?: File | null,
  role?: string,
): Promise<T> {
  try {
    return await request()
  } catch (error: any) {
    const detail = error?.response?.data?.detail
    if (resumeFile && error?.response?.status === 400 && detail?.includes('upload and analyze')) {
      await api.restoreResume(resumeFile, role)
      return request()
    }
    throw error
  }
}

export const api = {
  remember(file: File, result: AnalysisResult) {
    criteria.set(file, result.extracted_skills)
  },
  async getRoles(): Promise<Record<string, string[]>> {
    const res = await axios.get(`${API_BASE}/roles`)
    return res.data.roles
  },

  async analyzeResume(
    resumeFile: File,
    role?: string,
    customJdFile?: File,
    rubric?: string[],
  ): Promise<AnalysisResult> {
    const formData = new FormData()
    formData.append('resume_file', resumeFile)
    if (role) formData.append('role', role)
    rubric?.forEach((skill) => formData.append('criteria', skill))
    if (customJdFile) formData.append('custom_jd_file', customJdFile)

    const res = await axios.post(`${API_BASE}/analyze`, formData)

    criteria.set(resumeFile, res.data.extracted_skills)
    sessions.set(resumeFile, res.headers['x-resume-session'])
    return res.data
  },

  async restoreResume(file: File, role?: string): Promise<void> {
    const formData = new FormData()
    formData.append('resume_file', file)
    criteria.get(file)?.forEach((skill) => formData.append('criteria', skill))
    if (role) formData.append('role', role)
    const res = await axios.post(`${API_BASE}/session/restore`, formData)
    sessions.set(file, res.headers['x-resume-session'])
  },

  async practice(file: File, role: string, question: string, answer: string): Promise<Feedback> {
    const request = () => axios.post(API_BASE + '/practice', { question, answer }, sessionConfig(file))
    return (await withResumeRestore(request, file, role)).data
  },

  async askQuestion(question: string, resumeFile?: File | null, role?: string): Promise<string> {
    const request = () => axios.post(`${API_BASE}/qa`, { question }, sessionConfig(resumeFile))
    const res = await withResumeRestore(request, resumeFile, role)
    return res.data.answer
  },

  async generateInterviewQuestions(
    questionTypes: string[],
    difficulty: string,
    numQuestions: number,
    resumeFile?: File | null,
    role?: string,
  ): Promise<InterviewQuestionsResult> {
    const request = () =>
      axios.post(
        `${API_BASE}/interview-questions`,
        {
          question_types: questionTypes,
          difficulty,
          num_questions: numQuestions,
        },
        sessionConfig(resumeFile),
      )
    const res = await withResumeRestore(request, resumeFile, role)
    return res.data
  },

  async getResumeImprovements(
    improvementAreas: string[],
    targetRole?: string,
    resumeFile?: File | null,
  ): Promise<ImprovementResult> {
    const request = () =>
      axios.post(
        `${API_BASE}/improve-resume`,
        {
          improvement_areas: improvementAreas,
          target_role: targetRole || '',
        },
        sessionConfig(resumeFile),
      )
    const res = await withResumeRestore(request, resumeFile, targetRole)
    return res.data
  },

  async getImprovedResume(
    targetRole?: string,
    highlightSkills?: string,
    resumeFile?: File | null,
  ): Promise<ImprovedResumeResult> {
    const request = () =>
      axios.post(
        `${API_BASE}/improved-resume`,
        {
          target_role: targetRole || '',
          highlight_skills: highlightSkills || '',
        },
        sessionConfig(resumeFile),
      )
    const res = await withResumeRestore(request, resumeFile, targetRole)
    return res.data
  },
}
