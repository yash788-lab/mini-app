import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const BottomSheet = ({ isOpen, onClose, title, children }) => {
  const [mounted, setMounted] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      setTimeout(() => setShouldRender(true), 10);
    } else {
      setShouldRender(false);
      const timer = setTimeout(() => setMounted(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center pointer-events-none">
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity duration-300 pointer-events-auto ${
          shouldRender ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />
      
      {/* Sheet */}
      <div 
        className={`w-full max-w-md bg-[var(--bg-elevated)] border-t border-[var(--border-strong)] rounded-t-[24px] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] pointer-events-auto overflow-hidden flex flex-col max-h-[85vh] ${
          shouldRender ? 'translate-y-0' : 'translate-y-full'
        }`}
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 16px)' }}
      >
        {/* Drag Handle */}
        <div className="flex justify-center p-3 shrink-0">
          <div className="w-8 h-1 bg-[var(--border-strong)] rounded-full" />
        </div>

        {/* Header */}
        {title && (
          <div className="px-6 pb-4 shrink-0">
            <h3 className="text-[var(--text-md)] font-medium text-[var(--text-primary)]">{title}</h3>
          </div>
        )}

        {/* Content */}
        <div className="px-4 pb-6 overflow-y-auto scrollbar-hide flex-grow">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default BottomSheet;
