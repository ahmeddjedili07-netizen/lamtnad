import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export const ToastBanner: React.FC<{ message: string | null }> = ({ message }) => {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-6 left-1/2 -translate-x-1/2 z-[120] px-5 py-2.5 rounded-full bg-[#1C1030]/95 backdrop-blur-md border border-[#FFD700]/45 shadow-[0_12px_32px_rgba(0,0,0,0.65)] flex items-center gap-2 text-sm font-semibold text-white whitespace-nowrap max-w-[90vw] truncate"
    >
      <CheckCircle2 className="w-4 h-4 text-[#FFD700] shrink-0" />
      <span className="truncate">{message}</span>
    </div>
  );
};
