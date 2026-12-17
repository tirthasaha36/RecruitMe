import { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { useUser } from '@clerk/clerk-react';
import { 
  Sparkles,
  GitFork,
  Mail
} from 'lucide-react';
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
    /(?:Target\s*[:\-]?\s*)?(?:Project\s+Role|Role|Job\s+Role|Position)\s*[:\-]?\s*([^\n]+?)(?=\s*(?:Project\s+Role\s+Description|Role\s+Description|Description\s*:|Summary\s*:|Roles\s*&\s*Responsibilities|Must\s+have\s+skills|Good\s+to\s+have\s+skills|Minimum\s+\d+\s+year|Educational\s+Qualification|Additional\s+Information))/i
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
  useUser();
  const [roles, setRoles] = useState<Record<string, string[]>>({});
  const [selectedRole, setSelectedRole] = useState<string>('AI/ML Engineer');
  const [customRole, setCustomRole] = useState<string>('');
  const [activeTab, setActiveTab] = useState<ActiveTab>('analysis');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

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
        const roleKeys = Object.keys(data);
        if (roleKeys.length > 0 && !selectedRole) {
          setSelectedRole(roleKeys[0]);
        }
      } catch (e) {
        console.error('Could not fetch roles from backend:', e);
      }
    }
    loadRoles();
  }, []);

  const handleUploadAttempt = () => {
    return true;
  };

  const handleAnalyzeResume = async (file: File) => {
    setIsLoading(true);

    try {
      const result = await api.analyzeResume(file, effectiveTargetRole);
      setResumeFile(file);
      setAnalysisResult(result);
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
      alert(`Analysis Failed: ${msg}`);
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
        onUploadAttempt={handleUploadAttempt}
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
      <main ref={workspaceRef} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Tab Workspace Content */}
        <div className="transition-all duration-300">
          {activeTab === 'analysis' && (
            <AnalysisWorkspace
              analysisResult={analysisResult}
              onNavigateToTab={setActiveTab}
            />
          )}

          {activeTab === 'qa' && (
            <QAWorkspace hasResume={!!analysisResult} resumeFile={resumeFile} role={effectiveTargetRole} />
          )}

          {activeTab === 'interview' && (
            <InterviewWorkspace hasResume={!!analysisResult} resumeFile={resumeFile} role={effectiveTargetRole} />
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

      {/* Clean Enterprise SaaS Footer */}
      <footer className="border-t border-[#90AEAD]/15 bg-[#101c22]/90 backdrop-blur-md py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-[#E64833] to-[#874F41] flex items-center justify-center text-[#FBE9D0] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-bold text-[#FBE9D0]">
              RecruitMe • Enterprise Edition
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs text-[#90AEAD]">
            <a
              href="https://github.com/Chitran21Chakraborty"
              target="_blank"
              rel="noreferrer"
              aria-label="Visit Chitran Chakraborty's GitHub profile"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#FBE9D0]"
            >
              <GitFork className="h-4 w-4" />
              GitHub
            </a>
            <a
              href="mailto:chitran21c@gmail.com"
              aria-label="Email Chitran Chakraborty"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#FBE9D0]"
            >
              <Mail className="h-4 w-4" />
              chitran21c@gmail.com
            </a>
          </div>
        </div>
      </footer>


    </div>
  );
}

export default App;
