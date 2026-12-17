import React, { useState } from 'react';
import { 
  TrendingUp, 
  Sparkles, 
  Download, 
  CheckCircle2, 
  AlertCircle
} from 'lucide-react';
import { api } from '../api';
import type { ImprovementResult } from '../types';

interface ImprovementWorkspaceProps {
  hasResume: boolean;
  targetRole: string;
  resumeFile: File | null;
}

export const ImprovementWorkspace: React.FC<ImprovementWorkspaceProps> = ({
  hasResume,
  targetRole,
  resumeFile
}) => {
  const [selectedAreas, setSelectedAreas] = useState<string[]>([
    'Skills Highlighting',
    'Experience Content',
    'Achievements'
  ]);
  const [customRole, setCustomRole] = useState(targetRole || '');
  const [result, setResult] = useState<ImprovementResult | null>(null);
  const [error,fail]=useState('');
  const [isLoading, setIsLoading] = useState(false);

  const availableAreas = [
    'Skills Highlighting',
    'Experience Content',
    'Format & Layout',
    'Projects',
    'Achievements',
    'Overall Structure',
    'Education & Certifications'
  ];

  const toggleArea = (area: string) => {
    if (selectedAreas.includes(area)) {
      if (selectedAreas.length > 1) {
        setSelectedAreas(selectedAreas.filter(a => a !== area));
      }
    } else {
      setSelectedAreas([...selectedAreas, area]);
    }
  };

  const handleGenerate = async () => {
    if (isLoading) return;
    fail('');
    setIsLoading(true);
    try {
      const data = await api.getResumeImprovements(selectedAreas, customRole || targetRole, resumeFile);
      setResult(data);
    } catch (err: any) {
      fail(`Error generating improvements: ${err?.response?.data?.detail || err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([result.markdown_content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resume_improvements_${(customRole || 'role').replace(/\s+/g, '_').toLowerCase()}.md`;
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
          Please upload and analyze a resume first to generate targeted improvement strategies and diffs.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      {error&&<p role="alert">{error}</p>}
      {/* Control Banner */}
      <div className="stripe-card-dark p-6 sm:p-8 border border-[#90AEAD]/25 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#90AEAD]/20">
          <div>
            <h2 className="text-2xl font-bold text-[#FBE9D0] flex items-center gap-2.5">
              <TrendingUp className="w-6 h-6 text-[#E64833]" />
              Strategic Resume Suggestions & Diffs
            </h2>
            <p className="text-xs text-[#90AEAD] mt-1">
              Elevate passive task descriptions into quantified, high-impact achievements with Before & After comparisons.
            </p>
          </div>
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E64833] via-[#874F41] to-[#244855] hover:from-[#f06c5b] hover:to-[#356171] text-[#FBE9D0] text-xs font-bold shadow-lg shadow-[#E64833]/25 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isLoading ? 'Analyzing Resume...' : 'Generate Recommendations'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Target Role */}
          <div>
            <label className="block text-xs font-bold text-[#90AEAD] uppercase tracking-wider mb-1.5">
              Target Position / Company
            </label>
            <input
              type="text"
              value={customRole}
              onChange={(e) => setCustomRole(e.target.value)}
              placeholder="e.g. Senior Backend Engineer"
              className="w-full px-4 py-2.5 rounded-xl bg-[#14242c] border border-[#90AEAD]/30 text-[#FBE9D0] text-sm focus:outline-none focus:ring-2 focus:ring-[#E64833]"
            />
          </div>

          {/* Focus Areas Chips */}
          <div className="md:col-span-2 space-y-2">
            <label className="block text-xs font-bold text-[#90AEAD] uppercase tracking-wider">
              Focus Improvement Areas
            </label>
            <div className="flex flex-wrap gap-2">
              {availableAreas.map((area) => {
                const isSelected = selectedAreas.includes(area);
                return (
                  <button
                    key={area}
                    type="button"
                    onClick={() => toggleArea(area)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                      isSelected
                        ? 'bg-[#E64833]/20 text-[#E64833] border-[#E64833] shadow-sm shadow-[#E64833]/20'
                        : 'bg-[#14242c] text-[#90AEAD] border-[#90AEAD]/20 hover:border-[#90AEAD]/40'
                    }`}
                  >
                    {area}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#FBE9D0] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#90AEAD]" />
              Strategic Recommendations ({Object.keys(result.improvements).length} Sections)
            </h3>
            <button
              onClick={handleDownload}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-[#244855] hover:bg-[#356171] text-[#FBE9D0] text-xs font-semibold border border-[#90AEAD]/30 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#90AEAD]" />
              <span>Download Report (.md)</span>
            </button>
          </div>

          <div className="space-y-6">
            {Object.entries(result.improvements).map(([area, data]) => (
              <div
                key={area}
                className="stripe-card-dark p-6 border border-[#90AEAD]/25 rounded-3xl space-y-4"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#90AEAD]/20">
                  <h4 className="text-base font-bold text-[#FBE9D0] flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E64833]" />
                    {area}
                  </h4>
                  <span className="text-xs text-[#E64833] font-semibold bg-[#E64833]/15 px-2.5 py-1 rounded-full border border-[#E64833]/30">
                    High Impact Action
                  </span>
                </div>

                <p className="text-sm text-[#FBE9D0]/90 leading-relaxed">
                  {data.description}
                </p>

                {/* Specific suggestions */}
                {data.specific && data.specific.length > 0 && (
                  <div className="p-4 rounded-2xl bg-[#14242c] border border-[#90AEAD]/20 space-y-2">
                    <strong className="text-xs uppercase tracking-wider text-[#90AEAD] block mb-1">
                      Action Items:
                    </strong>
                    <ul className="space-y-1.5 list-disc pl-4 text-xs text-[#FBE9D0]/85">
                      {data.specific.map((sugg, i) => (
                        <li key={i}>{sugg}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Before / After Comparison */}
                {data.before_after && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    {/* Before Card */}
                    <div className="p-4 rounded-2xl bg-[#874F41]/25 border border-[#874F41]/40 space-y-2">
                      <div className="flex items-center space-x-1.5 text-[#E64833] text-xs font-bold uppercase tracking-wider">
                        <span>❌ Original / Passive Format</span>
                      </div>
                      <p className="text-xs text-[#FBE9D0]/90 font-mono leading-relaxed bg-[#14242c]/70 p-3 rounded-xl border border-[#874F41]/30">
                        {data.before_after.before}
                      </p>
                    </div>

                    {/* After Card */}
                    <div className="p-4 rounded-2xl bg-[#244855]/70 border border-[#90AEAD]/40 space-y-2">
                      <div className="flex items-center space-x-1.5 text-[#90AEAD] text-xs font-bold uppercase tracking-wider">
                        <span>✨ Optimized (Quantified Metric Style)</span>
                      </div>
                      <p className="text-xs text-[#FBE9D0] font-mono leading-relaxed bg-[#14242c]/70 p-3 rounded-xl border border-[#90AEAD]/30">
                        {data.before_after.after}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
