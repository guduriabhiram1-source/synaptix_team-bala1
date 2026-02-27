import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { internshipAPI } from '../services/api';

const emptySkill = { name: '', proficiency: 5 };

const DOMAINS = [
  'Web Development', 'Mobile Development', 'Data Science', 'Machine Learning',
  'DevOps / Cloud', 'Cybersecurity', 'UI/UX Design', 'Game Development',
  'Embedded Systems', 'Blockchain', 'Other'
];

const PostInternship = () => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: '',
    company: '',
    description: '',
    domain: '',
    duration: 8,
    type: 'internship',
    location: 'Remote',
    stipend: ''
  });

  const [requiredSkills, setRequiredSkills] = useState([]);
  const [newSkill, setNewSkill] = useState(emptySkill);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addSkill = () => {
    if (!newSkill.name.trim()) { toast.error('Skill name is required'); return; }
    if (requiredSkills.find(s => s.name.toLowerCase() === newSkill.name.toLowerCase())) {
      toast.error('This skill is already added'); return;
    }
    setRequiredSkills([...requiredSkills, { name: newSkill.name.trim(), proficiency: newSkill.proficiency }]);
    setNewSkill(emptySkill);
  };

  const removeSkill = (i) => setRequiredSkills(requiredSkills.filter((_, j) => j !== i));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (requiredSkills.length === 0) {
      toast.error('Add at least one required skill'); return;
    }
    setSaving(true);
    try {
      await internshipAPI.post({ ...form, requiredSkills });
      toast.success('Internship posted successfully!');
      navigate('/recruiter/internships');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post internship.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Post an Internship / Project</h1>
        <p className="text-slate-500 mt-1">
          Define the required skills — our algorithm will rank candidates by skill fit, projects, experience, and certifications.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic details */}
        <div className="card space-y-4">
          <h2 className="text-base font-semibold text-slate-800">Basic Details</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Title *</label>
              <input name="title" value={form.title} onChange={handleChange} required
                placeholder="e.g. Frontend Developer Intern" className="input" />
            </div>
            <div>
              <label className="label">Company *</label>
              <input name="company" value={form.company} onChange={handleChange} required
                placeholder="Your company name" className="input" />
            </div>
          </div>

          <div>
            <label className="label">Description *</label>
            <textarea name="description" value={form.description} onChange={handleChange}
              required rows={4} placeholder="Describe the role, responsibilities, and what the intern will learn..."
              className="input resize-none" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="label">Type</label>
              <select name="type" value={form.type} onChange={handleChange} className="input">
                <option value="internship">Internship</option>
                <option value="project">Project</option>
              </select>
            </div>
            <div>
              <label className="label">Domain</label>
              <select name="domain" value={form.domain} onChange={handleChange} className="input">
                <option value="">Select domain</option>
                {DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Duration (weeks)</label>
              <input name="duration" type="number" min="1" value={form.duration}
                onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Location</label>
              <select name="location" value={form.location} onChange={handleChange} className="input">
                <option value="Remote">Remote</option>
                <option value="On-site">On-site</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Stipend / Compensation <span className="text-slate-400 font-normal">(optional)</span></label>
            <input name="stipend" value={form.stipend} onChange={handleChange}
              placeholder="e.g. ₹10,000/month or Unpaid" className="input" />
          </div>
        </div>

        {/* Required Skills */}
        <div className="card">
          <h2 className="text-base font-semibold text-slate-800 mb-1">Required Skills *</h2>
          <p className="text-xs text-slate-500 mb-4">
            Set the minimum proficiency level (1–10) for each required skill. Candidates will be scored based on how closely they match.
          </p>

          {/* Add skill */}
          <div className="flex gap-2 mb-4 flex-wrap">
            <input
              value={newSkill.name}
              onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
              placeholder="Skill name (e.g. Python)"
              className="input flex-1 min-w-0"
            />
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-xs text-slate-500 w-24">Min level: {newSkill.proficiency}/10</span>
              <input
                type="range" min="1" max="10" step="1"
                value={newSkill.proficiency}
                onChange={(e) => setNewSkill({ ...newSkill, proficiency: Number(e.target.value) })}
                className="w-28 accent-brand-600"
              />
            </div>
            <button type="button" onClick={addSkill} className="btn-primary text-sm flex-shrink-0">
              Add Skill
            </button>
          </div>

          {/* Skills list */}
          {requiredSkills.length === 0 ? (
            <div className="text-center py-6 border-2 border-dashed border-slate-200 rounded-xl">
              <p className="text-sm text-slate-400">No required skills added yet. Add at least one.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {requiredSkills.map((skill, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-slate-700">{skill.name}</span>
                      <span className="text-xs text-slate-500">Min: {skill.proficiency}/10</span>
                    </div>
                    <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-1.5 bg-brand-500 rounded-full"
                        style={{ width: `${(skill.proficiency / 10) * 100}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSkill(i)}
                    className="text-red-400 hover:text-red-600 text-lg leading-none"
                  >×</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* How scoring works */}
        <div className="p-4 bg-brand-50 border border-brand-100 rounded-xl">
          <h3 className="text-sm font-semibold text-brand-800 mb-2">⚙️ How candidates will be scored</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            {[
              { label: 'Skill Match', pct: '40%', color: 'text-indigo-600' },
              { label: 'Projects',    pct: '25%', color: 'text-blue-600'   },
              { label: 'Experience',  pct: '20%', color: 'text-teal-600'   },
              { label: 'Certifications', pct: '15%', color: 'text-purple-600' }
            ].map((item) => (
              <div key={item.label} className="bg-white rounded-lg p-2">
                <p className={`text-lg font-bold ${item.color}`}>{item.pct}</p>
                <p className="text-xs text-slate-500">{item.label}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-brand-700 mt-2">
            ⚖️ Fair algorithm — no bias by college, gender, or personal background.
          </p>
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn-ghost">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary px-8">
            {saving ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Posting...
              </>
            ) : 'Post Internship'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostInternship;
