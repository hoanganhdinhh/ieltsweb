// TransactionHistory.jsx
import { useEffect, useState } from "react";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";

function TransactionHistory() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // Loc list don hang thuoc ve chinh user currently sign in
    const q = query(
      collection(db, "transactions"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setTransactions(list);
      setLoading(false);
    }, (err) => {
      console.error(err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Ham display mau sac tuong ung voi status don hang
  const renderStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return <span style={{ color: "#ffc107", fontWeight: "bold" }}>⏳ Pending</span>;
      case "approved":
      case "paid":
        return <span style={{ color: "#28a745", fontWeight: "bold" }}>✅ Successful</span>;
      case "rejected":
        return <span style={{ color: "#dc3545", fontWeight: "bold" }}>❌ Rejected</span>;
      default:
        return <span>No status</span>;
    }
  };

  if (loading) return <div>Updating transaction history...</div>;

  return (
    <div style={{ marginTop: "30px", padding: "20px", border: "1px solid #eee", borderRadius: "8px" }}>
      <h3>Transactions History</h3>
      {transactions.length === 0 ? (
        <p style={{ color: "#888" }}>You have no transaction history.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "10px" }}>
          <thead>
            <tr style={{ background: "#f8f9fa", textAlign: "left" }}>
              <th style={{ padding: "10px", borderBottom: "2px solid #ddd" }}>Ma content CK</th>
              <th style={{ padding: "10px", borderBottom: "2px solid #ddd" }}>So tien</th>
              <th style={{ padding: "10px", borderBottom: "2px solid #ddd" }}>Ngay send</th>
              <th style={{ padding: "10px", borderBottom: "2px solid #ddd" }}>status</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id}>
                <td style={{ padding: "10px", borderBottom: "1px solid #eee" }}>
                  <code>PREMIUM_{tx.userId}</code>
                </td>
                <td style={{ padding: "10px", borderBottom: "1px solid #eee" }}>
                  {tx.amount?.toLocaleString("vi-VN")} ?
                </td>
                <td style={{ padding: "10px", borderBottom: "1px solid #eee", color: "#666", fontSize: "14px" }}>
                  {tx.createdAt?.toDate() ? tx.createdAt.toDate().toLocaleString("vi-VN") : "currently xu ly..."}
                </td>
                <td style={{ padding: "10px", borderBottom: "1px solid #eee" }}>
                  {renderStatusBadge(tx.status)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default TransactionHistory;
