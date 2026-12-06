/*
 * Add/Edit and Delete confirmation modals for the Students directory page.
 * Course concept: Modal composition, props callbacks, conditional rendering.
 */
import Modal from './Modal.jsx';
import StudentForm from './StudentForm.jsx';
import Button from './Button.jsx';

function StudentModals({
  isFormOpen,
  editingStudent,
  isSubmitting,
  onFormClose,
  onFormSubmit,
  deletingStudent,
  onDeleteClose,
  onDeleteConfirm,
}) {
  return (
    <>
      <Modal
        isOpen={isFormOpen}
        title={editingStudent ? 'Edit student' : 'Add student'}
        onClose={onFormClose}
      >
        <StudentForm
          initialData={editingStudent}
          isSubmitting={isSubmitting}
          onSubmit={onFormSubmit}
          onCancel={onFormClose}
        />
      </Modal>
      <Modal
        isOpen={Boolean(deletingStudent)}
        title="Delete student"
        onClose={onDeleteClose}
      >
        <p className="delete-confirm-copy">
          Delete <strong>{deletingStudent ? deletingStudent.name : ''}</strong>? This cannot be undone.
        </p>
        <div className="student-form-actions">
          <Button variant="secondary" onClick={onDeleteClose}>Cancel</Button>
          <Button variant="danger" onClick={onDeleteConfirm}>Delete</Button>
        </div>
      </Modal>
    </>
  );
}

export default StudentModals;
