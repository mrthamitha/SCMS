export default function Card({ children }) {
  return (
    <div style={{
      border: "1px solid #e5e7eb",
      borderRadius: 10,
      padding: 16,
      marginBottom: 12,
      background: "#fff",
      boxShadow: "0 1px 3px rgba(0,0,0,0.08)"
    }}>
      {children}
    </div>
  );
}