import { useEffect } from 'react';

export default function Modal({ onClose, children }) {
  // lock page scroll + close with Escape
  useEffect(() => {
    document.body.classList.add('modal-open');
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <span className="close" onClick={onClose} aria-label="close">
          &times;
        </span>
        {children}
      </div>
    </div>
  );
}
