import React from 'react';
import { SignInButton, SignUpButton, UserButton, useUser } from '@clerk/clerk-react';
import { 
  BarChart3, 
  MessageSquare, 
  Mic, 
  TrendingUp, 
  FileEdit,
  CheckCircle2,
  AlertCircle,
  BadgeCheck
} from 'lucide-react';
import type { ActiveTab } from '../types';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  hasResume: boolean;
  onUploadClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  hasResume,
  onUploadClick
}) => {
  const { isSignedIn } = useUser();

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'analysis', label: 'Resume Analysis', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'qa', label: 'Resume Q&A', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'interview', label: 'Interview Prep', icon: <Mic className="w-4 h-4" /> },
    { id: 'improvement', label: 'Suggestions & Diffs', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'rewriter', label: 'ATS Rewriter', icon: <FileEdit className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#122026]/85 border-b border-[#90AEAD]/20 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Brand Logo */}
          <div 
            onClick={() => onTabChange('analysis')}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#0b1117] flex items-center justify-center shadow-lg shadow-[#E64833]/25 group-hover:scale-105 transition-transform overflow-hidden">
              <img src="/recruitme-logo.svg" alt="RecruitMe" className="w-full h-full object-cover" />
            </div>
            <div className="min-w-0">
              <span className="whitespace-nowrap text-xl font-bold leading-none tracking-tight text-[#FBE9D0] flex items-center gap-1.5">
                RecruitMe
                <BadgeCheck
                  className="w-4 h-4 text-[#E64833]"
                  aria-label="Verified recruitment platform"
                />
              </span>
              <p className="whitespace-nowrap text-[11px] text-[#90AEAD] mt-1 font-medium">Intelligent Hiring Platform</p>
            </div>
          </div>

          {/* Center Navigation Pills */}
          <nav className="hidden lg:flex items-center space-x-1 ml-4 p-1 bg-[#162b33]/90 rounded-full border border-[#90AEAD]/20 shadow-inner">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#E64833] to-[#874F41] text-[#FBE9D0] shadow-md shadow-[#E64833]/30'
                      : 'text-[#90AEAD] hover:text-[#FBE9D0] hover:bg-[#244855]/60'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action & Status Indicator */}
          <div className="flex items-center space-x-3 lg:ml-4">
            {/* Resume status badge */}
            {hasResume ? (
              <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-[#90AEAD]/15 border border-[#90AEAD]/30 text-[#90AEAD] text-xs font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#90AEAD]" />
                <span>Resume Loaded</span>
              </div>
            ) : (
              <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-[#E64833]/15 border border-[#E64833]/30 text-[#E64833] text-xs font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>No Resume</span>
              </div>
            )}

            {/* Clerk Auth Controls */}
            {isSignedIn ? (
              <div className="flex items-center space-x-3">
                <button
                  onClick={onUploadClick}
                  className="relative inline-flex items-center justify-center p-0.5 overflow-hidden rounded-full font-medium transition-all group focus:outline-none"
                >
                  <span className="absolute inset-0 w-full h-full bg-gradient-to-br from-[#E64833] via-[#874F41] to-[#244855] group-hover:from-[#f06c5b] group-hover:via-[#a05f50] group-hover:to-[#356171] rounded-full"></span>
                  <span className="relative px-4 py-2 text-xs font-bold text-[#FBE9D0] transition-all duration-200 bg-[#122026] rounded-full group-hover:bg-opacity-0">
                    {hasResume ? 'Upload New Resume' : 'Get Started →'}
                  </span>
                </button>
                {/* Clerk UserButton — shows avatar, profile, sign-out */}
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: 'w-8 h-8 ring-2 ring-[#E64833]/50 ring-offset-2 ring-offset-[#122026] rounded-full',
                    }
                  }}
                />
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <SignInButton mode="modal">
                  <button className="px-4 py-2 rounded-full text-xs font-semibold text-[#FBE9D0] border border-[#90AEAD]/40 hover:border-[#90AEAD] bg-[#162b33]/80 hover:bg-[#244855] transition-all">
                    Sign In
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="relative hidden sm:inline-flex items-center justify-center p-0.5 overflow-hidden rounded-full font-medium transition-all group focus:outline-none">
                    <span className="absolute inset-0 w-full h-full bg-gradient-to-br from-[#E64833] via-[#874F41] to-[#244855] group-hover:from-[#f06c5b] group-hover:to-[#356171] rounded-full"></span>
                    <span className="relative px-4 py-2 text-xs font-bold text-[#FBE9D0] bg-[#122026] rounded-full group-hover:bg-opacity-0 transition-all">
                      Sign Up Free
                    </span>
                  </button>
                </SignUpButton>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
