// Sticky action bar: filled Obsidian "Save Changes" pill (disabled/Slate until
// something changes) + outlined ghost "Discard" pill. Shown for both panels.
export default function SaveBar({ dirty, saving, onSave, onDiscard }) {
  return (
    <div className="sticky bottom-4 z-20 mt-2">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 rounded-2xl border border-border bg-white/90 px-4 py-3 shadow-xl backdrop-blur-lg">
        <span className="text-sm text-charcoal">
          {saving ? 'Saving…' : dirty ? 'You have unsaved changes' : 'All changes saved'}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onDiscard}
            disabled={!dirty || saving}
            className="rounded-pill border border-[#e1e9f0] px-4 py-2 text-sm font-medium text-charcoal transition hover:border-slate hover:text-obsidian disabled:opacity-40"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={!dirty || saving}
            className="rounded-pill px-5 py-2 text-sm font-semibold text-white shadow-md transition disabled:cursor-not-allowed disabled:bg-slate disabled:shadow-none data-[on=true]:bg-obsidian data-[on=true]:hover:bg-[#16204d]"
            data-on={dirty && !saving}
            style={!dirty || saving ? undefined : { backgroundColor: '#091135' }}
          >
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
