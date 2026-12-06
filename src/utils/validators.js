/*
 * Validates student form fields and returns an object of field error messages.
 * Course concept: Form validation, pure functions, regular expressions.
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateStudent(formValues) {
  const errors = {};

  if (!formValues.name || !formValues.name.trim()) {
    errors.name = 'Name is required.';
  }

  if (!formValues.rollNo || !formValues.rollNo.trim()) {
    errors.rollNo = 'Roll number is required.';
  }

  if (!formValues.email || !formValues.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(formValues.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!formValues.branch || !formValues.branch.trim()) {
    errors.branch = 'Branch is required.';
  }

  const semesterNum = Number(formValues.semester);
  if (
    formValues.semester === '' ||
    Number.isNaN(semesterNum) ||
    !Number.isInteger(semesterNum) ||
    semesterNum < 1 ||
    semesterNum > 8
  ) {
    errors.semester = 'Semester must be a whole number from 1 to 8.';
  }

  const cgpaNum = Number(formValues.cgpa);
  if (
    formValues.cgpa === '' ||
    Number.isNaN(cgpaNum) ||
    cgpaNum < 0 ||
    cgpaNum > 10
  ) {
    errors.cgpa = 'CGPA must be a number between 0 and 10.';
  }

  if (formValues.internships !== undefined && formValues.internships !== '') {
    const internshipsNum = Number(formValues.internships);
    if (
      Number.isNaN(internshipsNum) ||
      !Number.isInteger(internshipsNum) ||
      internshipsNum < 0
    ) {
      errors.internships = 'Must be a whole number 0 or more.';
    }
  }

  if (formValues.photo && typeof formValues.photo !== 'string') {
    errors.photo = 'Invalid photo.';
  }

  return errors;
}
