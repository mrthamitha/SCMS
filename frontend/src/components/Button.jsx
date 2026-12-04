export default function Button({ children, onClick, type = "button", variant = "primary" }) {
  const colors = {
    primary: { background: "#2563eb", color: "#fff" },
    danger: { background: "#dc2626", color: "#fff" },
    secondary: { background: "#e5e7eb", color: "#111" },
  };

  return (
    <button
      type={type}
      onClick={onClick}
      style={{
        ...colors[variant],
        border: "none",
        borderRadius: 8,
        padding: "10px 18px",
        fontSize: 15,
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}