/*
 * Helpers to format and parse comma-separated skill:level text strings.
 * Course concept: Pure string/array transformations for controlled form inputs.
 */
export function formatSkillsText(skills) {
  if (!Array.isArray(skills) || skills.length === 0) {
    return '';
  }
  return skills.map((s) => `${s.name}:${s.level}`).join(', ');
}

export function parseSkillsText(text) {
  if (!text.trim()) {
    return [];
  }
  return text
    .split(',')
    .map((part) => {
      const pieces = part.split(':');
      const name = (pieces[0] || '').trim();
      const level = Math.max(0, Math.min(100, Number(pieces[1]) || 75));
      return { name, level };
    })
    .filter((item) => item.name.length > 0);
}
