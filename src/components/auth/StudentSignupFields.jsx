/*
 * Student onboarding questions rendered on Signup and unlinked student fallback.
 * Course concept: Reusable form section, controlled inputs, Select/Input composition.
 */
import Input from '../Input.jsx';
import Select from '../Select.jsx';

const BRANCH_OPTIONS = [
  { value: 'CSE', label: 'CSE' },
  { value: 'CSE-AIML', label: 'CSE-AIML' },
  { value: 'ECE', label: 'ECE' },
  { value: 'IT', label: 'IT' },
  { value: 'ME', label: 'ME' },
];

export const INITIAL_STUDENT_DETAILS = {
  rollNo: '',
  branch: 'CSE',
  semester: '1',
  cgpa: '8.0',
  attendance: '85',
  projects: '0',
  internships: '0',
  skillsText: 'React:80, Java:75',
};

export function validateStudentDetails(details) {
  if (!String(details.rollNo || '').trim()) return false;
  const sem = Number(details.semester);
  const cgpa = Number(details.cgpa);
  const att = Number(details.attendance);
  if (!Number.isInteger(sem) || sem < 1 || sem > 8) return false;
  if (details.cgpa === '' || Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10) return false;
  if (details.attendance === '' || Number.isNaN(att) || att < 0 || att > 100) return false;
  return true;
}

function StudentSignupFields({ details, onChange }) {
  function setField(key, val) {
    onChange({ ...details, [key]: val });
  }

  return (
    <div className="login-student-section">
      <div className="login-fields-grid">
        <Input
          id="su-roll"
          label="Roll no."
          value={details.rollNo}
          onChange={(e) => setField('rollNo', e.target.value)}
          placeholder="Roll number"
          required
        />
        <Select
          id="su-branch"
          label="Department"
          value={details.branch}
          onChange={(e) => setField('branch', e.target.value)}
          options={BRANCH_OPTIONS}
          required
        />
        <Input
          id="su-sem"
          label="Semester (1-8)"
          type="number"
          min="1"
          max="8"
          value={details.semester}
          onChange={(e) => setField('semester', e.target.value)}
          placeholder="1 to 8"
          required
        />
        <Input
          id="su-cgpa"
          label="Current CGPA"
          type="number"
          min="0"
          max="10"
          step="0.1"
          value={details.cgpa}
          onChange={(e) => setField('cgpa', e.target.value)}
          placeholder="0 to 10"
          required
        />
        <Input
          id="su-att"
          label="Attendance %"
          type="number"
          min="0"
          max="100"
          value={details.attendance}
          onChange={(e) => setField('attendance', e.target.value)}
          placeholder="0 to 100"
          required
        />
        <Input
          id="su-proj"
          label="Projects"
          type="number"
          min="0"
          value={details.projects}
          onChange={(e) => setField('projects', e.target.value)}
          placeholder="0"
        />
        <Input
          id="su-intern"
          label="Internships"
          type="number"
          min="0"
          value={details.internships}
          onChange={(e) => setField('internships', e.target.value)}
          placeholder="0"
        />
        <Input
          id="su-skills"
          label="Top skills"
          value={details.skillsText}
          onChange={(e) => setField('skillsText', e.target.value)}
          placeholder="React:80, Java:75"
        />
      </div>
    </div>
  );
}

export default StudentSignupFields;
