import { useState } from "react";
import Input from "../../components/Input";
import Button from "../../components/Button";

export default function SubmitComplaint() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      alert("Title and description are required!");
      return;
    }
    console.log({ title, description });
    alert("Complaint submitted (mock)!");
  };

  return (
    <div style={{ maxWidth: 480, margin: "40px auto", textAlign: "left" }}>
      <h2>Submit a Complaint</h2>
      <form onSubmit={handleSubmit}>
        <Input
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Short title..."
        />

        <div style={{ marginBottom: 12 }}>
          <label style={{ display: "block", marginBottom: 4, fontWeight: 600 }}>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue..."
            rows={4}
            style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #d1d5db", fontSize: 15 }}
          />
        </div>

        <Button type="submit">Submit Complaint</Button>
      </form>
    </div>
  );
}