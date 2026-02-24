import React from "react";

export default function SimpleDashboard() {
  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <h1>📊 Dashboard Sederhana</h1>
      <p>Dashboard berhasil dimuat! React berfungsi dengan baik.</p>
      <div style={{ margin: "20px 0" }}>
        <h3>Fitur yang Tersedia:</h3>
        <ul style={{ textAlign: "left", display: "inline-block" }}>
          <li>🔍 Pencarian & Filter</li>
          <li>🌙 Dark Mode Toggle</li>
          <li>✨ Particle Effects</li>
          <li>❤️ Wishlist System</li>
          <li>🔔 Toast Notifications</li>
          <li>🎨 Animasi & Efek Visual</li>
        </ul>
      </div>
      <button
        onClick={() => window.location.href = "/"}
        style={{
          padding: "10px 20px",
          background: "#4CAF50",
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer"
        }}
      >
        Back to Login
      </button>
    </div>
  );
}