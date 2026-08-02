import Modal from '../ui/Modal';

// Centered 18px-radius confirmation shown when the user navigates away with
// unsaved edits (replaces the native browser confirm()).
export default function UnsavedChangesModal({ onLeave, onStay }) {
  return (
    <Modal title="Leave without saving?" onClose={onStay} maxWidth="max-w-md">
      <p className="text-sm text-charcoal">
        You have unsaved changes. If you leave now, they’ll be lost.
      </p>
      <div className="mt-6 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onStay}
          className="rounded-pill border border-[#e1e9f0] px-4 py-2 text-sm font-medium text-charcoal transition hover:border-slate hover:text-obsidian"
        >
          Keep editing
        </button>
        <button
          type="button"
          onClick={onLeave}
          className="rounded-pill px-5 py-2 text-sm font-semibold text-white transition"
          style={{ backgroundColor: '#091135' }}
        >
          Discard &amp; leave
        </button>
      </div>
    </Modal>
  );
}
