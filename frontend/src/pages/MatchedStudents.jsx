import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { matchAPI } from '../services/api';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import ExplanationCard from '../components/Common/ExplanationCard';

const getScoreColor = (score) => {
  if (score >= 80) return { bar: 'bg-emerald-500', text: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' };
  if (score >= 60) return { bar: 'bg-blue-500',    text: 'text-blue-600',    bg: 'bg-blue-50 border-blue-200'       };
  if (score >= 40) return { bar: 'bg-amber-500',   text: 'text-amber-600',   bg: 'bg-amber-50 border-amber-200'     };
  return             { bar: 'bg-red-400',    text: 'text-red-600',    bg: 'bg-red-50 border-red-200'         };
};

const MatchedStudents = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [minScore, setMinScore] = useState(0);
  const [search, setSearch] = useState('');

  useEffect(() => {
    matchAPI.getMatchedStudents(id)
      .then(({ data }) => setData(data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load matched students.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-4xl mb-3">⚠️</p>
        <p className="font-semibold text-slate-700">{error}</p>
        <Link to="/recruiter/internships" className="btn-primary mt-4 inline-flex">
          Back to postings
        </Link>
      </div>
    );
  }

  const { internship, matches } = data;

  const filtered = (matches || []).filter((m) => {
    const score = m.matchResult.totalScore;
    const passScore = score >= minScore;
    const passSearch = !search ||
      m.student.name?.toLowerCase().includes(search.toLowerCase());
    return passScore && passSearch;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6">
      {/* Back link */}
      <Link to="/recruiter/internships" className="text-sm text-brand-600 hover:underline flex items-center gap-1 mb-4">
        ← Back to my postings
      </Link>

      {/* Internship summary */}
      <div className="card mb-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex gap-2 mb-1 flex-wrap">
              <span className={`badge ${internship.type === 'project' ? 'badge-purple' : 'badge-blue'}`}>
                {internship.type}
              </span>
              {internship.domain && <span className="badge badge-yellow">{internship.domain}</span>}
            </div>
            <h1 className="text-2xl font-bold text-slate-800">{internship.title}</h1>
            <p className="text-slate-500">{internship.company} · {internship.duration} weeks</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-500">Total candidates</p>
            <p className="text-3xl font-bold text-brand-600">{matches?.length || 0}</p>
          </div>
        </div>

        {/* Required skills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {internship.requiredSkills?.map((s) => (
            <span key={s.name} className="text-xs px-2.5 py-1 bg-brand-50 text-brand-700 rounded-full font-medium">
              {s.name} · min {s.proficiency}/10
            </span>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6 items-center">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by student name..."
          className="input flex-1 min-w-[180px] max-w-xs"
        />
        <div className="flex items-center gap-2">
          <label className="text-sm text-slate-600 font-medium">Min score:</label>
          <select
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className="input w-24 text-sm"
          >
            <option value={0}>All</option>
            <option value={40}>40+</option>
            <option value={60}>60+</option>
            <option value={80}>80+</option>
          </select>
        </div>
        <span className="text-sm text-slate-500">{filtered.length} student(s) shown</span>
      </div>

      {/* Student list */}
      {filtered.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-4xl mb-3">👤</p>
          <p className="font-semibold text-slate-700">No matching students found</p>
          <p className="text-sm text-slate-500 mt-1">
            {(matches?.length || 0) === 0
              ? 'No students have created profiles yet.'
              : 'Try lowering the minimum score filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(({ student, matchResult }, index) => {
            const color = getScoreColor(matchResult.totalScore);
            return (
              <div key={student.userId} className="card">
                <div className="flex items-start gap-4">
                  {/* Rank */}
                  <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center font-bold text-brand-700 flex-shrink-0 text-sm">
                    #{index + 1}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        {/* Avatar + name */}
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                            {student.name?.charAt(0).toUpperCase() || '?'}
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-800">{student.name}</h3>
                            <p className="text-xs text-slate-500">{student.email}</p>
                          </div>
                        </div>

                        {student.bio && (
                          <p className="text-sm text-slate-600 mb-2 line-clamp-2">{student.bio}</p>
                        )}

                        {/* Quick stats */}
                        <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                          <span>🎯 {student.skills?.length || 0} skills</span>
                          <span>💼 {student.totalProjects || 0} projects</span>
                          <span>🏆 {student.totalCertifications || 0} certifications</span>
                          {student.education?.degree && (
                            <span>🎓 {student.education.degree}{student.education.field ? ` in ${student.education.field}` : ''}</span>
                          )}
                        </div>

                        {/* Matched skills */}
                        {student.skills && student.skills.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {student.skills.slice(0, 5).map((s) => (
                              <span
                                key={s.name}
                                className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600"
                              >
                                {s.name} · {s.proficiency}/10
                              </span>
                            ))}
                            {student.skills.length > 5 && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                                +{student.skills.length - 5} more
                              </span>
                            )}
                          </div>
                        )}

                        {/* Social links */}
                        <div className="flex gap-3 mt-2">
                          {student.linkedIn && (
                            <a href={student.linkedIn} target="_blank" rel="noopener noreferrer"
                              className="text-xs text-brand-600 hover:underline">LinkedIn ↗</a>
                          )}
                          {student.github && (
                            <a href={student.github} target="_blank" rel="noopener noreferrer"
                              className="text-xs text-slate-600 hover:underline">GitHub ↗</a>
                          )}
                        </div>
                      </div>

                      {/* Score badge */}
                      <div className={`flex-shrink-0 text-center px-4 py-2 rounded-xl font-bold border ${color.bg} ${color.text}`}>
                        <div className="text-3xl">{matchResult.totalScore}</div>
                        <div className="text-xs font-medium opacity-70">/ 100</div>
                        <div className="text-xs font-semibold">{matchResult.matchLabel}</div>
                      </div>
                    </div>

                    {/* Score bar */}
                    <div className="mt-3">
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-2 rounded-full score-bar-fill ${color.bar}`}
                          style={{ width: `${matchResult.totalScore}%` }}
                        />
                      </div>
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
            );
          })}
        </div>
      )}

      {/* Summary stats */}
      {matches && matches.length > 0 && (
        <div className="mt-6 card">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Candidate Summary</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            {[
              { label: 'Excellent (80+)', count: matches.filter(m => m.matchResult.totalScore >= 80).length, color: 'text-emerald-600' },
              { label: 'Good (60–79)',    count: matches.filter(m => m.matchResult.totalScore >= 60 && m.matchResult.totalScore < 80).length, color: 'text-blue-600' },
              { label: 'Moderate (40–59)', count: matches.filter(m => m.matchResult.totalScore >= 40 && m.matchResult.totalScore < 60).length, color: 'text-amber-600' },
              { label: 'Low (<40)',       count: matches.filter(m => m.matchResult.totalScore < 40).length, color: 'text-red-600' }
            ].map((item) => (
              <div key={item.label} className="bg-slate-50 rounded-lg p-3">
                <p className={`text-2xl font-bold ${item.color}`}>{item.count}</p>
                <p className="text-xs text-slate-500 mt-0.5">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MatchedStudents;
