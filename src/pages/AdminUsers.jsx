/*
 * Admin Users management page for roles and student linking (expanded in Step I).
 * Course concept: Role-gated page, lazy-loaded route target.
 */
import Loader from '../components/Loader.jsx';

function AdminUsers() {
  return (
    <section className="page-section">
      <h1>Users</h1>
      <Loader message="Loading users..." />
    </section>
  );
}

export default AdminUsers;
