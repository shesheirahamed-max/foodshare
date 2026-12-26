export default function StatusBadge({ status }) {
  const value = (status || "").toLowerCase();
  let cls = "badge";

  if (["pending", "reserved", "ready_for_pickup"].includes(value)) {
    cls = "badge badge-warn";
  } else if (["rejected", "inactive", "removed"].includes(value)) {
    cls = "badge badge-danger";
  }

  return <span className={cls}>{value.replace(/_/g, " ") || "unknown"}</span>;
}