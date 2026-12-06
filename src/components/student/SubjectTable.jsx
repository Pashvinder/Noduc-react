/*
 * Semantic subject marks table highlighting the lowest-scoring completed row.
 * Course concept: Semantic HTML table, derived subject grades, conditional styling.
 */
import { getSubjectResult } from '../../utils/semesterStats.js';

function SubjectTable({ subjects = [] }) {
  if (!subjects || subjects.length === 0) {
    return null;
  }

  const rows = subjects.map((subj) => ({ subj, res: getSubjectResult(subj) }));
  const completedRows = rows.filter((item) => item.res.total !== null);
  const lowestItem = completedRows.reduce(
    (min, item) => (!min || item.res.total < min.res.total ? item : min),
    null
  );
  const lowestCode = lowestItem ? lowestItem.subj.code : '';

  return (
    <div className="subject-table-wrap">
      <table className="subject-table">
        <thead>
          <tr>
            <th scope="col">Code</th>
            <th scope="col">Subject</th>
            <th scope="col">Credits</th>
            <th scope="col">Internal</th>
            <th scope="col">External</th>
            <th scope="col">Total</th>
            <th scope="col">Grade</th>
            <th scope="col">Points</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ subj, res }) => {
            const isPending = res.status === 'Pending';
            const isLowest = !isPending && subj.code === lowestCode && rows.length > 1;
            return (
              <tr key={subj.code} className={isLowest ? 'subject-row-lowest' : undefined}>
                <td className="tabular-nums">{subj.code}</td>
                <td>{subj.name}</td>
                <td className="tabular-nums">{subj.credits}</td>
                <td className="tabular-nums">{subj.internal ?? '-'}</td>
                <td className="tabular-nums">{isPending ? 'Pending' : subj.external}</td>
                <td className="tabular-nums">{isPending ? 'Pending' : res.total}</td>
                <td>{isPending ? 'Pending' : res.grade}</td>
                <td className="tabular-nums">{isPending ? '-' : res.points}</td>
                <td>{res.status}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default SubjectTable;
