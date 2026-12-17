import axios from 'axios';
import type { 
  AnalysisResult, 
  InterviewQuestionsResult, 
  ImprovementResult, 
  ImprovedResumeResult 
} from './types';

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '/api' : 'https://recruitme-a7qp.onrender.com/api')
).replace(/\/$/, '');

async function withResumeRestore<T>(
  request: () => Promise<T>,
  resumeFile?: File | null,
  role?: string,
): Promise<T> {
  try {
    return await request();
  } catch (error: any) {
    const detail = error?.response?.data?.detail;
    if (resumeFile && error?.response?.status === 400 && detail?.includes('upload and analyze')) {
      await api.restoreResume(resumeFile, role);
      return request();
    }
    throw error;
  }
}

export const api = {
  async getRoles(): Promise<Record<string, string[]>> {
    const res = await axios.get(`${API_BASE}/roles`);
    return res.data.roles;
  },

  async analyzeResume(
    resumeFile: File,
    role?: string,
    customJdFile?: File,
    apiKey?: string
  ): Promise<AnalysisResult> {
    const formData = new FormData();
    formData.append('resume_file', resumeFile);
    if (role) formData.append('role', role);
    if (customJdFile) formData.append('custom_jd_file', customJdFile);
    if (apiKey) formData.append('api_key', apiKey);

    const res = await axios.post(`${API_BASE}/analyze`, formData);

    return res.data;
  },

  async restoreResume(file: File, role?: string): Promise<void> {
    const formData = new FormData();
    formData.append('resume_file', file);
    if (role) formData.append('role', role);
    await axios.post(`${API_BASE}/session/restore`, formData);
  },

  async askQuestion(question: string, apiKey?: string, resumeFile?: File | null, role?: string): Promise<string> {
    const request = () => axios.post(`${API_BASE}/qa`, { question }, {
      params: apiKey ? { api_key: apiKey } : {}
    });
    const res = await withResumeRestore(request, resumeFile, role);
    return res.data.answer;
  },

  async generateInterviewQuestions(
    questionTypes: string[],
    difficulty: string,
    numQuestions: number,
    apiKey?: string,
    resumeFile?: File | null,
    role?: string,
  ): Promise<InterviewQuestionsResult> {
    const request = () => axios.post(`${API_BASE}/interview-questions`, {
      question_types: questionTypes,
      difficulty,
      num_questions: numQuestions
    }, {
      params: apiKey ? { api_key: apiKey } : {}
    });
    const res = await withResumeRestore(request, resumeFile, role);
    return res.data;
  },

  async getResumeImprovements(
    improvementAreas: string[],
    targetRole?: string,
    apiKey?: string,
    resumeFile?: File | null,
  ): Promise<ImprovementResult> {
    const request = () => axios.post(`${API_BASE}/improve-resume`, {
      improvement_areas: improvementAreas,
      target_role: targetRole || ''
    }, {
      params: apiKey ? { api_key: apiKey } : {}
    });
    const res = await withResumeRestore(request, resumeFile, targetRole);
    return res.data;
  },

  async getImprovedResume(
    targetRole?: string,
    highlightSkills?: string,
    apiKey?: string,
    resumeFile?: File | null,
  ): Promise<ImprovedResumeResult> {
    const request = () => axios.post(`${API_BASE}/improved-resume`, {
      target_role: targetRole || '',
      highlight_skills: highlightSkills || ''
    }, {
      params: apiKey ? { api_key: apiKey } : {}
    });
    const res = await withResumeRestore(request, resumeFile, targetRole);
    return res.data;
  }
};
