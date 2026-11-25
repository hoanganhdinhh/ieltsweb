import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleReset = (e) => {
    e.preventDefault();
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Confirm password does not match.");
      return;
    }

    alert("Reset password successful!");
    navigate("/login");
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleReset} style={styles.card}>
        <h2>Reset Password</h2>
        <p style={styles.subText}>Please enter a new password for your account.</p>

        {error && <p style={styles.error}>{error}</p>}

        <input
          type="password"
          placeholder="Enter new password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={styles.input}
          required
        />

        <input
          type="password"
          placeholder="Confirm new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          style={styles.input}
          required
        />

        <button type="submit" style={styles.button}>Reset Password</button>
      </form>
    </div>
  );
}

const styles = {
  container: { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#f5f5f5" },
  card: { background: "#fff", padding: "32px", borderRadius: "8px", width: "100%", maxWidth: "400px", boxShadow: "0 2px 10px rgba(0,0,0,0.1)" },
  subText: { color: "#666", fontSize: "14px", marginBottom: "16px" },
  input: { width: "100%", padding: "10px", marginBottom: "16px", borderRadius: "6px", border: "1px solid #ccc", boxSizing: "border-box" },
  button: { width: "100%", padding: "10px", background: "#1677ff", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" },
  error: { color: "red", fontSize: "13px", marginBottom: "10px" }
};
