import type { AnalysisResult } from '../src/types';

export const sample: AnalysisResult = {
  target_role: 'Frontend Engineer',
  overall_score: 54,
  skill_evidence: {
    React: 'Built reusable React components for the checkout page.',
    TypeScript: 'Reduced integration bugs by 20% with typed TypeScript clients.',
    CSS: 'Implemented a responsive checkout layout with CSS Grid.',
    Accessibility: '', Testing: 'Tools: Jest, React Testing Library',
  },
  reasoning: 'Sample assessment. The portfolio demonstrates reusable React components and typed API clients. The resume gives little detail about testing or keyboard navigation.',
  strengths: ['React', 'TypeScript', 'CSS'],
  missing_skills: ['Accessibility', 'Testing'],
  extracted_skills: ['React', 'TypeScript', 'CSS'],
  skill_scores: { React: 7, TypeScript: 10, CSS: 7, Accessibility: 0, Testing: 3 },
  skill_reasoning: {},
  detailed_weaknesses: [
    {
      skill: 'Accessibility', score: 0,
      detail: 'The checkout project mentions responsive design but omits assistive technology.',
      suggestions: ['Walk through checkout using only the keyboard.', 'Document how focus returns when a dialog closes.'],
      example: 'Added keyboard navigation and focus restoration to checkout dialogs.'
    },
    {
      skill: 'Testing', score: 3,
      detail: 'The project lists test tools without describing coverage.',
      suggestions: ['Write a regression test for a declined payment.', 'Describe which failure cases the test covers.'],
      example: 'Covered declined payments and retries with automated browser tests.'
    }
  ]
};
