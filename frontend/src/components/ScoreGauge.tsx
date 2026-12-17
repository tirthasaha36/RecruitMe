import React from 'react';

interface ScoreGaugeProps {
  score: number;
  cutoff?: number;
  size?: number;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({
  score,
  cutoff = 75,
  size = 180
}) => {
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  
  const isPassed = score >= cutoff;
  const strokeColor = isPassed ? 'url(#score-gradient-pass)' : 'url(#score-gradient-fail)';

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <defs>
          <linearGradient id="score-gradient-pass" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#90AEAD" />
            <stop offset="100%" stopColor="#E64833" />
          </linearGradient>
          <linearGradient id="score-gradient-fail" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#874F41" />
            <stop offset="100%" stopColor="#E64833" />
          </linearGradient>
        </defs>

        {/* Background Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(144, 174, 173, 0.15)"
          strokeWidth={strokeWidth}
          fill="transparent"
        />

        {/* Animated Progress Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
        />
      </svg>

      {/* Center Score Details */}
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-4xl font-extrabold tracking-tight text-[#FBE9D0] drop-shadow-sm">
          {score}
          <span className="text-xl font-medium text-[#90AEAD]">/100</span>
        </span>
        <span
          className={`mt-1 text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
            isPassed
              ? 'bg-[#90AEAD]/20 text-[#90AEAD] border-[#90AEAD]/40'
              : 'bg-[#E64833]/20 text-[#E64833] border-[#E64833]/40'
          }`}
        >
          {isPassed ? 'Shortlisted' : 'Needs Work'}
        </span>
      </div>
    </div>
  );
};
