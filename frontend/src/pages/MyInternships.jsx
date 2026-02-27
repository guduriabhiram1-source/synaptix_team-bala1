import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { internshipAPI } from '../services/api';
import LoadingSpinner from '../components/Common/LoadingSpinner';

const MyInternships = () => {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const fetchInternships = async () => {
    try {
      const { data } = await internshipAPI.getMyPostings();
      setInternships(data.internships || []);
    } catch {
      toast.error('Failed to load internships.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInternships(); }, []);

  const handleToggleActive = async (internship) => {
    try {
      await internshipAPI.update(internship._id, { isActive: !internship.isActive });
      toast.success(`Internship ${internship.isActive ? 'closed' : 'activated'}!`);
      fetchInternships();
    } catch {
      toast.error('Update failed.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this internship?')) return;
    setDeletingId(id);
    try {
      await internshipAPI.delete(id);
      toast.success('Internship deleted.');
      setInternships(internships.filter((i) => i._id !== id));
    } catch {
      toast.error('Delete failed.');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Postings</h1>
          <p className="text-slate-500 mt-1">{internships.length} internship(s) posted</p>
        </div>
        <Link to="/recruiter/post-internship" className="btn-primary">
          + Post New
        </Link>
      </div>

      {internships.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-4xl mb-3">📋</p>
          <p className="font-semibold text-slate-700 mb-1">No postings yet</p>
          <p className="text-sm text-slate-500 mb-4">Create your first internship posting to start finding candidates.</p>
          <Link to="/recruiter/post-internship" className="btn-primary text-sm">
            Post Internship
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {internships.map((internship) => (
            <div key={internship._id} className="card">
              {/* Header row */}
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={`badge ${internship.type === 'project' ? 'badge-purple' : 'badge-blue'}`}>
                      {internship.type}
                    </span>
                    <span className={`badge ${internship.isActive ? 'badge-green' : 'badge-red'}`}>
                      {internship.isActive ? '● Active' : '○ Closed'}
                    </span>
                    {internship.domain && <span className="badge badge-yellow">{internship.domain}</span>}
                  </div>
                  <h3 className="font-bold text-slate-800 text-lg">{internship.title}</h3>
                  <p className="text-sm text-slate-500">
                    {internship.company} · {internship.duration} weeks · {internship.location}
                    {internship.stipend ? ` · ${internship.stipend}` : ''}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-2 flex-shrink-0">
                  <Link
                    to={`/recruiter/internships/${internship._id}/matches`}
                    className="btn-primary text-sm"
                  >
                    View Matches
                  </Link>
                  <button
                    onClick={() => handleToggleActive(internship)}
                    className="btn-secondary text-sm"
                  >
                    {internship.isActive ? 'Close' : 'Activate'}
                  </button>
                  <button
                    onClick={() => handleDelete(internship._id)}
                    disabled={deletingId === internship._id}
                    className="btn-danger text-sm"
                  >
                    {deletingId === internship._id ? '...' : 'Delete'}
                  </button>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-slate-600 mt-3 line-clamp-2">{internship.description}</p>

              {/* Required Skills */}
              <div className="mt-4">
                <p className="text-xs font-semibold text-slate-500 mb-2">Required Skills</p>
                <div className="flex flex-wrap gap-2">
                  {internship.requiredSkills?.map((skill) => (
                    <div key={skill.name} className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 rounded-lg border border-slate-200">
                      <span className="text-sm font-medium text-slate-700">{skill.name}</span>
                      <span className="text-xs text-slate-400">min {skill.proficiency}/10</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Score weights reminder */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex gap-4 text-xs text-slate-400">
                <span>🎯 Skills 40%</span>
                <span>💼 Projects 25%</span>
                <span>📈 Experience 20%</span>
                <span>🏆 Certs 15%</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyInternships;
