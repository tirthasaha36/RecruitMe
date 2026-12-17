import { useRef, useState } from 'react';
import { ArrowUpRight, CloudUpload, LoaderCircle, ScanLine } from 'lucide-react';
import type { AnalysisResult } from '../types';

interface HeroSectionProps {
  onFileSelected: (file: File) => void;
  showReport: () => void;
  error: string;
  analysisResult: AnalysisResult | null;
  isLoading: boolean;
  selectedRole: string;
  customRole: string;
  onRoleChange: (role: string) => void;
  onCustomRoleChange: (role: string) => void;
  rolesList: string[];
}


export function HeroSection({
  onFileSelected, isLoading, selectedRole, customRole, onRoleChange,
  onCustomRoleChange, rolesList, analysisResult, error, showReport
}: HeroSectionProps) {
  const picker = useRef<HTMLInputElement>(null);
  const [invalid, setInvalid] = useState('');
  const [hover, setHover] = useState(false);

  function choose(files: FileList | null) {
    if (isLoading || !files?.length) return;
    const file = files[0];
    if (files.length !== 1 || !/\.(pdf|txt)$/i.test(file.name)) {
      return setInvalid('Choose one PDF or TXT file.');
    }
    if (!file.size || file.size > 10 * 1024 * 1024) {
      return setInvalid('Choose a non-empty file up to 10 MB.');
    }
    setInvalid('');
    onFileSelected(file);
  }

  return <section className="studio">
    <svg className="waves" viewBox="0 0 900 300" aria-hidden="true">
      {Array.from({length: 32}, (_,i) => (
        <path key={i} d={`M-10 ${80+i*6} C300 ${440-i*8} 450 ${-160+i*14} 910 ${145+i*3}`} />
      ))}
    </svg>
    <div className="studio-body">
      <div>
        <p className="kicker"><ScanLine size={18} /> Resume intelligence</p>
        <h1>See how your<br/>resume <em>fits.</em></h1>
        <p className="intro">Compare your skills with a target role, spot gaps and prepare for your next interview.</p>
        <button onClick={showReport} className="mt-6 inline-flex gap-2 items-center rounded-full bg-[#ff946f] hover:bg-[#ffab8f] px-5 py-3 text-[#11242b] font-bold text-sm">
          {analysisResult ? 'View your report' : 'Explore sample report'} <ArrowUpRight size={18}/>
        </button>
      </div>
      <fieldset disabled={isLoading} className="scanner">
        <h2>{analysisResult ? 'Run another scan' : 'Analyze your resume'}<ArrowUpRight /></h2>
        <label>Target role
          <select value={selectedRole} onChange={e => onRoleChange(e.target.value)}>
            {Array.from(new Set([selectedRole,...rolesList])).map(role => <option key={role}>{role}</option>)}
          </select>
        </label>
        <label>Custom role <span>(optional)</span>
          <input placeholder="e.g. Senior UX Engineer" value={customRole} onChange={e => onCustomRoleChange(e.target.value)} />
        </label>
        <input hidden type="file" ref={picker} accept=".pdf,.txt"
          onChange={e => { choose(e.target.files); e.target.value = ''; }} />
        <button className="dropzone" data-hover={hover}
          onClick={() => picker.current?.click()}
          onDragOver={e => { e.preventDefault(); setHover(true); }}
          onDragLeave={() => setHover(false)}
          onDrop={e => { e.preventDefault(); setHover(false); choose(e.dataTransfer.files); }}>
          {isLoading ? <LoaderCircle className="animate-spin"/> : <CloudUpload size={28}/>}
          {isLoading ? 'Analyzing...' : 'Drop a resume or browse files'}
          <span>PDF or TXT &middot; up to 10 MB &middot; uploads immediately</span>
        </button>
        {(invalid || error) && <p role="alert" className="text-red-800 text-sm">{invalid || error}</p>}
      </fieldset>
    </div>
  </section>;
}
