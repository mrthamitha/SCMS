export default function StatusBadge({ status }) {
  const colors = {
    SUBMITTED: "#f59e0b",
    ASSIGNED: "#3b82f6",
    IN_PROGRESS: "#8b5cf6",
    RESOLVED: "#10b981",
    VERIFIED_CLOSED: "#6b7280",
  };

  return (
    <span
      style={{
        background: colors[status] || "#6b7280",
        color: "#fff",
        padding: "3px 10px",
        borderRadius: 12,
        fontSize: 12,
        fontWeight: "bold",
      }}
    >
      {status}
    </span>
  );
}