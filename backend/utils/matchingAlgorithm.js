/**
 * Explainable Skill-Based Matching Algorithm
 * ============================================
 *
 * Scoring Breakdown (total = 100 points):
 *   - Skill Match:         40% — Core technical fit
 *   - Project Relevance:   25% — Practical application
 *   - Experience:          20% — Work history (CAPPED at 24 months for fairness)
 *   - Certifications:      15% — Validated knowledge
 *
 * Fairness Principles:
 *   - No gender, caste, religion, or ethnicity attributes used
 *   - No college/institution name bias
 *   - Experience capped to prevent unfair advantage by privilege
 *   - All scores normalized to 0–100
 *   - Skill matching is case-insensitive
 */

const WEIGHTS = {
  skill: 40,
  project: 25,
  experience: 20,
  certification: 15
};

// Cap experience at 24 months (2 years) to prevent advantage of long privilege
const EXPERIENCE_CAP_MONTHS = 24;

// Helper: normalize strings for comparison
const normalize = (str) => (str || '').toLowerCase().trim();

// ─────────────────────────────────────────────────────────────
//  SKILL MATCH SCORE (0 – 40 points)
// ─────────────────────────────────────────────────────────────
function calcSkillScore(studentSkills, requiredSkills) {
  if (!requiredSkills || requiredSkills.length === 0) {
    return {
      score: WEIGHTS.skill,
      matchedCount: 0,
      totalRequired: 0,
      matchedSkills: [],
      missingSkills: []
    };
  }

  if (!studentSkills || studentSkills.length === 0) {
    return {
      score: 0,
      matchedCount: 0,
      totalRequired: requiredSkills.length,
      matchedSkills: [],
      missingSkills: requiredSkills.map((s) => s.name)
    };
  }

  let totalWeight = 0;
  let achievedWeight = 0;
  const matchedSkills = [];
  const missingSkills = [];

  for (const req of requiredSkills) {
    const reqWeight = req.proficiency; // weight = required proficiency level
    totalWeight += reqWeight;

    const match = studentSkills.find(
      (s) => normalize(s.name) === normalize(req.name)
    );

    if (match) {
      // Partial credit if below required level; full credit if at or above
      const ratio = Math.min(match.proficiency, req.proficiency) / req.proficiency;
      achievedWeight += reqWeight * ratio;
      matchedSkills.push({
        name: req.name,
        studentLevel: match.proficiency,
        requiredLevel: req.proficiency,
        ratio: parseFloat(ratio.toFixed(2))
      });
    } else {
      missingSkills.push(req.name);
    }
  }

  const normalized = totalWeight > 0 ? achievedWeight / totalWeight : 1;

  return {
    score: normalized * WEIGHTS.skill,
    matchedCount: matchedSkills.length,
    totalRequired: requiredSkills.length,
    matchedSkills,
    missingSkills
  };
}

// ─────────────────────────────────────────────────────────────
//  PROJECT RELEVANCE SCORE (0 – 25 points)
// ─────────────────────────────────────────────────────────────
function calcProjectScore(projects, requiredSkills) {
  if (!requiredSkills || requiredSkills.length === 0) {
    return { score: WEIGHTS.project, relevantProjects: [] };
  }

  if (!projects || projects.length === 0) {
    return { score: 0, relevantProjects: [] };
  }

  const requiredNames = requiredSkills.map((s) => normalize(s.name));
  const relevantProjects = [];
  let bestRatio = 0;

  for (const project of projects) {
    const techStack = (project.techStack || []).map(normalize);
    const matched = techStack.filter((t) => requiredNames.includes(t));
    const ratio = requiredNames.length > 0 ? matched.length / requiredNames.length : 0;

    if (matched.length > 0) {
      relevantProjects.push({
        title: project.title,
        matchedTech: matched,
        matchRatio: parseFloat(ratio.toFixed(2))
      });
    }

    if (ratio > bestRatio) bestRatio = ratio;
  }

  // Judge by best project — student should be assessed on strongest work
  return {
    score: Math.min(bestRatio, 1) * WEIGHTS.project,
    relevantProjects
  };
}

// ─────────────────────────────────────────────────────────────
//  EXPERIENCE SCORE (0 – 20 points, CAPPED for fairness)
// ─────────────────────────────────────────────────────────────
function calcExperienceScore(experience, requiredSkills) {
  if (!experience || experience.length === 0) {
    return { score: 0, relevantExperience: [], totalMonths: 0, cappedMonths: 0 };
  }

  const requiredNames = (requiredSkills || []).map((s) => normalize(s.name));
  const relevantExperience = [];
  let totalRelevantMonths = 0;

  for (const exp of experience) {
    const expSkills = (exp.skills || []).map(normalize);
    const isRelevant =
      requiredNames.length === 0 || expSkills.some((s) => requiredNames.includes(s));

    if (isRelevant) {
      const matchedSkills = expSkills.filter((s) => requiredNames.includes(s));
      relevantExperience.push({
        company: exp.company,
        role: exp.role,
        duration: exp.duration,
        matchedSkills
      });
      totalRelevantMonths += exp.duration;
    }
  }

  // Cap to prevent advantage of those with more industry access
  const cappedMonths = Math.min(totalRelevantMonths, EXPERIENCE_CAP_MONTHS);
  const ratio = cappedMonths / EXPERIENCE_CAP_MONTHS;

  return {
    score: ratio * WEIGHTS.experience,
    relevantExperience,
    totalMonths: totalRelevantMonths,
    cappedMonths
  };
}

// ─────────────────────────────────────────────────────────────
//  CERTIFICATION SCORE (0 – 15 points)
// ─────────────────────────────────────────────────────────────
function calcCertificationScore(certifications, requiredSkills) {
  if (!certifications || certifications.length === 0) {
    return { score: 0, relevantCertifications: [] };
  }

  if (!requiredSkills || requiredSkills.length === 0) {
    return { score: WEIGHTS.certification, relevantCertifications: [] };
  }

  const requiredNames = requiredSkills.map((s) => normalize(s.name));
  const relevantCertifications = [];

  for (const cert of certifications) {
    const certSkills = (cert.skills || []).map(normalize);
    const matched = certSkills.filter((s) => requiredNames.includes(s));
    if (matched.length > 0) {
      relevantCertifications.push({
        name: cert.name,
        issuer: cert.issuer,
        matchedSkills: matched
      });
    }
  }

  // Normalized by required skills count (capped so more certs don't give unbounded bonus)
  const normalizedRatio =
    Math.min(relevantCertifications.length, requiredNames.length) / requiredNames.length;

  return {
    score: normalizedRatio * WEIGHTS.certification,
    relevantCertifications
  };
}

// ─────────────────────────────────────────────────────────────
//  EXPLANATION GENERATOR
// ─────────────────────────────────────────────────────────────
function generateExplanation(skillRes, projectRes, expRes, certRes) {
  const explanation = [];

  // ── Skill explanation ──
  const skillPct = Math.round((skillRes.score / WEIGHTS.skill) * 100);
  let skillDetail;

  if (skillRes.totalRequired === 0) {
    skillDetail = 'No specific skill requirements set for this position — open to all.';
  } else if (skillRes.matchedCount === 0) {
    skillDetail =
      `You do not match any of the ${skillRes.totalRequired} required skill(s). ` +
      `Skills needed: ${skillRes.missingSkills.join(', ')}.`;
  } else {
    const avgProf = (
      skillRes.matchedSkills.reduce((s, x) => s + x.studentLevel, 0) /
      skillRes.matchedSkills.length
    ).toFixed(1);
    skillDetail =
      `You match ${skillRes.matchedCount} of ${skillRes.totalRequired} required skills ` +
      `with an average proficiency of ${avgProf}/10. ` +
      `Matched: ${skillRes.matchedSkills
        .map((s) => `${s.name} (your level: ${s.studentLevel}/10, required: ${s.requiredLevel}/10)`)
        .join('; ')}.`;
    if (skillRes.missingSkills.length > 0) {
      skillDetail += ` Missing skills: ${skillRes.missingSkills.join(', ')}.`;
    }
  }

  explanation.push({
    category: 'Skill Alignment',
    icon: 'target',
    score: Math.round(skillRes.score),
    maxScore: WEIGHTS.skill,
    percentage: skillPct,
    detail: skillDetail
  });

  // ── Project explanation ──
  const projPct = Math.round((projectRes.score / WEIGHTS.project) * 100);
  let projDetail;

  if (projectRes.relevantProjects.length === 0) {
    projDetail = 'None of your projects directly use the required technologies for this role.';
  } else {
    projDetail =
      `${projectRes.relevantProjects.length} of your project(s) are relevant: ` +
      projectRes.relevantProjects
        .map((p) => `"${p.title}" (uses: ${p.matchedTech.join(', ')})`)
        .join('; ') + '.';
  }

  explanation.push({
    category: 'Project Relevance',
    icon: 'briefcase',
    score: Math.round(projectRes.score),
    maxScore: WEIGHTS.project,
    percentage: projPct,
    detail: projDetail
  });

  // ── Experience explanation ──
  const expPct = Math.round((expRes.score / WEIGHTS.experience) * 100);
  let expDetail;

  if (expRes.relevantExperience.length === 0) {
    expDetail = 'No relevant work experience found for this role.';
  } else {
    expDetail =
      `${expRes.totalMonths} month(s) of relevant experience across ` +
      `${expRes.relevantExperience.length} position(s): ` +
      expRes.relevantExperience
        .map((e) => `${e.role} at ${e.company} (${e.duration} months)`)
        .join('; ') + '.';
    if (expRes.totalMonths > EXPERIENCE_CAP_MONTHS) {
      expDetail +=
        ` (Score capped at ${EXPERIENCE_CAP_MONTHS} months to ensure fair evaluation for all candidates.)`;
    }
  }

  explanation.push({
    category: 'Experience Relevance',
    icon: 'trending-up',
    score: Math.round(expRes.score),
    maxScore: WEIGHTS.experience,
    percentage: expPct,
    detail: expDetail
  });

  // ── Certification explanation ──
  const certPct = Math.round((certRes.score / WEIGHTS.certification) * 100);
  let certDetail;

  if (certRes.relevantCertifications.length === 0) {
    certDetail = 'No relevant certifications found for this role.';
  } else {
    certDetail =
      `${certRes.relevantCertifications.length} relevant certification(s): ` +
      certRes.relevantCertifications
        .map((c) => `"${c.name}" by ${c.issuer}`)
        .join('; ') + '.';
  }

  explanation.push({
    category: 'Certification Contribution',
    icon: 'award',
    score: Math.round(certRes.score),
    maxScore: WEIGHTS.certification,
    percentage: certPct,
    detail: certDetail
  });

  return explanation;
}

// ─────────────────────────────────────────────────────────────
//  MAIN: Calculate full match score for a student ↔ internship pair
// ─────────────────────────────────────────────────────────────
function calculateMatchScore(profile, internship) {
  const skillRes = calcSkillScore(profile.skills, internship.requiredSkills);
  const projectRes = calcProjectScore(profile.projects, internship.requiredSkills);
  const expRes = calcExperienceScore(profile.experience, internship.requiredSkills);
  const certRes = calcCertificationScore(profile.certifications, internship.requiredSkills);

  const rawTotal = skillRes.score + projectRes.score + expRes.score + certRes.score;
  const totalScore = Math.min(Math.round(rawTotal), 100);

  const explanation = generateExplanation(skillRes, projectRes, expRes, certRes);

  // Determine match quality label
  let matchLabel;
  if (totalScore >= 80) matchLabel = 'Excellent Match';
  else if (totalScore >= 60) matchLabel = 'Good Match';
  else if (totalScore >= 40) matchLabel = 'Moderate Match';
  else matchLabel = 'Low Match';

  return {
    totalScore,
    matchLabel,
    breakdown: {
      skillScore: Math.round(skillRes.score),
      projectScore: Math.round(projectRes.score),
      experienceScore: Math.round(expRes.score),
      certificationScore: Math.round(certRes.score)
    },
    explanation,
    fairnessNote:
      'This score is based solely on technical skills, projects, experience, and certifications. ' +
      'No personal attributes (gender, caste, religion, college name) are considered.'
  };
}

module.exports = { calculateMatchScore };
