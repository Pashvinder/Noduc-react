/*
 * Semantic students data table with sticky header and role-based action columns.
 * Course concept: Semantic HTML table (thead, tbody, scope="col"), list rendering.
 */
import StudentRow from './StudentRow.jsx';

function StudentsTable({ students, canEdit, onView, onEdit, onDelete }) {
  return (
    <div className="card students-table-wrap">
      <table className="students-table">
        <thead>
          <tr>
            <th scope="col">Photo</th>
            <th scope="col" className="col-name">Name</th>
            <th scope="col">Roll No.</th>
            <th scope="col">Department</th>
            <th scope="col" className="col-num">Sem</th>
            <th scope="col" className="col-action">View</th>
            {canEdit && <th scope="col" className="col-action">Edit</th>}
            {canEdit && <th scope="col" className="col-action">Delete</th>}
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <StudentRow
              key={student.id}
              student={student}
              canEdit={canEdit}
              onView={onView}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default StudentsTable;
