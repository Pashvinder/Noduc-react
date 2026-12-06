/*
 * Student Semester detail page (expanded in Step H).
 * Course concept: React Router useParams, lazy-loaded route.
 */
import { useParams } from 'react-router-dom';

function StudentSemester() {
  const { sem } = useParams();
  return (
    <section className="page-section">
      <h1>Semester {sem}</h1>
    </section>
  );
}

export default StudentSemester;
