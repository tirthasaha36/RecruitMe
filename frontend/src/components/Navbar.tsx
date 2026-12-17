import React from 'react';
import { SignInButton, SignUpButton, UserButton, useUser } from '@clerk/clerk-react';
import { AudioLines, ChartNoAxesCombined, FilePenLine, MessagesSquare, TrendingUp } from 'lucide-react';
import type { ActiveTab } from '../types';

function Account() {
  const { isSignedIn } = useUser();
  return isSignedIn ? <UserButton /> : <>
    <SignInButton mode="modal"><button>Sign in</button></SignInButton>
    <SignUpButton mode="modal"><button className="hidden sm:block">Sign up</button></SignUpButton>
  </>;
}

const tabs = [
  ['analysis', 'Analysis', ChartNoAxesCombined],
  ['qa', 'Resume Q&A', MessagesSquare],
  ['interview', 'Interview', AudioLines],
  ['improvement', 'Suggestions', TrendingUp],
  ['rewriter', 'Rewriter', FilePenLine],
] as const;

interface Props {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  hasResume: boolean;
  onUploadClick: () => void;
}

export const Navbar: React.FC<Props> = ({ activeTab, onTabChange, hasResume, onUploadClick }) => (
  <header className="mast">
    <div>
      <button className="brand" onClick={onUploadClick}>
        <img src="/recruitme-logo.svg" alt="" width="34" />RecruitMe
      </button>
      <nav aria-label="Resume tools">
        {tabs.map(([id,label,Icon]) => (
          <button key={id} aria-current={activeTab === id ? 'page' : undefined}
            onClick={() => onTabChange(id)}>
            <Icon size={16} />{label}
          </button>
        ))}
      </nav>
      <div className="flex items-center gap-4 text-sm">
        {hasResume && <button onClick={onUploadClick}>New scan</button>}
        {import.meta.env.VITE_CLERK_PUBLISHABLE_KEY && <Account />}
      </div>
    </div>
  </header>
);
