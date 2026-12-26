import { useEffect, useState } from "react";
import api from "../api/axios.js";

export default function Matches() {
  const [mutual, setMutual] = useState([]);
  const [partial, setPartial] = useState([]);
  const [message, setMessage] = useState("");

  const loadSuggestions = () => {
    api.get("/match/suggestions").then((res) => {
      setMutual(res.data.mutual);
      setPartial(res.data.partial);
    });
  };

  useEffect(() => {
    loadSuggestions();
  }, []);

  const handleConnect = async (userId) => {
    try {
      await api.post(`/match/request/${userId}`);
      setMessage("Match request sent!");
      setTimeout(() => setMessage(""), 2000);
    } catch (err) {
      setMessage(err.response?.data?.message || "Something went wrong");
    }
  };

  const renderUser = (u, type) => (
    <div className="card" key={u._id}>
      <span className={`badge ${type}`}>{type === "mutual" ? "Mutual Match" : "Partial Match"}</span>
      <h3 style={{ marginBottom: 4 }}>{u.name}</h3>
      <p style={{ margin: "4px 0" }}>
        Teaches: <b>{u.teachSkill}</b> &nbsp;|&nbsp; Wants to learn: <b>{u.learnSkill}</b>
      </p>
      <button onClick={() => handleConnect(u._id)}>Connect</button>
    </div>
  );

  return (
    <div className="container wide">
      <h1>Find Matches</h1>
      {message && <p style={{ color: "#4f46e5" }}>{message}</p>}

      <h2>Mutual Matches</h2>
      {mutual.length === 0 && <p>No mutual matches yet. Check back later.</p>}
      {mutual.map((u) => renderUser(u, "mutual"))}

      <h2>Partial Matches</h2>
      {partial.length === 0 && <p>No partial matches yet.</p>}
      {partial.map((u) => renderUser(u, "partial"))}
    </div>
  );
}
