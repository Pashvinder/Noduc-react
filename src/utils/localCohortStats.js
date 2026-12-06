/*
 * Anonymous class-average and subject-average aggregators for localStorage fallback mode.
 * Course concept: Pure array aggregation, >=5 privacy threshold, percentile bands.
 */
export function computeLocalClassStats(allRecords, sem, studentId) {
  const matching = allRecords.filter(
    (r) => Number(r.semester) === Number(sem) && r.sgpa !== null && r.sgpa !== undefined
  );
  if (matching.length < 5) return null;

  const sum = matching.reduce((acc, r) => acc + Number(r.sgpa), 0);
  const avg_sgpa = Number((sum / matching.length).toFixed(2));
  const mine = matching.find((r) => String(r.student_id) === String(studentId));

  let percentile_band = null;
  if (mine) {
    const above = matching.filter((r) => Number(r.sgpa) > Number(mine.sgpa)).length;
    const pct = (above / matching.length) * 100;
    if (pct < 10) percentile_band = 'Top 10%';
    else if (pct < 25) percentile_band = 'Top 25%';
    else if (pct < 50) percentile_band = 'Top 50%';
    else percentile_band = 'Below 50%';
  }
  return { avg_sgpa, student_count: matching.length, percentile_band };
}

export function computeLocalSubjectAverages(allRecords, sem) {
  const matching = allRecords.filter((r) => Number(r.semester) === Number(sem));
  const groups = {};
  for (let i = 0; i < matching.length; i += 1) {
    const subs = matching[i].subjects || [];
    for (let j = 0; j < subs.length; j += 1) {
      const s = subs[j];
      if (s.code && s.external !== null && s.external !== undefined) {
        if (!groups[s.code]) groups[s.code] = { sum: 0, students: new Set(), count: 0 };
        groups[s.code].sum += (Number(s.internal) || 0) + Number(s.external);
        groups[s.code].students.add(String(matching[i].student_id));
        groups[s.code].count += 1;
      }
    }
  }

  const result = {};
  Object.entries(groups).forEach(([code, info]) => {
    if (info.students.size >= 5) {
      result[code] = Number((info.sum / info.count).toFixed(1));
    }
  });
  return result;
}
