import React, { useEffect } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'max-w-xl',
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidth} bg-[#0c1017] border border-neutral-800 text-white shadow-2xl p-6 relative`}
        style={{ borderRadius: 0 }}
      >
        <div className="flex items-center justify-between pb-4 border-b border-neutral-800 mb-5">
          <h3 className="text-lg font-semibold tracking-wide text-white">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-white text-xl font-bold bg-transparent border-0 cursor-pointer p-1 leading-none"
            style={{ borderRadius: 0 }}
            aria-label="Close dialog"
          >
            [X]
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
};

export default Modal;

