// UpgradePage.jsx
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useDbContext } from "../context/DbContext";
import TransactionHistory from "./TransactionHistory";

function UpgradePage() {
  const { user, role } = useAuth();
  const { createQrTransaction } = useDbContext();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirmTransfer = async () => {
    if (!user) return;
    setIsSubmitting(true);
    try {
      // So tien plan Premium gia dinh la 99.000d
      await createQrTransaction(user.uid, user.email, 99000);
      alert("request da duoc send! Admin currently check account bank va se duyet cho you ngay.");
    } catch (error) {
      console.error(error);
      alert("Co error xay ra, please please thu lai.");
    }
    setIsSubmitting(false);
  };

  if (role === "premium") {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <h2>🎉 Chuc mung! account your da la Premium</h2>
        <p>you currently duoc tan huong toan bo tinh nang cao update.</p>
        <TransactionHistory />
      </div>
    );
  }

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      <h2>upgrade plan Premium bang bank transfer</h2>
      <p>Quet ma QR duoi day bang ung correct bank hoac Vi dien tu your:</p>
      
      {/* Su correct API VietQR mien phi create ma tu dong */}
      <div style={{ textAlign: "center", margin: "20px 0" }}>
        <img 
          src={`https://vietqr.io{user?.uid}`} 
          alt="Ma QR bank transfer"
          style={{ width: "250px", border: "1px solid #ddd", borderRadius: "8px", padding: "10px" }}
        />
        <p style={{ marginTop: "10px" }}>
          content bank transfer bat buoc: <strong style={{ color: "red" }}>PREMIUM_{user?.uid}</strong>
        </p>
      </div>

      <button 
        onClick={handleConfirmTransfer} 
        disabled={isSubmitting}
        style={{
          width: "100%", padding: "12px", background: "#007bff", color: "#fff",
          border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold"
        }}
      >
        {isSubmitting ? "currently xu ly..." : "Toi da bank transfer successful"}
      </button>

      {/* display lich su cac don hang ben duoi form de tien theo doi */}
      <TransactionHistory />
    </div>
  );
}

export default UpgradePage;
