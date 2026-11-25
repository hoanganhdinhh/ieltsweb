import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.includes("@")) {
      setError("Vui lòng nhập email hợp lệ.");
      return;
    }

    setError("");
    setLoading(true);

    // Giả lập gọi API gửi mã OTP
    setTimeout(() => {
      setLoading(false);
      navigate("/verify-otp", { state: { email } });
    }, 800);
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <h2>Forgot Password</h2>
        <p style={styles.subText}>Enter your email to receive a verification code.</p>

        {error && <p style={styles.error}>{error}</p>}

        <input
          type="email"
          placeholder="Enter email..."
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={styles.input}
          required
        />

        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? "Sending..." : "Send Verification Code"}
        </button>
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
