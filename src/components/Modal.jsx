/*
 * Accessible modal dialog component rendered with composition (children).
 * Course concept: Component composition, useEffect keyboard listener, conditional rendering.
 */
import { useEffect } from 'react';
import { X } from 'lucide-react';
import Button from './Button.jsx';
import '../styles/Modal.css';

function Modal({ isOpen, title, onClose, children }) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <header className="modal-header">
          <h2 id="modal-title" className="modal-title">{title}</h2>
          <Button
            variant="ghost"
            size="small"
            onClick={onClose}
            ariaLabel="Close modal"
          >
            <X size={18} />
          </Button>
        </header>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export default Modal;
