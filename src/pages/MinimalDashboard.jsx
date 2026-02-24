import React from "react";

export default function MinimalDashboard() {
  return (
    <div style={{
      padding: "20px",
      textAlign: "center",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      minHeight: "100vh",
      color: "white"
    }}>
      <h1>🎉 DASHBOARD BERHASIL DIMUAT!</h1>
      <p style={{ fontSize: "18px", margin: "20px 0" }}>
        Dashboard minimal untuk testing - React berfungsi dengan baik!
      </p>

      <div style={{
        background: "rgba(255,255,255,0.1)",
        padding: "20px",
        borderRadius: "10px",
        margin: "20px 0",
        backdropFilter: "blur(10px)"
      }}>
        <h3>Fitur yang Tersedia:</h3>
        <ul style={{ textAlign: "left", display: "inline-block", listStyle: "none" }}>
          <li>✅ React Components</li>
          <li>✅ CSS Styling</li>
          <li>✅ Responsive Design</li>
          <li>✅ Modern UI</li>
        </ul>
      </div>

      <div style={{ marginTop: "30px" }}>
        <button
          onClick={() => window.location.href = "/"}
          style={{
            padding: "12px 24px",
            background: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "16px",
            margin: "0 10px"
          }}
        >
          🔙 Back to Login
        </button>

        <button
          onClick={() => window.location.reload()}
          style={{
            padding: "12px 24px",
            background: "#2196F3",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "16px",
            margin: "0 10px"
          }}
        >
          🔄 Reload Page
        </button>
      </div>
    </div>
  );
}