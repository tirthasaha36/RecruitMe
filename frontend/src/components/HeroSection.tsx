import { useRef, useState } from 'react';
import { ArrowUpRight, CloudUpload, LoaderCircle, ScanLine } from 'lucide-react';

interface HeroSectionProps {
  onFileSelected: (file: File, description: string) => void;
  error: string;
  isLoading: boolean;
  selectedRole: string;
  customRole: string;
  onRoleChange: (role: string) => void;
  onCustomRoleChange: (role: string) => void;
  rolesList: string[];
}


export function HeroSection({
  onFileSelected, isLoading, selectedRole, customRole, onRoleChange,
  onCustomRoleChange, rolesList, error
}: HeroSectionProps) {
  const [description, setDescription] = useState('');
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
    onFileSelected(file, description.trim());
  }

  return <section className="studio">
    <svg className="waves" viewBox="0 0 900 300" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({length: 32}, (_,i) => (
        <path key={i} d={`M-10 ${80+i*6} C300 ${440-i*8} 450 ${-160+i*14} 910 ${145+i*3}`} />
      ))}
    </svg>
    <div className="studio-body">
      <div>
        <p className="kicker"><ScanLine size={18} /> Resume intelligence</p>
        <h1>See how your<br/>resume <em>fits.</em></h1>
        <p className="intro">Compare your skills with a target role, spot gaps and prepare for your next interview.</p>
        <button onClick={()=>{
          const features=document.getElementById('features');
          features?.focus({preventScroll:true});
          features?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
        }} className="mt-6 inline-flex gap-2 items-center rounded-full bg-[#ff946f] hover:bg-[#ffab8f] px-5 py-3 text-[#11242b] font-bold text-sm">
          Explore features <ArrowUpRight size={18}/>
        </button>
      </div>
      <fieldset disabled={isLoading} className="scanner">
        <h2>Analyze your resume<ArrowUpRight /></h2>
        <label>Target role
          <select className="disabled:opacity-50" disabled={!!description.trim()} value={selectedRole} onChange={e => onRoleChange(e.target.value)}>
            {Array.from(new Set([selectedRole,...rolesList])).map(role => <option key={role}>{role}</option>)}
          </select>
        </label>
        <label>Custom role <span>(optional)</span>
          <input maxLength={80} placeholder="e.g. Senior UX Engineer" value={customRole} onChange={e => onCustomRoleChange(e.target.value)} />
        </label>
        <details className="text-sm">
          <summary className="font-semibold cursor-pointer">Match a job description</summary>
          <p className="my-2 text-xs text-[#506266]">Paste a posting to use its required skills instead of the preset. A custom title alone uses AI-suggested criteria.</p>
          <textarea aria-label="Job description" rows={4} maxLength={12000} value={description}
            placeholder="Paste responsibilities and required skills"
            className="rounded-xl p-3 border w-full resize-y"
            onChange={e => setDescription(e.target.value)} />
          {description && <button onClick={() => setDescription('')} className="text-xs underline">Clear posting</button>}
        </details>
        <input hidden type="file" ref={picker} accept=".pdf,.txt"
          onChange={e => { choose(e.target.files); e.target.value = ''; }} />
        <button id="upload-resume" className="dropzone" data-hover={hover}
          onClick={() => picker.current?.click()}
          onDragOver={e => { e.preventDefault(); setHover(true); }}
          onDragLeave={() => setHover(false)}
          onDrop={e => { e.preventDefault(); setHover(false); choose(e.dataTransfer.files); }}>
          {isLoading ? <LoaderCircle className="animate-spin"/> : <CloudUpload size={28}/>}
          {isLoading ? 'Analyzing...' : 'Drop a resume or browse files'}
          <span>PDF or TXT &middot; up to 10 MB &middot; uploads immediately</span>
        </button>
        <small>Uploads go to the API and Groq for analysis. This browser saves your file and report until you delete them.</small>
        {(invalid || error) && <p role="alert" className="text-red-800 text-sm">{invalid || error}</p>}
      </fieldset>
    </div>
  </section>;
}
