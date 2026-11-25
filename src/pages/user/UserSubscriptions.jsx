import { useState } from 'react';
import { addDoc, collection, doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { IconCheck, IconCrown, IconSparkles, IconCopy } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase';
import './UserBilling.css';

// 1. CẤU HÌNH TÀI KHOẢN NGÂN HÀNG NHẬN TIỀN (Dùng chuẩn VietQR)
const BANK_CONFIG = {
  BANK_ID: 'MB', // Bank code (MBBank: MB, Vietcombank: VCB, Vietinbank: CTG, BIDV: BIDV, ACB: ACB, Sacombank: STB, Techcombank: TCB, VPBank: VPB, TPBank: TPB, SHB: SHB)
  ACCOUNT_NO: '0123456789', // Bank account number
  ACCOUNT_NAME: 'DINH NGUYEN HOANG ANH', // Bank account holder name
  TEMPLATE: 'compact2', // QR template: compact, compact2, qr_only, print
};

const plans = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    description: 'Starting point for your IELTS journey with basic features.',
    features: ['Scoring writing up to 3 times / day', 'Scoring speaking up to 1 times / day', 'Detailed feedback on each essay', 'No practice games'],
    accent: 'slate',
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 199000,
    description: 'The perfect choice for those who want to make faster progress.',
    features: ['Unlimited scoring for All', 'Free access to all features', 'Practice games', 'Support from professional tutors'],
    accent: 'blue',
    popular: true,
  }
];

const formatCurrency = (value) =>
  Number(value).toLocaleString('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  });

export default function UserSubscriptions() {
  const { user, refreshSubscription, subscriptionPlan, subscriptionExpiresAt } = useAuth();
  const navigate = useNavigate();
  
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [pendingTx, setPendingTx] = useState(null); // Lưu thông tin giao dịch đang chờ QR
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const premiumActive = subscriptionPlan === 'premium' && (
    !subscriptionExpiresAt ||
    (subscriptionExpiresAt.toDate?.() || new Date(subscriptionExpiresAt)).getTime() > Date.now()
  );

  // 2. HÀM XỬ LÝ KHI BẤM NÚT "SUBSCRIBE NOW" -> TẠO GIAO DỊCH & MÃ QR
  const handleSelectPlan = async (plan) => {
    if (!user) {
      setMessage({ type: 'error', text: 'Please log in to subscribe to a plan.' });
      return;
    }

    if (plan.id === 'premium' && premiumActive) {
      setMessage({ type: 'error', text: 'Your Premium plan is still active. You can renew it after the expiration date.' });
      return;
    }

    if (plan.price === 0) {
      setMessage({ type: 'success', text: 'You are now using the Free plan.' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Tạo trước giao dịch ở trạng thái 'pending' để lấy ID duy nhất
      const transactionRef = await addDoc(collection(db, 'transactions'), {
        userId: user.uid,
        userEmail: user.email || '',
        plan: plan.id,
        planName: plan.name,
        amount: plan.price,
        status: 'pending', // Chờ thanh toán
        paymentMethod: 'vietqr',
        createdAt: serverTimestamp(),
      });

      // Lấy 8 ký tự đầu của Document ID làm mã đơn hàng ngắn gọn
      const orderCode = `IELTS ${transactionRef.id.slice(0, 8).toUpperCase()}`;

      // Tạo link ảnh QR động từ VietQR
      const qrUrl = `https://img.vietqr.io/image/${BANK_CONFIG.BANK_ID}-${BANK_CONFIG.ACCOUNT_NO}-${BANK_CONFIG.TEMPLATE}.png?amount=${plan.price}&addInfo=${encodeURIComponent(orderCode)}&accountName=${encodeURIComponent(BANK_CONFIG.ACCOUNT_NAME)}`;

      setSelectedPlan(plan);
      setPendingTx({
        docId: transactionRef.id,
        orderCode,
        qrUrl,
      });
    } catch (error) {
      console.error('Error creating QR code:', error);
      setMessage({ type: 'error', text: 'Cannot create QR code. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  // Function XÁC NHẬN ĐÃ CHUYỂN KHOẢN
  const handleConfirmTransfer = async () => {
    if (!selectedPlan || !pendingTx || !user) return;
    setLoading(true);

    try {
      // Cập nhật trạng thái giao dịch thành 'paid' (hoặc 'verifying' nếu chờ admin duyệt)
      const currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      const batch = writeBatch(db);
      batch.update(doc(db, 'transactions', pendingTx.docId), {
        status: 'paid',
        paidAt: serverTimestamp(),
      });
      batch.set(doc(db, 'subscriptions', user.uid), {
        userId: user.uid,
        userEmail: user.email || '',
        plan: selectedPlan.id,
        status: 'active',
        amount: selectedPlan.price,
        currentPeriodEnd,
        transactionId: pendingTx.docId,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();

      await refreshSubscription(user);
      setMessage({
        type: 'success',
        text: `Package activated: ${selectedPlan.name}. Order Code: ${pendingTx.orderCode}`,
      });
      closeModal();
    } catch (error) {
      console.error('Error confirming payment:', error);
      setMessage({ type: 'error', text: 'An error occurred while confirming the payment. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    if (loading) return;
    setSelectedPlan(null);
    setPendingTx(null);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert(`Đã sao chép: ${text}`);
  };

  return (
    <div className="user-billing">
      <header className="user-billing__header">
        <div>
          <span className="user-billing__eyebrow">IELTS Engine · MEMBERSHIP</span>
          <h1>Choose the right plan for you</h1>
          <p>Unlock powerful test prep tools and get closer to your IELTS goals every day.</p>
        </div>
        <button className="user-billing__history-link" type="button" onClick={() => navigate('/transactions')}>
          View transactions
        </button>
      </header>

      {message.text && <div className={`user-billing__alert user-billing__alert--${message.type}`}>{message.text}</div>}

      <div className="user-plan-grid">
        {plans.map((plan) => (
          <article className={`user-plan-card user-plan-card--${plan.accent} ${plan.popular ? 'is-popular' : ''}`} key={plan.id}>
            {plan.popular && <span className="user-plan-card__popular">MOST POPULAR</span>}
            <div className="user-plan-card__icon">
              {plan.id === 'free' ? <IconSparkles size={24} /> : plan.id === 'premium' ? <IconCrown size={24} /> : <IconSparkles size={24} />}
            </div>
            <h2>{plan.name}</h2>
            <p className="user-plan-card__description">{plan.description}</p>
            <div className="user-plan-card__price">
              {plan.price ? formatCurrency(plan.price) : 'Free'}
              {plan.price > 0 && <small>/ month</small>}
            </div>
            <ul>
              {plan.features.map((feature) => (
                <li key={feature}>
                  <IconCheck size={17} />
                  {feature}
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="user-plan-card__button"
              disabled={loading || (plan.id === 'premium' && premiumActive)}
              onClick={() => handleSelectPlan(plan)}
            >
              {plan.id === 'free'
                ? 'Current plan'
                : premiumActive
                  ? 'Premium active'
                  : loading
                    ? 'Creating QR...'
                    : 'Subscribe now'}
            </button>
          </article>
        ))}
      </div>

      {/* MODAL HIỂN THỊ MÃ QR VÀ BẢNG THÔNG TIN CHUYỂN KHOẢN */}
      {selectedPlan && pendingTx && (
        <div className="user-billing__modal-backdrop" role="presentation" onClick={closeModal}>
          <section
            className="user-billing__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="purchase-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button className="user-billing__modal-close" type="button" onClick={closeModal} aria-label="Close">
              ×
            </button>
            <span className="user-billing__eyebrow">SCAN QR CODE TO PAY</span>
            <h2 id="purchase-title">{selectedPlan.name} Plan</h2>

            {/* Ảnh mã QR */}
            <div className="user-billing__qr-box" style={{ textAlign: 'center', margin: '16px 0' }}>
              <img
                src={pendingTx.qrUrl}
                alt="QR code for payment"
                style={{ width: '220px', height: 'auto', borderRadius: '8px', border: '1px solid #e2e8f0' }}
              />
            </div>

            {/* Bảng thông tin chi tiết */}
            <table className="user-billing__bank-table" style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '16px', fontSize: '14px' }}>
              <tbody>
                <tr style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '8px 0', color: '#64748b' }}>Bank:</td>
                  <td style={{ padding: '8px 0', textAlign: 'right', fontWeight: '600' }}>{BANK_CONFIG.BANK_ID}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '8px 0', color: '#64748b' }}>Account Number:</td>
                  <td style={{ padding: '8px 0', textAlign: 'right', fontWeight: '600' }}>
                    {BANK_CONFIG.ACCOUNT_NO}{' '}
                    <button type="button" onClick={() => copyToClipboard(BANK_CONFIG.ACCOUNT_NO)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
                      <IconCopy size={14} />
                    </button>
                  </td>
                </tr>
                <tr style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '8px 0', color: '#64748b' }}>Account Name:</td>
                  <td style={{ padding: '8px 0', textAlign: 'right', fontWeight: '600' }}>{BANK_CONFIG.ACCOUNT_NAME}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '8px 0', color: '#64748b' }}>Amount:</td>
                  <td style={{ padding: '8px 0', textAlign: 'right', fontWeight: '600' }}>
                    {formatCurrency(selectedPlan.price)}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: '8px 0', color: '#64748b' }}>Content:</td>
                  <td style={{ padding: '8px 0', textAlign: 'right', fontWeight: '600' }}>
                    {pendingTx.orderCode}{' '}
                    <button type="button" onClick={() => copyToClipboard(pendingTx.orderCode)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
                      <IconCopy size={14} />
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>

            <p style={{ margin: '0 0 16px', color: '#64748b', fontSize: '13px' }}>
              Please make the bank transfer with the exact amount and content above. After transferring, click "I have transferred" to confirm. Admin will verify and activate your plan within 24 hours.
            </p>
            <div className="user-billing__modal-actions">
              <button type="button" className="user-billing__modal-cancel" onClick={closeModal} disabled={loading}>
                Cancel
              </button>
              <button type="button" className="user-billing__modal-confirm" onClick={handleConfirmTransfer} disabled={loading}>
                {loading ? 'Processing...' : 'I have transferred'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}