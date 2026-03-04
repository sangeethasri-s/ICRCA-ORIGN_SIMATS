import React, { useEffect, useState } from "react";
import "../styles/policies.css";
import { useNavigate } from "react-router-dom";

const Policies = () => {
  const navigate = useNavigate();

  const [policies, setPolicies] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    const categories = ["Health", "Life", "Auto", "Vehicle"];
    let idCounter = 1;
    const allPolicies = [];

    // ✅ Unique Professional Policy Names
    const policyNames = {
      Health: [
        "Health Secure Plus",
        "MediCare Shield",
        "Family Health Advantage",
        "Health Protect Elite",
        "SmartCare Plan",
        "Wellness Guard",
        "Prime Health Cover",
        "TotalCare Insurance",
        "Health Shield Gold",
        "Comprehensive Mediclaim",
        "SeniorCare Health Plan",
        "Smart Hospital Cover",
        "Critical Care Plus",
        "Health Booster Plan",
        "Complete Wellness Plan",
        "SafeLife Health Plan",
        "CareFirst Insurance",
        "Ultimate Health Secure",
        "Premium Health Protect",
        "Family Floater Shield"
      ],
      Life: [
        "Life Secure Plus",
        "Future Protect Plan",
        "TermLife Advantage",
        "Life Growth Shield",
        "Wealth Builder Plan",
        "SecureLife Gold",
        "Smart Term Protect",
        "Family Life Guard",
        "Income Protect Plan",
        "Life Assure Elite",
        "LongLife Security",
        "Future Shield Plan",
        "LifeCare Premium",
        "Guaranteed Return Plan",
        "Life Growth Pro",
        "Child Future Plan",
        "Retirement Life Cover",
        "Secure Future Elite",
        "Life Protect Max",
        "Whole Life Advantage"
      ],
      Auto: [
        "Auto Secure Plan",
        "DriveSafe Insurance",
        "Car Protect Plus",
        "Motor Shield Gold",
        "SmartDrive Cover",
        "Premium Auto Care",
        "CarCare Elite",
        "Auto Guard Plan",
        "Drive Assure Policy",
        "Complete Motor Protect",
        "Safe Wheels Plan",
        "Urban Drive Cover",
        "Highway Protect",
        "Auto Shield Premium",
        "DriveSmart Elite",
        "MotorCare Advantage",
        "Car Secure Max",
        "Accident Protect Plan",
        "Auto Prime Cover",
        "Total Motor Shield"
      ],
      Vehicle: [
        "Two Wheeler Secure",
        "Bike Protect Plus",
        "Vehicle Shield Gold",
        "WheelSafe Plan",
        "Complete Vehicle Cover",
        "BikeCare Elite",
        "RoadSafe Vehicle Plan",
        "Premium Wheels Protect",
        "Vehicle Guard Pro",
        "Urban Rider Shield",
        "Highway Rider Plan",
        "Total Vehicle Secure",
        "Smart Rider Insurance",
        "Vehicle Care Advantage",
        "Wheel Protect Elite",
        "Drive Guard Pro",
        "Secure Ride Plan",
        "Vehicle Protect Max",
        "Road Shield Premium",
        "Two Wheeler Elite"
      ]
    };

    categories.forEach((category) => {
      for (let i = 1; i <= 20; i++) {
        allPolicies.push({
          id: idCounter++,
          name: policyNames[category][i - 1], // ✅ Unique names added
          coverage: `₹${(100000 * i).toLocaleString()}`,
          premium: `₹${(5000 + i * 500).toLocaleString()} / year`,
          details: `${category} policy providing comprehensive coverage and benefits.`,
          risk: i % 2 === 0 ? "Medium" : "Low",
          category: category,
        });
      }
    });

    setPolicies(allPolicies);
  }, []);

  const filteredPolicies = policies.filter((policy) => {
    const matchesSearch = policy.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      policy.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="policies-page">
      {/* BACK BUTTON */}
      <button
        onClick={() => navigate("/dashboard")}
        style={{
          position: "absolute",
          top: "20px",
          left: "20px",
          padding: "6px 12px",
          fontSize: "13px",
          borderRadius: "18px",
          border: "none",
          background: "#34d399",
          color: "#fff",
          cursor: "pointer",
          width: "auto",
          maxWidth: "fit-content",
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          whiteSpace: "nowrap",
        }}
      >
        ← Back
      </button>

      <div className="policies-image">
        <img
          src="https://i.pinimg.com/736x/ab/3f/0c/ab3f0c9ea527f4af577c22d1bc3b006f.jpg"
          alt="Insurance Banner"
        />
      </div>

      <h2 className="policies-title">Available Insurance Policies</h2>

      <div className="policy-categories">
        {["All", "Health", "Life", "Auto", "Vehicle"].map((cat) => (
          <button
            key={cat}
            className={`category-btn ${
              selectedCategory === cat ? "active" : ""
            }`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="policy-search">
        <input
          type="text"
          placeholder="Search insurance policy..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="policies-container">
        {filteredPolicies.map((policy) => (
          <div className="policy-card" key={policy.id}>
            <h3 className="policy-name">{policy.name}</h3>

            <p>
              <strong>Coverage:</strong> {policy.coverage}
            </p>
            <p>
              <strong>Premium:</strong> {policy.premium}
            </p>

            <button
              className="policy-btn"
              onClick={() => setSelectedPolicy(policy)}
            >
              View Details
            </button>
          </div>
        ))}
      </div>

      {selectedPolicy && (
        <div className="policy-modal">
          <div className="modal-content">
            <h3>{selectedPolicy.name}</h3>
            <p><strong>Coverage:</strong> {selectedPolicy.coverage}</p>
            <p><strong>Premium:</strong> {selectedPolicy.premium}</p>
            <p><strong>Risk Profile:</strong> {selectedPolicy.risk}</p>
            <p>{selectedPolicy.details}</p>

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "20px" }}>
              <button
                className="close-btn"
                onClick={() => setSelectedPolicy(null)}
              >
                Close
              </button>

              <button
                className="close-btn"
                onClick={() => {
                  localStorage.setItem("policy_id", selectedPolicy.id);
                  navigate("/file-claim");
                }}
              >
                File Claim
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Policies;