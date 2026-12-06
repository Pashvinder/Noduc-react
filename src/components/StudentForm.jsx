/*
 * Controlled form for creating or editing a student profile with validation.
 * Course concept: Controlled inputs, form validation, ES6 spread/destructuring.
 */
import { useState } from 'react';
import { validateStudent } from '../utils/validators.js';
import Input from './Input.jsx';
import Select from './Select.jsx';
import Button from './Button.jsx';
import '../styles/StudentForm.css';

const BRANCH_OPTIONS = [
  { value: 'CSE', label: 'CSE' },
  { value: 'CSE-AIML', label: 'CSE-AIML' },
  { value: 'ECE', label: 'ECE' },
  { value: 'IT', label: 'IT' },
  { value: 'ME', label: 'ME' },
];

const MOOD_OPTIONS = [
  { value: 'On Fire', label: 'On Fire' },
  { value: 'Grinding', label: 'Grinding' },
  { value: 'Focused', label: 'Focused' },
  { value: 'Chill', label: 'Chill' },
  { value: 'Burnt Out', label: 'Burnt Out' },
];

function formatSkillsText(skills) {
  if (!Array.isArray(skills) || skills.length === 0) {
    return '';
  }
  return skills.map((s) => `${s.name}:${s.level}`).join(', ');
}

function parseSkillsText(text) {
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

function StudentForm({ initialData = null, onSubmit, onCancel, isSubmitting = false }) {
  const [name, setName] = useState(initialData ? initialData.name : '');
  const [rollNo, setRollNo] = useState(initialData ? initialData.rollNo : '');
  const [email, setEmail] = useState(initialData ? initialData.email : '');
  const [branch, setBranch] = useState(initialData ? initialData.branch : 'CSE');
  const [semester, setSemester] = useState(initialData ? String(initialData.semester) : '3');
  const [cgpa, setCgpa] = useState(initialData ? String(initialData.cgpa) : '8.0');
  const [mood, setMood] = useState(initialData ? initialData.mood : 'Focused');
  const [projects, setProjects] = useState(initialData ? String(initialData.projects || 0) : '0');
  const [skillsText, setSkillsText] = useState(
    initialData ? formatSkillsText(initialData.skills) : 'React:80, JavaScript:85'
  );
  const [errors, setErrors] = useState({});

  function validateField(field, nextValues = {}) {
    const formValues = {
      name,
      rollNo,
      email,
      branch,
      semester,
      cgpa,
      ...nextValues,
    };
    const allErrors = validateStudent(formValues);
    setErrors((prev) => ({
      ...prev,
      [field]: allErrors[field] || '',
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const formValues = { name, rollNo, email, branch, semester, cgpa };
    const validationErrors = validateStudent(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      name: name.trim(),
      rollNo: rollNo.trim(),
      email: email.trim(),
      branch,
      semester: Number(semester),
      cgpa: Number(cgpa),
      mood,
      projects: Math.max(0, Number(projects) || 0),
      skills: parseSkillsText(skillsText),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="student-form" noValidate>
      <Input
        id="sf-name"
        label="Full Name"
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          if (errors.name) validateField('name', { name: e.target.value });
        }}
        onBlur={() => validateField('name')}
        error={errors.name}
        required
      />
      <div className="student-form-row">
        <Input
          id="sf-roll"
          label="Roll Number"
          value={rollNo}
          onChange={(e) => {
            setRollNo(e.target.value);
            if (errors.rollNo) validateField('rollNo', { rollNo: e.target.value });
          }}
          onBlur={() => validateField('rollNo')}
          error={errors.rollNo}
          required
        />
        <Input
          id="sf-email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) validateField('email', { email: e.target.value });
          }}
          onBlur={() => validateField('email')}
          error={errors.email}
          required
        />
      </div>
      <div className="student-form-row">
        <Select
          id="sf-branch"
          label="Branch"
          value={branch}
          onChange={(e) => {
            setBranch(e.target.value);
            validateField('branch', { branch: e.target.value });
          }}
          options={BRANCH_OPTIONS}
          error={errors.branch}
          required
        />
        <Input
          id="sf-sem"
          label="Semester (1-8)"
          type="number"
          min="1"
          max="8"
          value={semester}
          onChange={(e) => {
            setSemester(e.target.value);
            if (errors.semester) validateField('semester', { semester: e.target.value });
          }}
          onBlur={() => validateField('semester')}
          error={errors.semester}
          required
        />
      </div>
      <div className="student-form-row">
        <Input
          id="sf-cgpa"
          label="CGPA (0-10)"
          type="number"
          min="0"
          max="10"
          step="0.1"
          value={cgpa}
          onChange={(e) => {
            setCgpa(e.target.value);
            if (errors.cgpa) validateField('cgpa', { cgpa: e.target.value });
          }}
          onBlur={() => validateField('cgpa')}
          error={errors.cgpa}
          required
        />
        <Select id="sf-mood" label="Mood" value={mood} onChange={(e) => setMood(e.target.value)} options={MOOD_OPTIONS} />
      </div>
      <div className="student-form-row">
        <Input id="sf-projects" label="Projects Count" type="number" min="0" value={projects} onChange={(e) => setProjects(e.target.value)} />
        <Input
          id="sf-skills"
          label="Skills (Name:Level)"
          value={skillsText}
          onChange={(e) => setSkillsText(e.target.value)}
          placeholder="React:85, Python:90"
          helperText="Comma-separated pairs, e.g. React:85, Python:90"
        />
      </div>
      <div className="student-form-actions">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : initialData ? 'Save Changes' : 'Add Student'}
        </Button>
      </div>
    </form>
  );
}

export default StudentForm;
