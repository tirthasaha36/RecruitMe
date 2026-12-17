import React, { useRef } from 'react';
import { 
  ArrowRight, 
  UploadCloud, 
  Zap, 
  ShieldCheck, 
  Cpu
} from 'lucide-react';
import { ScoreGauge } from './ScoreGauge';
import type { AnalysisResult } from '../types';

interface HeroSectionProps {
  onFileSelected: (file: File) => void;
  onUploadAttempt: () => boolean;
  analysisResult: AnalysisResult | null;
  isLoading: boolean;
  selectedRole: string;
  customRole: string;
  onRoleChange: (role: string) => void;
  onCustomRoleChange: (role: string) => void;
  rolesList: string[];
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onFileSelected,
  onUploadAttempt,
  analysisResult,
  isLoading,
  selectedRole,
  customRole,
  onRoleChange,
  onCustomRoleChange,
  rolesList
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!onUploadAttempt()) {
      e.target.value = '';
      return;
    }

    if (e.target.files && e.target.files[0]) {
      onFileSelected(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (!onUploadAttempt()) {
      return;
    }

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelected(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="relative overflow-hidden pt-8 pb-16 lg:pt-12 lg:pb-24 bg-grid-pattern">
      {/* Background Mesh Gradient Glows with Petrol & Coral Palette */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[400px] bg-gradient-to-tr from-[#244855]/60 via-[#E64833]/25 to-[#874F41]/30 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-1/3 right-10 w-[500px] h-[350px] bg-gradient-to-bl from-[#90AEAD]/30 via-[#E64833]/20 to-[#244855]/60 blur-[120px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Hero Text & Interactive Upload Pill */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Bold Stripe Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#FBE9D0] leading-[1.1]">
              Recruitment <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#E64833] via-[#FBE9D0] to-[#90AEAD]">
                infrastructure
              </span> <br />
              to scale your hiring
            </h1>

            {/* Subtext */}
            <p className="text-base sm:text-lg text-[#90AEAD] max-w-xl font-normal leading-relaxed">
              Instantly evaluate candidate technical proficiency across standard industry benchmarks, generate tailored interview loops, and optimize resumes for ATS compatibility in seconds.
            </p>

            {/* Role Selector & Quick Upload Bar */}
            <div className="pt-2 max-w-lg space-y-4">
              
              {/* Role Dropdown */}
              <div>
                <label className="block text-xs font-semibold text-[#90AEAD] uppercase tracking-wider mb-1.5">
                  Select Target Role
                </label>
                <select
                  value={selectedRole}
                  onChange={(e) => onRoleChange(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#162b33] border border-[#90AEAD]/30 text-[#FBE9D0] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#E64833] focus:border-transparent transition-all shadow-inner"
                >
                  {rolesList.map((role) => (
                    <option key={role} value={role} className="bg-[#162b33] text-[#FBE9D0]">
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#90AEAD] uppercase tracking-wider mb-1.5">
                  Or Enter Your Own Job Role
                </label>
                <input
                  type="text"
                  value={customRole}
                  onChange={(e) => onCustomRoleChange(e.target.value)}
                  placeholder="e.g. Senior Full Stack Engineer"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#162b33] border border-[#90AEAD]/30 text-[#FBE9D0] text-sm font-medium placeholder:text-[#90AEAD]/70 focus:outline-none focus:ring-2 focus:ring-[#E64833] focus:border-transparent transition-all shadow-inner"
                />
                {customRole.trim() && (
                  <p className="mt-2 text-[11px] text-[#90AEAD]">
                    Analyzing resume for: <span className="text-[#FBE9D0] font-medium">{customRole.trim()}</span>
                  </p>
                )}
              </div>

              {/* Upload Drop Pill */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => {
                  if (onUploadAttempt()) {
                    fileInputRef.current?.click();
                  }
                }}
                className="relative flex items-center justify-between p-2 pl-4 rounded-2xl bg-[#162b33]/90 border-2 border-dashed border-[#90AEAD]/40 hover:border-[#E64833] cursor-pointer shadow-xl backdrop-blur-md transition-all group hover:bg-[#1a343e]"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.txt"
                  className="hidden"
                  onChange={handleFileChange}
                />
                
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E64833]/15 text-[#E64833] flex items-center justify-center group-hover:scale-110 transition-transform">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#FBE9D0]">
                      {isLoading ? 'Analyzing Resume...' : 'Drop Resume PDF or click to browse'}
                    </p>
                    <p className="text-xs text-[#90AEAD]">PDF or TXT up to 10MB</p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isLoading}
                  className="inline-flex items-center space-x-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E64833] to-[#874F41] hover:from-[#f06c5b] hover:to-[#a05f50] text-[#FBE9D0] text-xs font-bold shadow-lg shadow-[#E64833]/30 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                >
                  <span>{isLoading ? 'Processing' : 'Analyze Now'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

              </div>

              {/* Feature Highlights */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#90AEAD] pt-2">
                <div className="flex items-center space-x-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#E64833]" />
                  <span>Real-Time Scoring</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#90AEAD]" />
                  <span>Private & Confidential</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <Cpu className="w-3.5 h-3.5 text-[#FBE9D0]" />
                  <span>Semantic Keyword Engine</span>
                </div>
              </div>

            </div>

          </div>

          {/* Right Column: Layered Floating Theme Cards */}
          <div className="lg:col-span-5 relative">
            
            {/* Background Aura */}
            <div className="absolute -inset-4 bg-gradient-to-r from-[#E64833]/20 via-[#874F41]/20 to-[#244855]/40 rounded-3xl blur-2xl -z-10" />

            {/* Main Floating Card */}
            <div className="stripe-card-dark p-6 relative overflow-hidden border border-[#90AEAD]/25 shadow-2xl">
              
              {/* Header inside card */}
              <div className="flex items-center justify-between pb-4 border-b border-[#90AEAD]/20">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#E64833]/20 text-[#E64833] flex items-center justify-center font-bold text-xs">
                    AI
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#FBE9D0]">Candidate Evaluation</h3>
                    <p className="text-[11px] text-[#90AEAD]">{selectedRole}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#90AEAD]/15 text-[#90AEAD] border border-[#90AEAD]/30">
                  Active Analysis
                </span>
              </div>

              {/* Gauge & Main Metrics */}
              <div className="py-6 flex flex-col items-center justify-center">
                <ScoreGauge
                  score={analysisResult ? analysisResult.overall_score : 84}
                  cutoff={75}
                  size={170}
                />

                <div className="mt-4 text-center max-w-xs">
                  <p className="text-xs text-[#90AEAD] italic line-clamp-2">
                    {analysisResult
                      ? analysisResult.reasoning
                      : '"Demonstrates strong core competencies with comprehensive project applications across technical domains."'}
                  </p>
                </div>
              </div>

              {/* Skill Match Breakdown */}
              <div className="space-y-2.5 pt-2 border-t border-[#90AEAD]/20">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#FBE9D0]">Strengths Identified</span>
                  <span className="font-bold text-[#E64833]">
                    {analysisResult ? analysisResult.strengths.length : 6} Skills
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(analysisResult && analysisResult.strengths.length > 0
                    ? analysisResult.strengths.slice(0, 5)
                    : ['Python', 'Docker', 'FastAPI', 'Microservices', 'PostgreSQL']
                  ).map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded-md bg-[#90AEAD]/15 text-[#FBE9D0] text-[11px] font-medium border border-[#90AEAD]/30"
                    >
                      ✓ {s}
                    </span>
                  ))}
                </div>
              </div>

            </div>

          </div>

        </div>
      </div>
    </div>
  );
};
