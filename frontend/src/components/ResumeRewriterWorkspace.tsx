import React, { useState } from 'react';
import { 
  FileEdit, 
  Sparkles, 
  Download, 
  Copy, 
  Check, 
  AlertCircle
} from 'lucide-react';
import { api } from '../api';
import type { ImprovedResumeResult } from '../types';

interface ResumeRewriterWorkspaceProps {
  hasResume: boolean;
  targetRole: string;
  resumeFile: File | null;
}

export const ResumeRewriterWorkspace: React.FC<ResumeRewriterWorkspaceProps> = ({
  hasResume,
  targetRole,
  resumeFile
}) => {
  const [result, setResult] = useState<ImprovedResumeResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const data = await api.getImprovedResume(targetRole, '', undefined, resumeFile);
      setResult(data);
    } catch (err: any) {
      alert(`Error rewriting resume: ${err?.response?.data?.detail || err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.improved_resume);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (format: 'md' | 'txt') => {
    if (!result) return;
    const content = result.improved_resume;
    const mime = format === 'md' ? 'text/markdown' : 'text/plain';
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `improved_resume_${(targetRole || 'optimized').replace(/\s+/g, '_').toLowerCase()}.${format}`;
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
          Please upload and analyze a resume first to generate an ATS-optimized rewritten version.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      {/* Control Banner */}
      <div className="stripe-card-dark p-6 sm:p-8 border border-[#90AEAD]/25 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#90AEAD]/20">
          <div>
            <h2 className="text-2xl font-bold text-[#FBE9D0] flex items-center gap-2.5">
              <FileEdit className="w-6 h-6 text-[#E64833]" />
              ATS Executive Resume Rewriter
            </h2>
            <p className="text-xs text-[#90AEAD] mt-1">
              Transforms resume structure, injects target keywords, and optimizes achievement metrics for ATS scanners.
            </p>
          </div>
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E64833] via-[#874F41] to-[#244855] hover:from-[#f06c5b] hover:to-[#356171] text-[#FBE9D0] text-xs font-bold shadow-lg shadow-[#E64833]/25 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isLoading ? 'Rewriting Resume...' : 'Rewrite & Optimize Resume'}</span>
          </button>
        </div>

      </div>

      {/* Generated Resume Output */}
      {result && (
        <div className="stripe-card-dark p-6 sm:p-8 border border-[#90AEAD]/25 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#90AEAD]/20">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-[#90AEAD]" />
              <h3 className="text-lg font-bold text-[#FBE9D0]">
                ATS-Enhanced Resume ({result.target_role || 'Target Profile'})
              </h3>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleCopy}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#244855] hover:bg-[#356171] text-[#FBE9D0] text-xs font-semibold border border-[#90AEAD]/30 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#90AEAD]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Markdown'}</span>
              </button>

              <button
                onClick={() => handleDownload('txt')}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#244855] hover:bg-[#356171] text-[#FBE9D0] text-xs font-semibold border border-[#90AEAD]/30 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .txt</span>
              </button>

              <button
                onClick={() => handleDownload('md')}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#E64833]/20 hover:bg-[#E64833]/30 text-[#E64833] text-xs font-semibold border border-[#E64833]/30 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .md</span>
              </button>
            </div>
          </div>

          {/* Formatted Preview Box */}
          <div className="p-6 rounded-2xl bg-[#14242c] border border-[#90AEAD]/20 font-mono text-xs text-[#FBE9D0] leading-relaxed overflow-x-auto whitespace-pre-wrap max-h-[600px] select-text">
            {result.improved_resume}
          </div>
        </div>
      )}
    </div>
  );
};
