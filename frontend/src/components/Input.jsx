export default function Input({ label, ...props }) {
  return (
    <div style={{ marginBottom: 12, textAlign: "left" }}>
      {label && <label style={{ display: "block", marginBottom: 4, fontWeight: 600 }}>{label}</label>}
      <input
        {...props}
        style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #d1d5db", fontSize: 15 }}
      />
    </div>
  );
}