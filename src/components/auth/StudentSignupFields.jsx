/*
 * Student onboarding field rendered on Signup and unlinked student fallback.
 * Collects Roll No. only; Admin and User manage academic credentials, semesters, and marks.
 * Course concept: Reusable form section, controlled input, least-privilege onboarding.
 */
import Input from '../Input.jsx';

export const INITIAL_STUDENT_DETAILS = {
  rollNo: '',
};

export function validateStudentDetails(details) {
  return Boolean(String(details && details.rollNo ? details.rollNo : '').trim());
}

function StudentSignupFields({ details, onChange }) {
  return (
    <div className="login-student-section">
      <Input
        id="su-roll"
        label="Roll no."
        value={details.rollNo}
        onChange={(e) => onChange({ ...details, rollNo: e.target.value })}
        placeholder="Roll number"
        helperText="Academic credentials, semester details, and marks are added and managed by Admin or User."
        required
      />
    </div>
  );
}

export default StudentSignupFields;
