/*
 * Academic and skill input fields for StudentForm (semester, CGPA, projects, internships, skills).
 * Course concept: Component splitting, controlled inputs passed via props.
 */
import Input from './Input.jsx';

function StudentMetricsFields({ values, errors, onChange, onBlur }) {
  return (
    <>
      <div className="student-form-row">
        <Input
          id="sf-sem"
          label="Semester (1-8)"
          type="number"
          min="1"
          max="8"
          value={values.semester}
          placeholder="Semester (1-8)"
          onChange={(e) => onChange('semester', e.target.value)}
          onBlur={() => onBlur('semester')}
          error={errors.semester}
          required
        />
        <Input
          id="sf-cgpa"
          label="CGPA (0-10)"
          type="number"
          min="0"
          max="10"
          step="0.1"
          value={values.cgpa}
          placeholder="CGPA (0-10)"
          onChange={(e) => onChange('cgpa', e.target.value)}
          onBlur={() => onBlur('cgpa')}
          error={errors.cgpa}
          required
        />
      </div>
      <div className="student-form-row">
        <Input
          id="sf-projects"
          label="Projects"
          type="number"
          min="0"
          value={values.projects}
          placeholder="Projects"
          onChange={(e) => onChange('projects', e.target.value)}
        />
        <Input
          id="sf-internships"
          label="Internships"
          type="number"
          min="0"
          value={values.internships}
          placeholder="0"
          onChange={(e) => onChange('internships', e.target.value)}
          onBlur={() => onBlur('internships')}
          error={errors.internships}
        />
      </div>
      <Input
        id="sf-skills"
        label="Skills (Name:Level)"
        value={values.skillsText}
        onChange={(e) => onChange('skillsText', e.target.value)}
        placeholder="React:85, Python:90"
      />
    </>
  );
}

export default StudentMetricsFields;
