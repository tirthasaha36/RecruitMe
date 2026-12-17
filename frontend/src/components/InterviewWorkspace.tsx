import React, { useState } from 'react';
import { 
  Mic, 
  Sparkles, 
  Download, 
  Code, 
  CheckCircle2, 
  Copy, 
  Check,
  AlertCircle
} from 'lucide-react';
import { api } from '../api';
import type { InterviewQuestionsResult } from '../types';

import {Practice} from './Practice'
import type {Scan} from '../library'

interface InterviewWorkspaceProps {
  scan:Scan;
  save:(s:Scan)=>void;
  hasResume: boolean;
  resumeFile: File | null;
  role: string;
}

export const InterviewWorkspace: React.FC<InterviewWorkspaceProps> = ({ hasResume, resumeFile, role, scan, save }) => {
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['Technical', 'Coding', 'Behavioral']);
  const [difficulty, setDifficulty] = useState<string>('Medium');
  const [numQuestions, setNumQuestions] = useState<number>(3);
  const [result, setResult] = useState<InterviewQuestionsResult | null>(null);
  const [error,fail]=useState('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const availableTypes = ['Basic', 'HR', 'Technical', 'Experience', 'Scenario', 'Coding', 'Behavioral'];

  const toggleType = (type: string) => {
    if (selectedTypes.includes(type)) {
      if (selectedTypes.length > 1) {
        setSelectedTypes(selectedTypes.filter(t => t !== type));
      }
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  const handleGenerate = async () => {
    if (isLoading) return;
    fail('');
    setIsLoading(true);
    try {
      const data = await api.generateInterviewQuestions(selectedTypes, difficulty, numQuestions, resumeFile, role);
      setResult(data);
    } catch (err: any) {
      fail(`Error generating questions: ${err?.response?.data?.detail || err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyQuestion = (idx: number, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([result.markdown_content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview_questions_${difficulty.toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!hasResume) {
    return (
      <div className="text-center py-20 px-4 bg-[#162b33]/60 rounded-3xl border border-[#90AEAD]/20 backdrop-blur-xl">
        <div className="w-16 h-16 rounded-2xl bg-[#E64833]/15 text-[#E64833] flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-[#FBE9D0] mb-2">Resume Not Loaded</h3>
        <p className="text-[#90AEAD] max-w-md mx-auto text-sm">
          Please upload and analyze a resume first to generate tailored interview questions.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      {error&&<p role="alert">{error}</p>}
      {/* Control Card */}
      <div className="stripe-card-dark p-6 sm:p-8 border border-[#90AEAD]/25 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#90AEAD]/20">
          <div>
            <h2 className="text-2xl font-bold text-[#FBE9D0] flex items-center gap-2.5">
              <Mic className="w-6 h-6 text-[#E64833]" />
              Interview setup
            </h2>
            <p className="text-xs text-[#90AEAD] mt-1">
              AI crafts targeted questions assessing candidate strengths, weaknesses, and role requirements.
            </p>
          </div>
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E64833] via-[#874F41] to-[#244855] hover:from-[#f06c5b] hover:to-[#356171] text-[#FBE9D0] text-xs font-bold shadow-lg shadow-[#E64833]/25 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isLoading ? 'Generating Questions...' : 'Generate Questions'}</span>
          </button>
        </div>

        {/* Configuration Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Question Types */}
          <div className="space-y-2 md:col-span-2">
            <label className="block text-xs font-bold text-[#90AEAD] uppercase tracking-wider">
              Question Categories
            </label>
            <div className="flex flex-wrap gap-2">
              {availableTypes.map((type) => {
                const isSelected = selectedTypes.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleType(type)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                      isSelected
                        ? 'bg-[#E64833]/20 text-[#E64833] border-[#E64833] shadow-sm shadow-[#E64833]/20'
                        : 'bg-[#14242c]/90 text-[#90AEAD] border-[#90AEAD]/20 hover:border-[#90AEAD]/40'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty & Count */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#90AEAD] uppercase tracking-wider mb-1.5">
                Difficulty Level
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Easy', 'Medium', 'Hard'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`py-1.5 text-xs font-semibold rounded-xl border transition-all ${
                      difficulty === d
                        ? 'bg-gradient-to-r from-[#E64833] to-[#874F41] text-[#FBE9D0] border-[#E64833] shadow-md shadow-[#E64833]/25'
                        : 'bg-[#14242c] text-[#90AEAD] border-[#90AEAD]/20 hover:border-[#90AEAD]/40'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-[#90AEAD] mb-1">
                <span>Number of Questions</span>
                <span className="text-[#FBE9D0]">{numQuestions}</span>
              </div>
              <input
                type="range"
                min="1"
                max="6"
                value={numQuestions}
                onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                className="w-full h-1.5 bg-[#14242c] rounded-lg appearance-none cursor-pointer accent-[#E64833]"
              />
            </div>
          </div>

        </div>
      </div>

      {(result || scan.practice?.length) ? <Practice key={result?.markdown_content} scan={scan} save={save} questions={result?.questions??[]}/> : null}
      {/* Generated Questions List */}
      {result && (
        result.questions.length > 0 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#FBE9D0] flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#90AEAD]" />
                Generated {result.difficulty} Questions ({result.questions.length})
              </h3>
              <button
                onClick={handleDownload}
                className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-[#244855] hover:bg-[#356171] text-[#FBE9D0] text-xs font-semibold border border-[#90AEAD]/30 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#90AEAD]" />
                <span>Download Questions (.md)</span>
              </button>
            </div>

            <div className="space-y-4">
              {result.questions.map((q, idx) => {
                const isCoding = q.type.toLowerCase().includes('coding');
                return (
                  <div
                    key={idx}
                    className="stripe-card-dark p-6 border border-[#90AEAD]/25 rounded-2xl relative group"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-[#E64833]/15 text-[#E64833] border border-[#E64833]/30">
                        {idx + 1}. {q.type} Question
                      </span>
                      <button
                        onClick={() => handleCopyQuestion(idx, q.question)}
                        className="p-1.5 rounded-lg bg-[#244855] hover:bg-[#356171] text-[#90AEAD] hover:text-[#FBE9D0] transition-colors"
                        title="Copy question"
                      >
                        {copiedIndex === idx ? <Check className="w-4 h-4 text-[#90AEAD]" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>

                    <p className="text-[#FBE9D0] text-sm font-medium leading-relaxed mb-3">
                      {q.question}
                    </p>

                    {isCoding && (
                      <div className="mt-3 rounded-xl bg-[#14242c] border border-[#90AEAD]/20 p-4">
                        <div className="flex items-center justify-between text-xs text-[#90AEAD] mb-2">
                          <span className="flex items-center gap-1.5 font-mono text-[11px] text-[#FBE9D0]">
                            <Code className="w-3.5 h-3.5 text-[#E64833]" /> solution_template.py
                          </span>
                          <span className="text-[10px] text-[#90AEAD]">Coding Problem Workspace</span>
                        </div>
                        <pre className="font-mono text-xs text-[#90AEAD] leading-relaxed overflow-x-auto">
                          <code>{`def solve(input_data):\n    # Implement optimal solution\n    pass\n\n# Complexity: O(N) Time | O(1) Space`}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#90AEAD]/20 bg-[#162b33]/60 p-6 text-center text-sm text-[#90AEAD]">
            No questions were generated for this configuration. Try a different category mix or difficulty level.
          </div>
        )
      )}
    </div>
  );
};
