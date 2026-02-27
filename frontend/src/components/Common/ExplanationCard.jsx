import React, { useState } from 'react';
import ScoreBar from './ScoreBar';

const iconMap = {
  target:       '🎯',
  briefcase:    '💼',
  'trending-up':'📈',
  award:        '🏆'
};

const ExplanationCard = ({ explanation = [], breakdown, matchLabel, fairnessNote }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mt-4 border border-slate-100 rounded-xl overflow-hidden">
      {/* Toggle header */}
      <button
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
      >
        <span className="text-sm font-semibold text-slate-700">
          Why this score? — Explanation
        </span>
        <svg
          className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="p-4 space-y-4">
          {/* Score breakdown bars */}
          {breakdown && (
            <div className="pb-4 border-b border-slate-100">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
                Score Breakdown
              </p>
              {[
                { label: 'Skill Alignment',  value: breakdown.skillScore,         max: 40, color: 'bg-indigo-400' },
                { label: 'Project Relevance',value: breakdown.projectScore,       max: 25, color: 'bg-blue-400'   },
                { label: 'Experience',       value: breakdown.experienceScore,    max: 20, color: 'bg-teal-400'   },
                { label: 'Certifications',   value: breakdown.certificationScore, max: 15, color: 'bg-purple-400' }
              ].map((item) => (
                <div key={item.label} className="mb-2">
                  <div className="flex justify-between text-xs text-slate-600 mb-0.5">
                    <span>{item.label}</span>
                    <span className="font-semibold">{item.value} / {item.max} pts</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-2 ${item.color} rounded-full score-bar-fill`}
                      style={{ width: `${(item.value / item.max) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Explanation per category */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Detailed Explanation
            </p>
            {explanation.map((item) => (
              <div key={item.category} className="flex gap-3 p-3 bg-slate-50 rounded-lg">
                <span className="text-xl flex-shrink-0 mt-0.5">
                  {iconMap[item.icon] || '📌'}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-sm font-semibold text-slate-700">{item.category}</span>
                    <span className="text-xs font-bold text-slate-500">
                      {item.score}/{item.maxScore} pts ({item.percentage}%)
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Fairness note */}
          {fairnessNote && (
            <div className="mt-3 p-3 bg-emerald-50 border border-emerald-100 rounded-lg flex gap-2">
              <span className="text-base flex-shrink-0">⚖️</span>
              <p className="text-xs text-emerald-700 leading-relaxed">{fairnessNote}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ExplanationCard;
