import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Dashboard() {
  const [matches, setMatches] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    api.get("/match/my").then((res) => setMatches(res.data));
  }, []);

  const respond = async (matchId, status) => {
    await api.put(`/match/${matchId}/respond`, { status });
    const res = await api.get("/match/my");
    setMatches(res.data);
  };

  return (
    <div className="container wide">
      <h1>Welcome back, {user?.name}</h1>
      <p>
        You teach <b>{user?.teachSkill}</b> and want to learn <b>{user?.learnSkill}</b>.
      </p>

      <h2>Your Matches</h2>
      {matches.length === 0 && <p>No matches yet — head to "Find Matches" to get started.</p>}

      {matches.map((m) => {
        const otherPerson = m.requester._id === user.id ? m.recipient : m.requester;
        const iAmRecipient = m.recipient._id === user.id;

        return (
          <div className="card" key={m._id}>
            <h3 style={{ marginBottom: 4 }}>{otherPerson.name}</h3>
            <p style={{ margin: "4px 0" }}>
              Teaches: <b>{otherPerson.teachSkill}</b> &nbsp;|&nbsp; Wants: <b>{otherPerson.learnSkill}</b>
            </p>
            <p>
              Status: <b>{m.status}</b> {m.isMutual && <span className="badge mutual">Mutual</span>}
            </p>
            {m.status === "pending" && iAmRecipient && (
              <>
                <button onClick={() => respond(m._id, "accepted")}>Accept</button>{" "}
                <button className="secondary" onClick={() => respond(m._id, "rejected")}>
                  Decline
                </button>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
