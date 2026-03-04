import { useEffect, useState } from "react";
import "../styles/adminclaims.css";

function AdminClaims() {
  const [claims, setClaims] = useState([]);

  // Fetch all claims from backend
  const fetchClaims = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/admin/claims");
      const data = await res.json();
      setClaims(data);
      console.log("Fetched claims:", data); // DEBUG: check fraud_count
    } catch (err) {
      console.error("Error fetching claims:", err);
    }
  };

  // Update claim status (Approved/Rejected)
  const updateStatus = async (id, status) => {
    try {
      await fetch(
        `http://127.0.0.1:8000/admin/claims/${id}?status=${status}`,
        { method: "PUT" }
      );
      fetchClaims(); // Refresh claims
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  return (
    <div className="admin-container">
      <h2>Admin Claims Dashboard</h2>

      {claims.length === 0 ? (
        <p>No claims available.</p>
      ) : (
        claims.map((c) => (
          <div
            className={`admin-card ${c.fraud_count > 0 ? "risk" : ""}`}
            key={c.id}
          >
            <div className="claim-info">
              <strong>{c.policy_name}</strong>
              <p>₹{c.amount}</p>

              <span className={`status ${c.status.toLowerCase()}`}>
                {c.status}
              </span>

              {/* FRAUD / RISK DISPLAY */}
              {c.fraud_count > 0 && (
                <div className="fraud-box">
                  🚩 <strong>Risk Detected ({c.fraud_count})</strong>
                  {c.fraud_reasons?.length > 0 && (
                    <ul className="fraud-reasons">
                      {c.fraud_reasons.map((reason, i) => (
                        <li key={i}>{reason}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <div className="actions">
              <button onClick={() => updateStatus(c.id, "Approved")}>
                Approve
              </button>
              <button
                className="reject"
                onClick={() => updateStatus(c.id, "Rejected")}
              >
                Reject
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default AdminClaims;
