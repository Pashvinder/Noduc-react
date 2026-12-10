/*
 * Controlled form for creating or editing a student profile with validation.
 * Course concept: Controlled inputs, form validation, ES6 spread/destructuring.
 */
import { useState } from 'react';
import { validateStudent } from '../utils/validators.js';
import { formatSkillsText, parseSkillsText } from '../utils/skillsText.js';
import PhotoUploadField from './PhotoUploadField.jsx';
import StudentMetricsFields from './StudentMetricsFields.jsx';
import Input from './Input.jsx';
import Select from './Select.jsx';
import Button from './Button.jsx';
import '../styles/StudentForm.css';

const BRANCH_OPTIONS = [
  { value: 'Pending', label: 'Pending' },
  { value: 'CSE', label: 'CSE' },
  { value: 'CSE-AIML', label: 'CSE-AIML' },
  { value: 'ECE', label: 'ECE' },
  { value: 'IT', label: 'IT' },
  { value: 'ME', label: 'ME' },
];

function StudentForm({ initialData = null, onSubmit, onCancel, isSubmitting = false }) {
  const [form, setForm] = useState({
    photo: initialData ? initialData.photo || '' : '',
    name: initialData ? initialData.name : '',
    rollNo: initialData ? initialData.rollNo : '',
    email: initialData ? initialData.email : '',
    branch: initialData ? initialData.branch : 'CSE',
    semester: initialData ? String(initialData.semester) : '3',
    cgpa: initialData ? String(initialData.cgpa) : '8.0',
    projects: initialData ? String(initialData.projects || 0) : '0',
    internships: initialData ? String(initialData.internships || 0) : '0',
    skillsText: initialData ? formatSkillsText(initialData.skills) : 'React:80, JavaScript:85',
  });
  const [errors, setErrors] = useState({});

  function validateField(field, nextForm = form) {
    const allErrors = validateStudent(nextForm);
    setErrors((prev) => ({ ...prev, [field]: allErrors[field] || '' }));
  }

  function handleFieldChange(field, value) {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);
    if (errors[field]) {
      validateField(field, nextForm);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateStudent(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    onSubmit({
      photo: form.photo,
      name: form.name.trim(),
      rollNo: form.rollNo.trim(),
      email: form.email.trim(),
      branch: form.branch,
      semester: Number(form.semester),
      cgpa: Number(form.cgpa),
      projects: Math.max(0, Number(form.projects) || 0),
      internships: Math.max(0, parseInt(form.internships, 10) || 0),
      skills: parseSkillsText(form.skillsText),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="student-form" noValidate>
      <PhotoUploadField
        photo={form.photo}
        name={form.name}
        onChange={(url) => handleFieldChange('photo', url)}
        disabled={isSubmitting}
      />
      <Input
        id="sf-name"
        label="Full Name"
        value={form.name}
        placeholder="Full name"
        onChange={(e) => handleFieldChange('name', e.target.value)}
        onBlur={() => validateField('name')}
        error={errors.name}
        required
      />
      <div className="student-form-row">
        <Input
          id="sf-roll"
          label="Roll No."
          value={form.rollNo}
          placeholder="Roll no."
          onChange={(e) => handleFieldChange('rollNo', e.target.value)}
          onBlur={() => validateField('rollNo')}
          error={errors.rollNo}
          required
        />
        <Input
          id="sf-email"
          label="Email"
          type="email"
          value={form.email}
          placeholder="Email"
          onChange={(e) => handleFieldChange('email', e.target.value)}
          onBlur={() => validateField('email')}
          error={errors.email}
          required
        />
      </div>
      <Select
        id="sf-branch"
        label="Branch"
        value={form.branch}
        onChange={(e) => handleFieldChange('branch', e.target.value)}
        options={BRANCH_OPTIONS}
        error={errors.branch}
        required
      />
      <StudentMetricsFields
        values={form}
        errors={errors}
        onChange={handleFieldChange}
        onBlur={(field) => validateField(field)}
      />
      <div className="student-form-actions">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : initialData ? 'Save' : 'Add student'}
        </Button>
      </div>
    </form>
  );
}

export default StudentForm;
