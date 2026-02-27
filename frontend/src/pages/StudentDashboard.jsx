import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileAPI, matchAPI } from '../services/api';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import ScoreBar from '../components/Common/ScoreBar';

const StatCard = ({ icon, label, value, sub }) => (
  <div className="card flex items-center gap-4">
    <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center text-2xl flex-shrink-0">
      {icon}
    </div>
    <div>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
      <p className="text-sm font-medium text-slate-600">{label}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  </div>
);

const StudentDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [topMatches, setTopMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileRes = await profileAPI.get();
        setProfile(profileRes.data.profile);
        setHasProfile(true);

        const matchRes = await matchAPI.getMatchedInternships(user.id);
        setTopMatches((matchRes.data.matches || []).slice(0, 3));
      } catch (err) {
        if (err.response?.status === 404) setHasProfile(false);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.id]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Good to see you, {user.name} 👋
        </h1>
        <p className="text-slate-500 mt-1">Track your profile and find your best internship matches.</p>
      </div>

      {/* Profile incomplete banner */}
      {!hasProfile && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-semibold text-amber-800">Profile not set up yet</p>
              <p className="text-sm text-amber-700">
                Create your profile with skills, projects, and experience to see your personalized matches.
              </p>
            </div>
          </div>
          <Link to="/student/profile" className="btn-primary text-sm flex-shrink-0">
            Create Profile
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon="🎯"
          label="Skills"
          value={profile?.skills?.length || 0}
          sub="in your profile"
        />
        <StatCard
          icon="💼"
          label="Projects"
          value={profile?.projects?.length || 0}
          sub="showcased"
        />
        <StatCard
          icon="📈"
          label="Experience"
          value={`${profile?.experience?.reduce((s, e) => s + e.duration, 0) || 0}mo`}
          sub="total"
        />
        <StatCard
          icon="🏆"
          label="Certifications"
          value={profile?.certifications?.length || 0}
          sub="earned"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top matches */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800">Top Matches</h2>
            {topMatches.length > 0 && (
              <Link to="/student/matches" className="text-sm text-brand-600 font-medium hover:underline">
                View all →
              </Link>
            )}
          </div>

          {topMatches.length === 0 ? (
            <div className="card text-center py-10">
              <p className="text-4xl mb-3">🔍</p>
              <p className="font-semibold text-slate-700">No matches yet</p>
              <p className="text-sm text-slate-500 mt-1 mb-4">
                {hasProfile
                  ? 'No active internships right now. Check back soon!'
                  : 'Set up your profile to see personalized matches.'}
              </p>
              {!hasProfile && (
                <Link to="/student/profile" className="btn-primary text-sm">
                  Create Profile
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {topMatches.map(({ internship, matchResult }) => (
                <div key={internship._id} className="card-hover">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`badge ${internship.type === 'project' ? 'badge-purple' : 'badge-blue'}`}>
                          {internship.type}
                        </span>
                        {internship.domain && (
                          <span className="badge badge-yellow">{internship.domain}</span>
                        )}
                      </div>
                      <h3 className="font-semibold text-slate-800 truncate">{internship.title}</h3>
                      <p className="text-sm text-slate-500">{internship.company}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-2xl font-bold text-brand-600">{matchResult.totalScore}%</div>
                      <div className="text-xs text-slate-500">{matchResult.matchLabel}</div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-2 rounded-full score-bar-fill ${
                          matchResult.totalScore >= 80 ? 'bg-emerald-500' :
                          matchResult.totalScore >= 60 ? 'bg-blue-500' :
                          matchResult.totalScore >= 40 ? 'bg-amber-500' : 'bg-red-400'
                        }`}
                        style={{ width: `${matchResult.totalScore}%` }}
                      />
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {internship.requiredSkills?.slice(0, 4).map((s) => (
                      <span key={s.name} className="badge badge-blue">{s.name}</span>
                    ))}
                    {internship.requiredSkills?.length > 4 && (
                      <span className="badge badge-blue">+{internship.requiredSkills.length - 4}</span>
                    )}
                  </div>
                </div>
              ))}
              <Link to="/student/matches" className="btn-secondary w-full justify-center text-sm">
                View all matches
              </Link>
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div>
          <h2 className="text-lg font-bold text-slate-800 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link to="/student/profile" className="card-hover flex items-center gap-3 cursor-pointer">
              <span className="text-2xl">✏️</span>
              <div>
                <p className="font-semibold text-slate-800 text-sm">
                  {hasProfile ? 'Update Profile' : 'Create Profile'}
                </p>
                <p className="text-xs text-slate-500">Skills, projects & experience</p>
              </div>
            </Link>
            <Link to="/student/matches" className="card-hover flex items-center gap-3 cursor-pointer">
              <span className="text-2xl">🎯</span>
              <div>
                <p className="font-semibold text-slate-800 text-sm">View Matches</p>
                <p className="text-xs text-slate-500">See scored & explained results</p>
              </div>
            </Link>
          </div>

          {/* Profile completeness */}
          {hasProfile && (
            <div className="card mt-4">
              <h3 className="text-sm font-semibold text-slate-700 mb-3">Profile Completeness</h3>
              {[
                { label: 'Skills', done: (profile?.skills?.length || 0) > 0 },
                { label: 'Projects', done: (profile?.projects?.length || 0) > 0 },
                { label: 'Experience', done: (profile?.experience?.length || 0) > 0 },
                { label: 'Certifications', done: (profile?.certifications?.length || 0) > 0 },
                { label: 'Education', done: !!profile?.education?.degree }
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between py-1.5 border-b border-slate-50 last:border-0">
                  <span className="text-xs text-slate-600">{item.label}</span>
                  <span className={`text-xs font-medium ${item.done ? 'text-emerald-600' : 'text-amber-500'}`}>
                    {item.done ? '✓ Done' : '○ Missing'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
