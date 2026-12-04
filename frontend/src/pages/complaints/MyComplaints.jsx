import complaints from "../../mocks/complaints.json";
import StatusBadge from "../../components/StatusBadge";
import Card from "../../components/Card";

export default function MyComplaints() {
  return (
    <div style={{ maxWidth: 640, margin: "40px auto" }}>
      <h2>My Complaints</h2>
      {complaints.map((c) => (
        <Card key={c.id}>
          <h3>{c.title}</h3>
          <p>{c.description}</p>
          <small>
            {c.category} · {c.priority} · <StatusBadge status={c.status} />
          </small>
        </Card>
      ))}
    </div>
  );
}