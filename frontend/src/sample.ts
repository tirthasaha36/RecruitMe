import type { AnalysisResult } from './types';

export const sample: AnalysisResult = {
  target_role: 'Frontend Engineer',
  overall_score: 82,
  cutoff_score: 75,
  selected: true,
  reasoning: 'Sample assessment. The portfolio demonstrates reusable React components and typed API clients. The resume gives little detail about testing or keyboard navigation.',
  strengths: ['React', 'TypeScript', 'CSS'],
  missing_skills: ['Accessibility', 'Testing'],
  extracted_skills: ['React', 'TypeScript', 'CSS'],
  skill_scores: { React: 9, TypeScript: 9, CSS: 9, Accessibility: 5, Testing: 6 },
  skill_reasoning: {},
  detailed_weaknesses: [
    {
      skill: 'Accessibility', score: 5,
      detail: 'The checkout project mentions responsive design but omits assistive technology.',
      suggestions: ['Walk through checkout using only the keyboard.', 'Document how focus returns when a dialog closes.'],
      example: 'Added keyboard navigation and focus restoration to checkout dialogs.'
    },
    {
      skill: 'Testing', score: 6,
      detail: 'The project lists test tools without describing coverage.',
      suggestions: ['Write a regression test for a declined payment.', 'Describe which failure cases the test covers.'],
      example: 'Covered declined payments and retries with automated browser tests.'
    }
  ]
};
