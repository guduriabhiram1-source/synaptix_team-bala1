import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { matchAPI } from '../services/api';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import ScoreBar from '../components/Common/ScoreBar';
import ExplanationCard from '../components/Common/ExplanationCard';

const getScoreColorClass = (score) => {
  if (score >= 80) return 'text-emerald-600 bg-emerald-50';
  if (score >= 60) return 'text-blue-600 bg-blue-50';
  if (score >= 40) return 'text-amber-600 bg-amber-50';
  return 'text-red-600 bg-red-50';
};

const getBarColor = (score) => {
  if (score >= 80) return 'bg-emerald-500';
  if (score >= 60) return 'bg-blue-500';
  if (score >= 40) return 'bg-amber-500';
  return 'bg-red-400';
};

const MatchedInternships = () => {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    matchAPI.getMatchedInternships(user.id)
      .then(({ data }) => setMatches(data.matches || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load matches.'))
      .finally(() => setLoading(false));
  }, [user.id]);

  const filtered = matches.filter((m) => {
    const score = m.matchResult.totalScore;
    const passFilter =
      filter === 'all' ? true :
      filter === 'excellent' ? score >= 80 :
      filter === 'good'      ? score >= 60 && score < 80 :
      filter === 'moderate'  ? score >= 40 && score < 60 : score < 40;

    const passSearch = !search ||
      m.internship.title.toLowerCase().includes(search.toLowerCase()) ||
      m.internship.company.toLowerCase().includes(search.toLowerCase());

    return passFilter && passSearch;
  });

  if (loading) return <LoadingSpinner />;

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-4xl mb-3">⚠️</p>
        <p className="font-semibold text-slate-700 mb-1">Could not load matches</p>
        <p className="text-sm text-slate-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">My Internship Matches</h1>
        <p className="text-slate-500 mt-1">
          {matches.length} internship(s) ranked by your skill fit — each with a transparent explanation.
        </p>
      </div>

      {/* Filters + search */}
      <div className="flex flex-wrap gap-3 mb-6 items-center">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title or company..."
          className="input flex-1 min-w-[200px] max-w-xs"
        />
        <div className="flex gap-1 flex-wrap">
          {[
            { key: 'all',      label: 'All' },
            { key: 'excellent',label: '80+' },
            { key: 'good',     label: '60–79' },
            { key: 'moderate', label: '40–59' },
            { key: 'low',      label: '<40' }
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filter === f.key
                  ? 'bg-brand-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Match list */}
      {filtered.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-4xl mb-3">🔍</p>
          <p className="font-semibold text-slate-700">
            {matches.length === 0 ? 'No active internships available' : 'No matches for this filter'}
          </p>
          <p className="text-sm text-slate-500 mt-1">
            {matches.length === 0
              ? 'Check back soon, or ensure your profile is complete.'
              : 'Try a different filter or search term.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(({ internship, matchResult }, index) => (
            <div key={internship._id} className="card border border-slate-100">
              {/* Rank + header */}
              <div className="flex items-start gap-4">
                {/* Rank badge */}
                <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center font-bold text-brand-700 flex-shrink-0">
                  #{index + 1}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex gap-2 mb-1 flex-wrap">
                        <span className={`badge ${internship.type === 'project' ? 'badge-purple' : 'badge-blue'}`}>
                          {internship.type}
                        </span>
                        {internship.domain && <span className="badge badge-yellow">{internship.domain}</span>}
                        {internship.location && <span className="badge badge-green">{internship.location}</span>}
                      </div>
                      <h3 className="font-bold text-slate-800 text-lg leading-snug">{internship.title}</h3>
                      <p className="text-sm text-slate-500 mt-0.5">
                        {internship.company}
                        {internship.duration ? ` · ${internship.duration} weeks` : ''}
                        {internship.stipend ? ` · ${internship.stipend}` : ''}
                      </p>
                    </div>

                    {/* Score badge */}
                    <div className={`flex-shrink-0 text-center px-4 py-2 rounded-xl font-bold ${getScoreColorClass(matchResult.totalScore)}`}>
                      <div className="text-3xl">{matchResult.totalScore}</div>
                      <div className="text-xs font-medium opacity-80">/ 100</div>
                      <div className="text-xs font-semibold">{matchResult.matchLabel}</div>
                    </div>
                  </div>

                  {/* Score bar */}
                  <div className="mt-3">
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-2 rounded-full score-bar-fill ${getBarColor(matchResult.totalScore)}`}
                        style={{ width: `${matchResult.totalScore}%` }}
                      />
                    </div>
                  </div>

                  {/* Description preview */}
                  <p className="text-sm text-slate-600 mt-2 line-clamp-2">{internship.description}</p>

                  {/* Required skills */}
                  <div className="mt-3 flex flex-wrap gap-1">
                    <span className="text-xs text-slate-400 self-center mr-1">Requires:</span>
                    {internship.requiredSkills?.map((s) => (
                      <span
                        key={s.name}
                        className="text-xs px-2 py-0.5 rounded-full border border-slate-200 bg-white text-slate-600"
                      >
                        {s.name} <span className="text-slate-400">({s.proficiency}/10)</span>
                      </span>
                    ))}
                  </div>

                  {/* Explanation */}
                  <ExplanationCard
                    explanation={matchResult.explanation}
                    breakdown={matchResult.breakdown}
                    matchLabel={matchResult.matchLabel}
                    fairnessNote={matchResult.fairnessNote}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Legend */}
      <div className="mt-6 card">
        <h3 className="text-sm font-semibold text-slate-700 mb-3">Score Legend</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { range: '80 – 100', label: 'Excellent Match', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
            { range: '60 – 79',  label: 'Good Match',      color: 'bg-blue-100 text-blue-700 border-blue-200'         },
            { range: '40 – 59',  label: 'Moderate Match',  color: 'bg-amber-100 text-amber-700 border-amber-200'       },
            { range: '0 – 39',   label: 'Low Match',       color: 'bg-red-100 text-red-700 border-red-200'             }
          ].map((item) => (
            <div key={item.label} className={`p-2 rounded-lg border text-center ${item.color}`}>
              <p className="font-bold text-sm">{item.range}</p>
              <p className="text-xs opacity-80">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MatchedInternships;
