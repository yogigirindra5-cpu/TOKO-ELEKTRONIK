import React from "react";

export default function Test() {
  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <h1>🧪 Test Page</h1>
      <p>Dashboard is working! React is functioning properly.</p>
      <button onClick={() => window.location.href = '/'}>Back to Login</button>
    </div>
  );
}