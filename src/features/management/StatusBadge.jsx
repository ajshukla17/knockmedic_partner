export default function StatusBadge({ map, status }) {
  const s = map[status] || { label: status, cls: 'bg-cloud-gray text-slate ring-border' };
  return <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium ring-1 ${s.cls}`}>{s.label}</span>;
}
