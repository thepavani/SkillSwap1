import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Profile() {
  const [form, setForm] = useState({ name: "", teachSkill: "", learnSkill: "", bio: "" });
  const [saved, setSaved] = useState(false);
  const { updateUser } = useAuth();

  useEffect(() => {
    api.get("/users/me").then((res) => {
      const { name, teachSkill, learnSkill, bio } = res.data;
      setForm({ name, teachSkill, learnSkill, bio: bio || "" });
    });
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.put("/users/me", form);
    updateUser(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="container">
      <h1>Your Profile</h1>
      {saved && <div style={{ color: "#065f46", marginBottom: 10 }}>Saved!</div>}
      <form onSubmit={handleSubmit}>
        <label>Name</label>
        <input name="name" value={form.name} onChange={handleChange} required />

        <label>I can teach</label>
        <input name="teachSkill" value={form.teachSkill} onChange={handleChange} required />

        <label>I want to learn</label>
        <input name="learnSkill" value={form.learnSkill} onChange={handleChange} required />

        <label>Bio (optional)</label>
        <textarea name="bio" rows={3} value={form.bio} onChange={handleChange} />

        <button type="submit">Save Changes</button>
      </form>
    </div>
  );
}
