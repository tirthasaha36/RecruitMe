import { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';

import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AnalysisWorkspace } from './components/AnalysisWorkspace';
import { QAWorkspace } from './components/QAWorkspace';
import { InterviewWorkspace } from './components/InterviewWorkspace';
import { ImprovementWorkspace } from './components/ImprovementWorkspace';
import { ResumeRewriterWorkspace } from './components/ResumeRewriterWorkspace';
import { api } from './api';
import type { AnalysisResult, ActiveTab } from './types';

const normalizeRoleInput = (value: string): string => {
  const trimmed = value.trim();
  if (!trimmed) return '';

  const compact = trimmed.replace(/\s+/g, ' ');
  const roleMatch = compact.match(
    /(?:Target\s*[:-]?\s*)?(?:Project\s+Role|Role|Job\s+Role|Position)\s*[:-]?\s*([^\n]+?)(?=\s*(?:Project\s+Role\s+Description|Role\s+Description|Description\s*:|Summary\s*:|Roles\s*&\s*Responsibilities|Must\s+have\s+skills|Good\s+to\s+have\s+skills|Minimum\s+\d+\s+year|Educational\s+Qualification|Additional\s+Information))/i
  );

  if (roleMatch && roleMatch[1]) {
    return roleMatch[1].trim();
  }

  if (compact.length > 80) {
    const fallback = compact.split(/\s+(?=(?:Project\s+Role\s+Description|Summary|Roles\s*&\s*Responsibilities|Must\s+have\s+skills|Additional\s+Information))/i)[0];
    return fallback?.trim() || compact.slice(0, 80).trim();
  }

  return compact;
};

export function App() {

  const [roles, setRoles] = useState<Record<string, string[]>>({});
  const [selectedRole, setSelectedRole] = useState<string>('AI/ML Engineer');
  const [customRole, setCustomRole] = useState<string>('');
  const [activeTab, setActiveTab] = useState<ActiveTab>('analysis');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [completed, setCompleted] = useState<string[]>([]);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const effectiveTargetRole = normalizeRoleInput(customRole) || selectedRole;

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    async function loadRoles() {
      try {
        const data = await api.getRoles();
        setRoles(data);
      } catch (e) {
        console.error('Could not fetch roles from backend:', e);
      }
    }
    loadRoles();
  }, []);

  const [error, setError] = useState('');

  const handleAnalyzeResume = async (file: File) => {
    setError('');
    setIsLoading(true);

    try {
      const result = await api.analyzeResume(file, effectiveTargetRole);
      setResumeFile(file);
      setCompleted([]);
      setAnalysisResult({ ...result, target_role: result.target_role || effectiveTargetRole });
      setActiveTab('analysis');

      if (result.selected) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#E64833', '#90AEAD', '#FBE9D0', '#874F41']
        });
      }

      setTimeout(() => {
        workspaceRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 200);

    } catch (err: any) {
      console.error('Error analyzing resume:', err);
      const msg = err?.response?.data?.detail || err?.message || 'Error evaluating resume';
      setError(typeof msg === 'string' ? msg : 'Check your PDF and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#122026] text-[#FBE9D0] flex flex-col selection:bg-[#E64833] selection:text-white stripe-mesh-gradient">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        hasResume={!!analysisResult}
        onUploadClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      {/* Hero Section */}
      <HeroSection
        onFileSelected={handleAnalyzeResume}
        showReport={() => handleTabChange('analysis')}
        error={error}
        analysisResult={analysisResult}
        isLoading={isLoading}
        selectedRole={selectedRole}
        customRole={customRole}
        onRoleChange={(role) => {
          setSelectedRole(role);
          setCustomRole('');
        }}
        onCustomRoleChange={(role) => setCustomRole(role)}
        rolesList={Object.keys(roles).length > 0 ? Object.keys(roles) : [
          'AI/ML Engineer',
          'Frontend Engineer',
          'Backend Engineer',
          'Data Engineer',
          'DevOps Engineer',
          'Full Stack Developer',
          'Product Manager',
          'Data Scientist'
        ]}
      />

      {/* Main Interactive Workspaces Container */}
      <main ref={workspaceRef} className="scroll-mt-32 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Tab Workspace Content */}
        <div className="transition-all duration-300">
          {activeTab === 'analysis' && (
            <AnalysisWorkspace
              analysisResult={analysisResult}
              completed={completed}
              onCompletedChange={setCompleted}
              onNavigateToTab={handleTabChange}
            />
          )}

          {activeTab === 'qa' && (
            <QAWorkspace hasResume={!!analysisResult} resumeFile={resumeFile} role={analysisResult?.target_role || effectiveTargetRole} />
          )}

          {activeTab === 'interview' && (
            <InterviewWorkspace hasResume={!!analysisResult} resumeFile={resumeFile} role={analysisResult?.target_role || effectiveTargetRole} />
          )}

          {activeTab === 'improvement' && (
            <ImprovementWorkspace
              hasResume={!!analysisResult}
              targetRole={analysisResult?.target_role || effectiveTargetRole}
              resumeFile={resumeFile}
            />
          )}

          {activeTab === 'rewriter' && (
            <ResumeRewriterWorkspace
              hasResume={!!analysisResult}
              targetRole={analysisResult?.target_role || effectiveTargetRole}
              resumeFile={resumeFile}
            />
          )}
        </div>

      </main>

      <footer className="border-t border-white/10 py-8 text-center text-sm text-[#90AEAD]">
        RecruitMe &middot; <a href="https://github.com/tirthasaha36/RecruitMe">GitHub</a> &middot; <a href="https://github.com/Chitran21Chakraborty/RecruitMe">Original project</a>
      </footer>
    </div>
  );
}

export default App;
