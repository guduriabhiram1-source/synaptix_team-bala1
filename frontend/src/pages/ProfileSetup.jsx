import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { profileAPI } from '../services/api';
import LoadingSpinner from '../components/Common/LoadingSpinner';

const TABS = ['Skills', 'Projects', 'Experience', 'Certifications', 'Education'];

const emptySkill  = { name: '', proficiency: 5 };
const emptyProject= { title: '', description: '', techStack: '', duration: 1, link: '' };
const emptyExp    = { company: '', role: '', duration: 1, skills: '', description: '' };
const emptyCert   = { name: '', issuer: '', skills: '', year: '' };

const ProfileSetup = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [bio, setBio] = useState('');
  const [linkedIn, setLinkedIn] = useState('');
  const [github, setGithub] = useState('');
  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [experience, setExperience] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [education, setEducation] = useState({ degree: '', field: '', graduationYear: '' });

  // "add new" temp state
  const [newSkill,   setNewSkill]   = useState(emptySkill);
  const [newProject, setNewProject] = useState(emptyProject);
  const [newExp,     setNewExp]     = useState(emptyExp);
  const [newCert,    setNewCert]    = useState(emptyCert);

  useEffect(() => {
    profileAPI.get()
      .then(({ data }) => {
        const p = data.profile;
        setBio(p.bio || '');
        setLinkedIn(p.linkedIn || '');
        setGithub(p.github || '');
        setSkills(p.skills || []);
        setProjects(p.projects?.map(proj => ({
          ...proj, techStack: Array.isArray(proj.techStack) ? proj.techStack.join(', ') : proj.techStack
        })) || []);
        setExperience(p.experience?.map(e => ({
          ...e, skills: Array.isArray(e.skills) ? e.skills.join(', ') : e.skills
        })) || []);
        setCertifications(p.certifications?.map(c => ({
          ...c, skills: Array.isArray(c.skills) ? c.skills.join(', ') : c.skills
        })) || []);
        setEducation(p.education || { degree: '', field: '', graduationYear: '' });
      })
      .catch(() => { /* Profile doesn't exist yet — that's fine */ })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        bio, linkedIn, github,
        skills,
        projects: projects.map(p => ({
          ...p, techStack: typeof p.techStack === 'string'
            ? p.techStack.split(',').map(t => t.trim()).filter(Boolean)
            : p.techStack
        })),
        experience: experience.map(e => ({
          ...e, skills: typeof e.skills === 'string'
            ? e.skills.split(',').map(s => s.trim()).filter(Boolean)
            : e.skills
        })),
        certifications: certifications.map(c => ({
          ...c, skills: typeof c.skills === 'string'
            ? c.skills.split(',').map(s => s.trim()).filter(Boolean)
            : c.skills
        })),
        education
      };

      await profileAPI.update(payload);
      toast.success('Profile saved successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">My Profile</h1>
        <p className="text-slate-500 mt-1">
          Complete your profile to get accurate match scores. No college name is required — our algorithm is bias-free.
        </p>
      </div>

      {/* Bio & Links */}
      <div className="card mb-6">
        <h2 className="text-base font-semibold text-slate-800 mb-4">Basic Information</h2>
        <div className="space-y-4">
          <div>
            <label className="label">Bio <span className="text-slate-400 font-normal">(optional)</span></label>
            <textarea
              value={bio} onChange={(e) => setBio(e.target.value)}
              rows={3} maxLength={500} placeholder="Brief introduction about yourself..."
              className="input resize-none"
            />
            <p className="text-xs text-slate-400 mt-1">{bio.length}/500</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">LinkedIn URL</label>
              <input value={linkedIn} onChange={(e) => setLinkedIn(e.target.value)}
                placeholder="https://linkedin.com/in/..." className="input" />
            </div>
            <div>
              <label className="label">GitHub URL</label>
              <input value={github} onChange={(e) => setGithub(e.target.value)}
                placeholder="https://github.com/..." className="input" />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="flex gap-1 mb-6 border-b border-slate-100 pb-4 overflow-x-auto">
          {TABS.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === i
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* ── SKILLS ── */}
        {activeTab === 0 && (
          <div>
            <p className="text-xs text-slate-500 mb-4">
              Add your technical skills with a proficiency level from 1 (beginner) to 10 (expert).
            </p>
            {/* Add new skill */}
            <div className="flex gap-2 mb-4 flex-wrap">
              <input
                value={newSkill.name}
                onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                placeholder="Skill name (e.g. React)"
                className="input flex-1 min-w-0"
              />
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-xs text-slate-500 w-20">Level: {newSkill.proficiency}/10</span>
                <input
                  type="range" min="1" max="10" step="1"
                  value={newSkill.proficiency}
                  onChange={(e) => setNewSkill({ ...newSkill, proficiency: Number(e.target.value) })}
                  className="w-28 accent-brand-600"
                />
              </div>
              <button
                onClick={() => {
                  if (!newSkill.name.trim()) { toast.error('Skill name is required'); return; }
                  setSkills([...skills, { name: newSkill.name.trim(), proficiency: newSkill.proficiency }]);
                  setNewSkill(emptySkill);
                }}
                className="btn-primary text-sm"
              >
                Add
              </button>
            </div>

            {/* Skills list */}
            {skills.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-6">No skills added yet.</p>
            ) : (
              <div className="space-y-2">
                {skills.map((skill, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-slate-700">{skill.name}</span>
                        <span className="text-xs text-slate-500">{skill.proficiency}/10</span>
                      </div>
                      <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-1.5 bg-brand-500 rounded-full"
                          style={{ width: `${(skill.proficiency / 10) * 100}%` }}
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => setSkills(skills.filter((_, j) => j !== i))}
                      className="text-red-400 hover:text-red-600 text-lg leading-none"
                    >×</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── PROJECTS ── */}
        {activeTab === 1 && (
          <div>
            <p className="text-xs text-slate-500 mb-4">
              Add projects that showcase your skills. Tech stack should list technologies separated by commas.
            </p>
            {/* Add new project */}
            <div className="p-4 bg-slate-50 rounded-xl mb-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="label">Project Title *</label>
                  <input value={newProject.title}
                    onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                    placeholder="e.g. E-commerce App" className="input" />
                </div>
                <div>
                  <label className="label">Duration (months)</label>
                  <input type="number" min="1" value={newProject.duration}
                    onChange={(e) => setNewProject({ ...newProject, duration: Number(e.target.value) })}
                    className="input" />
                </div>
              </div>
              <div>
                <label className="label">Tech Stack (comma-separated) *</label>
                <input value={newProject.techStack}
                  onChange={(e) => setNewProject({ ...newProject, techStack: e.target.value })}
                  placeholder="React, Node.js, MongoDB, Tailwind" className="input" />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea value={newProject.description} rows={2}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  placeholder="What did you build and what problem did it solve?" className="input resize-none" />
              </div>
              <div>
                <label className="label">Project Link (optional)</label>
                <input value={newProject.link}
                  onChange={(e) => setNewProject({ ...newProject, link: e.target.value })}
                  placeholder="https://github.com/..." className="input" />
              </div>
              <button
                onClick={() => {
                  if (!newProject.title.trim() || !newProject.techStack.trim()) {
                    toast.error('Title and tech stack are required'); return;
                  }
                  setProjects([...projects, { ...newProject }]);
                  setNewProject(emptyProject);
                }}
                className="btn-primary text-sm"
              >
                Add Project
              </button>
            </div>

            {/* Projects list */}
            {projects.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">No projects added yet.</p>
            ) : (
              <div className="space-y-3">
                {projects.map((proj, i) => (
                  <div key={i} className="p-4 border border-slate-100 rounded-xl">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-slate-800">{proj.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{proj.duration} month(s)</p>
                        {proj.description && <p className="text-xs text-slate-500 mt-1">{proj.description}</p>}
                        <div className="flex flex-wrap gap-1 mt-2">
                          {(typeof proj.techStack === 'string' ? proj.techStack.split(',') : proj.techStack)
                            .map(t => t.trim()).filter(Boolean).map((tech) => (
                              <span key={tech} className="badge badge-blue">{tech}</span>
                            ))}
                        </div>
                      </div>
                      <button
                        onClick={() => setProjects(projects.filter((_, j) => j !== i))}
                        className="text-red-400 hover:text-red-600 text-lg leading-none ml-2"
                      >×</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── EXPERIENCE ── */}
        {activeTab === 2 && (
          <div>
            <p className="text-xs text-slate-500 mb-4">
              Add your work experience. Experience impact is capped at 24 months in the algorithm to ensure fair evaluation.
            </p>
            <div className="p-4 bg-slate-50 rounded-xl mb-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="label">Company *</label>
                  <input value={newExp.company}
                    onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
                    placeholder="Company name" className="input" />
                </div>
                <div>
                  <label className="label">Role *</label>
                  <input value={newExp.role}
                    onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
                    placeholder="e.g. Frontend Intern" className="input" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="label">Duration (months) *</label>
                  <input type="number" min="1" value={newExp.duration}
                    onChange={(e) => setNewExp({ ...newExp, duration: Number(e.target.value) })}
                    className="input" />
                </div>
                <div>
                  <label className="label">Skills Used (comma-separated)</label>
                  <input value={newExp.skills}
                    onChange={(e) => setNewExp({ ...newExp, skills: e.target.value })}
                    placeholder="React, TypeScript, REST APIs" className="input" />
                </div>
              </div>
              <div>
                <label className="label">Description (optional)</label>
                <textarea value={newExp.description} rows={2}
                  onChange={(e) => setNewExp({ ...newExp, description: e.target.value })}
                  placeholder="What did you work on?" className="input resize-none" />
              </div>
              <button
                onClick={() => {
                  if (!newExp.company.trim() || !newExp.role.trim()) {
                    toast.error('Company and role are required'); return;
                  }
                  setExperience([...experience, { ...newExp }]);
                  setNewExp(emptyExp);
                }}
                className="btn-primary text-sm"
              >
                Add Experience
              </button>
            </div>

            {experience.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">No experience added yet.</p>
            ) : (
              <div className="space-y-3">
                {experience.map((exp, i) => (
                  <div key={i} className="p-4 border border-slate-100 rounded-xl">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-slate-800">{exp.role}</p>
                        <p className="text-xs text-slate-500">{exp.company} · {exp.duration} month(s)</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {(typeof exp.skills === 'string' ? exp.skills.split(',') : exp.skills)
                            .map(s => s.trim()).filter(Boolean).map((skill) => (
                              <span key={skill} className="badge badge-blue">{skill}</span>
                            ))}
                        </div>
                      </div>
                      <button
                        onClick={() => setExperience(experience.filter((_, j) => j !== i))}
                        className="text-red-400 hover:text-red-600 text-lg leading-none ml-2"
                      >×</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── CERTIFICATIONS ── */}
        {activeTab === 3 && (
          <div>
            <p className="text-xs text-slate-500 mb-4">
              Add certifications that validate your technical skills.
            </p>
            <div className="p-4 bg-slate-50 rounded-xl mb-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="label">Certification Name *</label>
                  <input value={newCert.name}
                    onChange={(e) => setNewCert({ ...newCert, name: e.target.value })}
                    placeholder="e.g. AWS Cloud Practitioner" className="input" />
                </div>
                <div>
                  <label className="label">Issuer *</label>
                  <input value={newCert.issuer}
                    onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                    placeholder="e.g. Amazon Web Services" className="input" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="label">Related Skills (comma-separated)</label>
                  <input value={newCert.skills}
                    onChange={(e) => setNewCert({ ...newCert, skills: e.target.value })}
                    placeholder="AWS, Cloud, DevOps" className="input" />
                </div>
                <div>
                  <label className="label">Year (optional)</label>
                  <input type="number" min="2000" max="2030" value={newCert.year}
                    onChange={(e) => setNewCert({ ...newCert, year: e.target.value })}
                    placeholder="2024" className="input" />
                </div>
              </div>
              <button
                onClick={() => {
                  if (!newCert.name.trim() || !newCert.issuer.trim()) {
                    toast.error('Name and issuer are required'); return;
                  }
                  setCertifications([...certifications, { ...newCert }]);
                  setNewCert(emptyCert);
                }}
                className="btn-primary text-sm"
              >
                Add Certification
              </button>
            </div>

            {certifications.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">No certifications added yet.</p>
            ) : (
              <div className="space-y-3">
                {certifications.map((cert, i) => (
                  <div key={i} className="p-4 border border-slate-100 rounded-xl">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-slate-800">{cert.name}</p>
                        <p className="text-xs text-slate-500">{cert.issuer}{cert.year ? ` · ${cert.year}` : ''}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {(typeof cert.skills === 'string' ? cert.skills.split(',') : cert.skills)
                            .map(s => s.trim()).filter(Boolean).map((skill) => (
                              <span key={skill} className="badge badge-purple">{skill}</span>
                            ))}
                        </div>
                      </div>
                      <button
                        onClick={() => setCertifications(certifications.filter((_, j) => j !== i))}
                        className="text-red-400 hover:text-red-600 text-lg leading-none ml-2"
                      >×</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── EDUCATION ── */}
        {activeTab === 4 && (
          <div>
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 rounded-lg flex gap-2">
              <span>⚖️</span>
              <p className="text-xs text-emerald-700">
                We do NOT ask for your college or university name. Our matching algorithm is designed to be
                fair and free from institutional bias.
              </p>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Degree Level</label>
                  <select
                    value={education.degree}
                    onChange={(e) => setEducation({ ...education, degree: e.target.value })}
                    className="input"
                  >
                    <option value="">Select degree</option>
                    <option value="High School">High School</option>
                    <option value="Diploma">Diploma</option>
                    <option value="Bachelor's">Bachelor's</option>
                    <option value="Master's">Master's</option>
                    <option value="PhD">PhD</option>
                    <option value="Self-taught">Self-taught</option>
                  </select>
                </div>
                <div>
                  <label className="label">Field of Study</label>
                  <input
                    value={education.field}
                    onChange={(e) => setEducation({ ...education, field: e.target.value })}
                    placeholder="e.g. Computer Science, Electronics"
                    className="input"
                  />
                </div>
              </div>
              <div>
                <label className="label">Graduation Year (or Expected)</label>
                <input
                  type="number" min="2000" max="2035"
                  value={education.graduationYear}
                  onChange={(e) => setEducation({ ...education, graduationYear: Number(e.target.value) })}
                  placeholder="2025"
                  className="input"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Save button */}
      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary px-8"
        >
          {saving ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Saving...
            </>
          ) : 'Save Profile'}
        </button>
      </div>
    </div>
  );
};

export default ProfileSetup;
