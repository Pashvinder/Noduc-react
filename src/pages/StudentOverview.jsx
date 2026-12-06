/*
 * Student Overview portal page (expanded in Step H).
 * Course concept: Student-only route target, lazy loading.
 */
import Loader from '../components/Loader.jsx';

function StudentOverview() {
  return (
    <section className="page-section">
      <h1>Student Overview</h1>
      <Loader message="Loading overview..." />
    </section>
  );
}

export default StudentOverview;
