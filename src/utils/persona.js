/*
 * Rule-based persona classification for semester and journey Nodus Wrapped stories.
 * Course concept: Pure decision rules, first-match priority, numeric formatting.
 */
export function getSemesterPersona({
  sem = 1,
  sgpa = null,
  sgpaDelta = null,
  attendance = null,
  backlogs = 0,
  projects = 0,
  skillsCount = 0,
  subjectsCount = 0,
  credits = 0,
} = {}) {
  const deltaNum = sgpaDelta !== null && sgpaDelta !== undefined ? Number(sgpaDelta) : null;
  const sgpaNum = sgpa !== null && sgpa !== undefined ? Number(sgpa) : null;
  const attNum = attendance !== null && attendance !== undefined ? Number(attendance) : null;
  const backlogCount = Number(backlogs) || 0;
  const projectCount = Number(projects) || 0;
  const skillTotal = Number(skillsCount) || 0;

  if (deltaNum !== null && deltaNum >= 0.5) {
    return {
      title: 'The Comeback',
      reason: `SGPA rose by ${deltaNum.toFixed(2)} vs semester ${Math.max(1, Number(sem) - 1)}.`,
    };
  }
  if (attNum !== null && attNum >= 90 && backlogCount === 0 && sgpaNum !== null && sgpaNum >= 8) {
    return {
      title: 'The Consistent',
      reason: `${attNum}% attendance, 0 backlogs, and ${sgpaNum.toFixed(2)} SGPA.`,
    };
  }
  if (projectCount >= 3) {
    return {
      title: 'The Builder',
      reason: `${projectCount} projects shipped alongside your coursework.`,
    };
  }
  if (skillTotal >= 8) {
    return {
      title: 'The Collector',
      reason: `${skillTotal} skills tracked across your profile.`,
    };
  }
  if (sgpaNum !== null && sgpaNum >= 9) {
    return {
      title: 'The Topper',
      reason: `Finished the semester with a ${sgpaNum.toFixed(2)} SGPA.`,
    };
  }
  if (sgpaNum !== null) {
    return {
      title: 'The Finisher',
      reason: `Completed ${Number(subjectsCount) || 0} subjects with ${Number(credits) || 0} credits.`,
    };
  }
  return {
    title: 'The Finisher',
    reason: `Completed ${Number(subjectsCount) || 0} subjects in semester ${Number(sem) || 1}.`,
  };
}

export function getJourneyPersona({ sgpas = [], semCount = 0, cgpa = 0 } = {}) {
  const valid = Array.isArray(sgpas)
    ? sgpas.filter((v) => v !== null && v !== undefined && !Number.isNaN(Number(v))).map(Number)
    : [];

  if (valid.length >= 2) {
    let strictlyRising = true;
    for (let i = 1; i < valid.length; i += 1) {
      if (valid[i] <= valid[i - 1]) {
        strictlyRising = false;
        break;
      }
    }
    if (strictlyRising) {
      const start = valid[0].toFixed(2);
      const end = valid[valid.length - 1].toFixed(2);
      return {
        title: 'The Climber',
        reason: `SGPA climbed every semester from ${start} to ${end}.`,
      };
    }

    const minSgpa = Math.min(...valid);
    const maxSgpa = Math.max(...valid);
    if (Number((maxSgpa - minSgpa).toFixed(2)) <= 0.5) {
      return {
        title: 'The Steady One',
        reason: `All ${valid.length} semesters stayed within 0.50 SGPA.`,
      };
    }
  }

  return {
    title: 'The Finisher',
    reason: `Completed ${Number(semCount) || 0} semesters with a ${Number(cgpa || 0).toFixed(2)} CGPA.`,
  };
}
