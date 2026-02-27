import React from 'react';

const getScoreColor = (score) => {
  if (score >= 80) return { bar: 'bg-emerald-500', text: 'text-emerald-600', bg: 'bg-emerald-50', label: 'Excellent' };
  if (score >= 60) return { bar: 'bg-blue-500',    text: 'text-blue-600',    bg: 'bg-blue-50',    label: 'Good'      };
  if (score >= 40) return { bar: 'bg-amber-500',   text: 'text-amber-600',   bg: 'bg-amber-50',   label: 'Moderate'  };
  return             { bar: 'bg-red-400',    text: 'text-red-600',    bg: 'bg-red-50',    label: 'Low'       };
};

/**
 * ScoreBar — Visual representation of a match score.
 *
 * Props:
 *   score       — Number (0–100)
 *   showLabel   — Show text label (Excellent / Good / etc.)
 *   size        — 'sm' | 'md' | 'lg'
 *   showBreakdown — Show breakdown sub-bars
 *   breakdown   — { skillScore, projectScore, experienceScore, certificationScore }
 */
const ScoreBar = ({ score = 0, showLabel = true, size = 'md', showBreakdown = false, breakdown }) => {
  const color = getScoreColor(score);

  const heights = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-4' };
  const textSizes = { sm: 'text-lg', md: 'text-2xl', lg: 'text-4xl' };

  return (
    <div className="w-full">
      {/* Score number + label */}
      <div className="flex items-end justify-between mb-2">
        <div className="flex items-baseline gap-1">
          <span className={`${textSizes[size]} font-bold ${color.text}`}>{score}</span>
          <span className="text-sm text-slate-400 font-medium">/ 100</span>
        </div>
        {showLabel && (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${color.bg} ${color.text}`}>
            {color.label} Match
          </span>
        )}
      </div>

      {/* Main progress bar */}
      <div className={`w-full ${heights[size]} bg-slate-100 rounded-full overflow-hidden`}>
        <div
          className={`${heights[size]} ${color.bar} rounded-full score-bar-fill`}
          style={{ width: `${score}%` }}
        />
      </div>

      {/* Optional breakdown sub-bars */}
      {showBreakdown && breakdown && (
        <div className="mt-4 space-y-2">
          {[
            { label: 'Skill Alignment',       value: breakdown.skillScore,         max: 40, color: 'bg-indigo-400' },
            { label: 'Project Relevance',      value: breakdown.projectScore,       max: 25, color: 'bg-blue-400'   },
            { label: 'Experience',             value: breakdown.experienceScore,    max: 20, color: 'bg-teal-400'   },
            { label: 'Certifications',         value: breakdown.certificationScore, max: 15, color: 'bg-purple-400' }
          ].map((item) => (
            <div key={item.label}>
              <div className="flex justify-between text-xs text-slate-500 mb-0.5">
                <span>{item.label}</span>
                <span className="font-medium">{item.value}/{item.max}</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-1.5 ${item.color} rounded-full score-bar-fill`}
                  style={{ width: `${(item.value / item.max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ScoreBar;
