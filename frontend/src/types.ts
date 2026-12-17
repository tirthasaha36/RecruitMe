export interface WeaknessDetail {
  skill: string;
  score: number;
  detail: string;
  suggestions: string[];
  example: string;
}

export interface AnalysisResult {
  resume_text?: string
  overall_score: number;
  skill_evidence: Record<string, string>;
  reasoning: string;
  skill_scores: Record<string, number>;
  skill_reasoning: Record<string, string>;
  strengths: string[];
  missing_skills: string[];
  detailed_weaknesses: WeaknessDetail[];
  extracted_skills: string[];
  target_role?: string;
}

export interface QuestionItem {
  type: string;
  question: string;
}

export interface InterviewQuestionsResult {
  questions: QuestionItem[];
  difficulty: string;
  markdown_content: string;
}

export interface AreaImprovement {
  description: string;
  specific: string[];
  before_after?: {
    before: string;
    after: string;
  };
}

export interface ImprovementResult {
  improvements: Record<string, AreaImprovement>;
  target_role: string;
  markdown_content: string;
}

export interface ImprovedResumeResult {
  improved_resume: string;
  target_role: string;
  markdown_content: string;
}

export type ActiveTab = 'review' | 'plan' | 'jobs' | 'ats' | 'library' | 'scan' | 'analysis' | 'qa' | 'interview' | 'improvement' | 'rewriter';
