import { AlertTriangle, X } from 'lucide-react';
import { useSweetix } from '../context/SweetixContext';

export default function ConfirmModal() {
  const { confirmDialog, closeConfirm } = useSweetix();

  if (!confirmDialog) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-[#24130F]/65 backdrop-blur-xs p-3 sm:p-4"
      onClick={closeConfirm}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div
        className="w-full max-w-sm bg-[#FFF8EF] rounded-3xl border border-[#C6A16B]/50 shadow-2xl overflow-hidden animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-white border-b border-[#704638]/15 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#24130F]">
            <AlertTriangle className="w-4 h-4 text-[#C6A16B] shrink-0" />
            <h3 id="confirm-modal-title" className="font-luxury text-lg font-bold">
              {confirmDialog.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={closeConfirm}
            className="p-1.5 rounded-full hover:bg-[#FFF8EF] text-[#704638] cursor-pointer"
            aria-label="Close confirmation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <p className="text-sm text-[#38221D] leading-relaxed">{confirmDialog.message}</p>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={closeConfirm}
              className="py-2.5 px-4 rounded-xl border border-[#704638]/25 bg-white text-[#24130F] hover:bg-[#F6EBDC] text-sm font-semibold transition-colors cursor-pointer"
            >
              {confirmDialog.cancelLabel || 'Cancel'}
            </button>
            <button
              type="button"
              onClick={() => {
                confirmDialog.onConfirm?.();
                closeConfirm();
              }}
              className="py-2.5 px-4 rounded-xl bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-sm font-semibold transition-colors cursor-pointer"
            >
              {confirmDialog.confirmLabel || 'Remove'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
