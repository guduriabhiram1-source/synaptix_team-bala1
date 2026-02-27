import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { internshipAPI } from '../services/api';
import LoadingSpinner from '../components/Common/LoadingSpinner';

const StatCard = ({ icon, label, value }) => (
  <div className="card flex items-center gap-4">
    <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center text-2xl flex-shrink-0">
      {icon}
    </div>
    <div>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
      <p className="text-sm font-medium text-slate-600">{label}</p>
    </div>
  </div>
);

const RecruiterDashboard = () => {
  const { user } = useAuth();
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    internshipAPI.getMyPostings()
      .then((res) => setInternships(res.data.internships || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const activeCount = internships.filter((i) => i.isActive).length;
  const totalSkillsRequired = internships.reduce((s, i) => s + (i.requiredSkills?.length || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Welcome, {user.name} 👋
          </h1>
          <p className="text-slate-500 mt-1">
            {user.company ? `${user.company} · ` : ''}Manage your internship postings and find the best candidates.
          </p>
        </div>
        <Link to="/recruiter/post-internship" className="btn-primary flex-shrink-0">
          + Post Internship
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard icon="📋" label="Total Postings" value={internships.length} />
        <StatCard icon="✅" label="Active Postings" value={activeCount} />
        <StatCard icon="🎯" label="Total Skills Required" value={totalSkillsRequired} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent postings */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800">Recent Postings</h2>
            {internships.length > 3 && (
              <Link to="/recruiter/internships" className="text-sm text-brand-600 font-medium hover:underline">
                View all →
              </Link>
            )}
          </div>

          {internships.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-4xl mb-3">📋</p>
              <p className="font-semibold text-slate-700 mb-1">No postings yet</p>
              <p className="text-sm text-slate-500 mb-4">
                Post your first internship or project to start matching with students.
              </p>
              <Link to="/recruiter/post-internship" className="btn-primary text-sm">
                Post Internship
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {internships.slice(0, 4).map((internship) => (
                <div key={internship._id} className="card-hover">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className={`badge ${internship.type === 'project' ? 'badge-purple' : 'badge-blue'}`}>
                          {internship.type}
                        </span>
                        <span className={`badge ${internship.isActive ? 'badge-green' : 'badge-red'}`}>
                          {internship.isActive ? 'Active' : 'Closed'}
                        </span>
                        {internship.domain && (
                          <span className="badge badge-yellow">{internship.domain}</span>
                        )}
                      </div>
                      <h3 className="font-semibold text-slate-800">{internship.title}</h3>
                      <p className="text-sm text-slate-500">{internship.company} · {internship.duration} weeks</p>
                    </div>
                    <Link
                      to={`/recruiter/internships/${internship._id}/matches`}
                      className="btn-secondary text-xs flex-shrink-0"
                    >
                      View Matches
                    </Link>
                  </div>

                  {/* Required skills */}
                  <div className="mt-3 flex flex-wrap gap-1">
                    {internship.requiredSkills?.slice(0, 5).map((s) => (
                      <span key={s.name} className="text-xs px-2 py-0.5 bg-brand-50 text-brand-600 rounded-full">
                        {s.name} <span className="opacity-60">· {s.proficiency}/10</span>
                      </span>
                    ))}
                    {internship.requiredSkills?.length > 5 && (
                      <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full">
                        +{internship.requiredSkills.length - 5} more
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {internships.length > 4 && (
                <Link to="/recruiter/internships" className="btn-secondary w-full justify-center text-sm">
                  View all {internships.length} postings
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div>
          <h2 className="text-lg font-bold text-slate-800 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link to="/recruiter/post-internship" className="card-hover flex items-center gap-3 cursor-pointer">
              <span className="text-2xl">➕</span>
              <div>
                <p className="font-semibold text-slate-800 text-sm">Post Internship</p>
                <p className="text-xs text-slate-500">Define required skills & requirements</p>
              </div>
            </Link>
            <Link to="/recruiter/internships" className="card-hover flex items-center gap-3 cursor-pointer">
              <span className="text-2xl">📋</span>
              <div>
                <p className="font-semibold text-slate-800 text-sm">Manage Postings</p>
                <p className="text-xs text-slate-500">Edit or close your internships</p>
              </div>
            </Link>
          </div>

          {/* How it works */}
          <div className="card mt-4">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">How Matching Works</h3>
            <div className="space-y-2.5">
              {[
                { pct: '40%', label: 'Skill Match', color: 'bg-indigo-400' },
                { pct: '25%', label: 'Project Relevance', color: 'bg-blue-400' },
                { pct: '20%', label: 'Experience', color: 'bg-teal-400' },
                { pct: '15%', label: 'Certifications', color: 'bg-purple-400' }
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-xs text-slate-600 mb-0.5">
                    <span>{item.label}</span>
                    <span className="font-semibold">{item.pct}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-1.5 ${item.color} rounded-full`}
                      style={{ width: item.pct }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-3">⚖️ Fair scoring — no bias by college, gender, or background.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecruiterDashboard;
