import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import FloatingChat from '../components/FloatingChat';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const [guestUser, setGuestUser] = useState(null);
  const { isAuthenticated, isAdmin, user, logout } = useAuth();

  useEffect(() => {
    let cancelled = false;

    const initializeGuestChat = async () => {
      try {
        if (isAuthenticated && user) {
          setGuestUser({ id: user.uid, name: user.displayName || user.email || 'Student' });
          return;
        }

        const randomNumber = Math.floor(1000 + Math.random() * 9000);
        const storedName = localStorage.getItem('guest_chat_name') || `Guest ${randomNumber}`;
        const storedId = localStorage.getItem('guest_chat_id') || `guest-${Date.now()}-${randomNumber}`;
        localStorage.setItem('guest_chat_name', storedName);
        localStorage.setItem('guest_chat_id', storedId);

        if (!cancelled) {
          setGuestUser({ id: storedId, name: storedName });
        }
      } catch (error) {
        console.error('Unable to initialize guest chat:', error);
      }
    };

    initializeGuestChat();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user]);

  const handleLogout = async () => {
    try {
      await logout();
      setGuestUser(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <div style={styles.body}>
      {/* Define CSS GLOBAL CHO ANIMATION & RESPONSIVE */}
      <style>{`
        html { scroll-behavior: smooth; }
        .nav-item:hover { color: #087ea4 !important; }
        .feature-card:hover { transform: translateY(-5px); box-shadow: 0 12px 24px rgba(0,0,0,0.08) !important; }
        @media (max-width: 768px) {
          .nav-links { display: none !important; }
          .hero h1 { font-size: 36px !important; }
          .hero p { font-size: 16px !important; }
          .grid-features { grid-template-columns: 1fr !important; }
          .grid-pricing { flex-direction: column !important; align-items: center !important; }
          .pricing-card { width: 100% !important; max-width: 350px !important; }
        }
      `}</style>

      {/* 1. NAVIGATION BAR (HEADER) */}
      <header style={styles.header}>
        <div style={styles.container}>
          <div style={styles.navbar}>
            <Link to="/" style={styles.logo}>IELTS Engine</Link>
            <nav className="nav-links">
              <ul style={styles.navLinks}>
                <li><a href="#home" className="nav-item" style={styles.navLinkItem}>Home</a></li>
                <li><a href="#features" className="nav-item" style={styles.navLinkItem}>Features</a></li>
                <li><a href="#pricing" className="nav-item" style={styles.navLinkItem}>Pricing</a></li>
                {isAuthenticated ? (
                  <>
                    <li><Link to="/dashboard" className="nav-item" style={styles.navLinkItem}>Dashboard</Link></li>
                    {isAdmin && <li><Link to="/admin" className="nav-item" style={styles.navLinkItem}>Admin portal</Link></li>}
                    <li>
                      <button type="button" onClick={handleLogout} style={styles.logoutNavButton}>Sign out</button>
                    </li>
                  </>
                ) : (
                  <>
                    <li><Link to="/login" className="nav-item" style={styles.navLinkItem}>Login</Link></li>
                    <li><Link to="/signup" style={{...styles.navLinkItem, ...styles.ctaNav}}>Try for free</Link></li>
                  </>
                )}
              </ul>
            </nav>
          </div>
        </div>
      </header>

      {/* 2. Main Introduction (HERO SECTION) */}
      <section id="home" className="hero" style={styles.hero}>
        <div style={styles.container}>
          <span style={styles.heroBadge}>AI scoring</span>
          <h1 style={styles.heroH1}>Score Your IELTS Writing and Speaking in 30 Seconds with AI</h1>
          <p style={styles.heroP}>Our AI-powered platform provides accurate and instant feedback on your IELTS writing and speaking skills, helping you improve faster.</p>
          <div style={styles.heroButtons}>
            <Link to={isAuthenticated ? '/dashboard' : '/signup'} style={{...styles.btn, ...styles.btnPrimary}}>
              {isAuthenticated ? 'Go to dashboard' : 'Try for free'}
            </Link>
            <a href="#features" style={{...styles.btn, ...styles.btnSecondary}}>Show features</a>
          </div>
        </div>
      </section>

      {/* 3. Main Features (FEATURES SECTION) */}
      <section id="features" style={{...styles.section, ...styles.sectionBg}}>
        <div style={styles.container}>
          <div style={styles.sectionTitle}>
            <h2 style={styles.sectionTitleH2}>Featured Features</h2>
            <p style={styles.sectionTitleP}>Everything you need to improve your IELTS writing and speaking skills</p>
          </div>
          <div className="grid-features" style={styles.gridFeatures}>
            <div className="feature-card" style={styles.featureCard}>
              <div style={styles.featureIcon}>📝</div>
              <h3 style={styles.featureCardH3}>Complete Writing Analysis</h3>
              <p style={styles.featureCardP}>Get detailed feedback on grammar, vocabulary, and structure based on the 4 criteria used by the British Council and IDP.</p>
            </div>
            <div className="feature-card" style={styles.featureCard}>
              <div style={styles.featureIcon}>🎙</div>
              <h3 style={styles.featureCardH3}>Speaking Assessment</h3>
              <p style={styles.featureCardP}>Evaluate fluency, pronunciation, and vocabulary usage to provide comprehensive feedback on your speaking skills.</p>
            </div>
            <div className="feature-card" style={styles.featureCard}>
              <div style={styles.featureIcon}>📈</div>
              <h3 style={styles.featureCardH3}>Predictive Scoring</h3>
              <p style={styles.featureCardP}>Machine learning algorithms provide accurate predictions up to 95% compared to actual examiners.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Main Pricing (PRICING SECTION) */}
      <section id="pricing" style={styles.section}>
        <div style={styles.container}>
          <div style={styles.sectionTitle}>
            <h2 style={styles.sectionTitleH2}>Pricing Plans</h2>
            <p style={styles.sectionTitleP}>Choose the most suitable plan for your IELTS preparation goals</p>
          </div>
          <div className="grid-pricing" style={styles.gridPricing}>
            
            {/* Plan Basic (Free) */}
            <div className="pricing-card" style={styles.pricingCard}>
              <div style={styles.pricingName}>Basic (Free)</div>
              <div style={styles.pricingPrice}>0d <span style={styles.pricingPriceSpan}>/ Month</span></div>
              <ul style={styles.pricingFeatures}>
                <li style={styles.pricingFeaturesLi}>Scoring writing up to 3 times / day</li>
                <li style={styles.pricingFeaturesLi}>Scoring speaking up to 1 time / day</li>
                <li style={styles.pricingFeaturesLi}>Detailed feedback on each essay</li>
                <li style={{...styles.pricingFeaturesLi, ...styles.disabledFeature}}>No practice tests or games</li>
              </ul>
              <Link to={isAuthenticated ? '/dashboard' : '/signup'} style={{...styles.btn, ...styles.btnSecondary, display: 'block'}}>
                {isAuthenticated ? 'Go to dashboard' : 'Get Started'}
              </Link>
            </div>

            {/* Plan Premium (Suggested) */}
            <div className="pricing-card" style={{...styles.pricingCard, ...styles.pricingCardPopular}}>
              <div style={styles.badgePopular}>Suggested</div>
              <div style={styles.pricingName}>Premium</div>
              <div style={styles.pricingPrice}>199.000d <span style={styles.pricingPriceSpan}>/ Month</span></div>
              <ul style={styles.pricingFeatures}>
                <li style={styles.pricingFeaturesLi}>Unlimited scoring for Writing</li>
                <li style={styles.pricingFeaturesLi}>Free access to all features</li>
                <li style={styles.pricingFeaturesLi}>Practice tests and games</li>
                <li style={styles.pricingFeaturesLi}>Support from professional tutors</li>
              </ul>
              <Link to={isAuthenticated ? '/subscriptions' : '/signup'} style={{...styles.btn, ...styles.btnPrimary, display: 'block'}}>
                {isAuthenticated ? 'Manage subscription' : 'Upgrade now'}
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* Chat widget for visitors and signed-in users */}
      {/* {guestUser && (
        <FloatingChat userId={guestUser.id} userName={guestUser.name} localOnly />
      )} */}

      {/* FOOTER*/}
      {/* <footer style={styles.footer}>
        <div style={styles.container}>
          <p>&copy; {new Date().getFullYear()} IELTS Scoring AI Platform. All rights reserve?.</p>
        </div>
      </footer> */}
      <Footer />
    </div>
  );
}

const styles = {
  body: {
    backgroundColor: '#ffffff',
    color: '#23272f',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    lineHeight: '1.6',
  },
  container: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '0 20px',
  },
  header: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(8px)',
    borderBottom: '1px solid #e1e4e8',
    zIndex: 1000,
  },
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: '60px',
  },
  logo: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#087ea4',
    textDecoration: 'none',
  },
  navLinks: {
    display: 'flex',
    listStyle: 'none',
    gap: '24px',
    alignItems: 'center',
  },
  navLinkItem: {
    textDecoration: 'none',
    color: '#23272f',
    fontWeight: '500',
    fontSize: '15px',
    transition: 'color 0.2s ease',
  },
  ctaNav: {
    backgroundColor: '#087ea4',
    color: 'white',
    padding: '8px 16px',
    borderRadius: '20px',
  },
  logoutNavButton: {
    border: 'none',
    background: 'transparent',
    color: '#23272f',
    font: 'inherit',
    fontWeight: '500',
    fontSize: '15px',
    cursor: 'pointer',
    padding: 0,
  },
  hero: {
    padding: '160px 0 100px 0',
    textAlign: 'center',
    background: 'radial-gradient(circle at top, #f0f7fa 0%, #ffffff 70%)',
  },
  heroBadge: {
    display: 'inline-block',
    backgroundColor: '#e6f4ea',
    color: '#137333',
    padding: '6px 14px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600',
    marginBottom: '20px',
  },
  heroH1: {
    fontSize: '48px',
    fontWeight: '800',
    letterSpacing: '-1px',
    lineHeight: '1.2',
    marginBottom: '20px',
    color: '#111827',
  },
  heroP: {
    fontSize: '19px',
    color: '#57606a',
    maxWidth: '700px',
    margin: '0 auto 36px auto',
  },
  heroButtons: {
    display: 'flex',
    justifyContent: 'center',
    gap: '16px',
  },
  btn: {
    padding: '12px 28px',
    fontSize: '16px',
    fontWeight: '600',
    textDecoration: 'none',
    borderRadius: '24px',
    textAlign: 'center',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
  },
  btnPrimary: {
    backgroundColor: '#087ea4',
    color: 'white',
    border: 'none',
  },
  btnSecondary: {
    backgroundColor: 'transparent',
    color: '#23272f',
    border: '1px solid #e1e4e8',
  },
  section: {
    padding: '100px 0',
    borderTop: '1px solid #e1e4e8',
  },
  sectionBg: {
    backgroundColor: '#f6f8fa',
  },
  sectionTitle: {
    textAlign: 'center',
    marginBottom: '60px',
  },
  sectionTitleH2: {
    fontSize: '32px',
    fontWeight: '700',
    marginBottom: '14px',
    color: '#111827',
  },
  sectionTitleP: {
    color: '#57606a',
    fontSize: '16px',
  },
  gridFeatures: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '30px',
  },
  featureCard: {
    backgroundColor: '#ffffff',
    padding: '40px 32px',
    borderRadius: '12px',
    border: '1px solid #e1e4e8',
    boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
    transition: 'all 0.3s ease',
  },
  featureIcon: {
    fontSize: '32px',
    marginBottom: '20px',
},
featureCardH3: {
fontSize: '20px',
fontWeight: '600',
marginBottom: '12px',
},
featureCardP: {
color: '#57606a',
fontSize: '15px',
},
gridPricing: {
display: 'flex',
justifyContent: 'center',
gap: '30px',
marginTop: '40px',
},
pricingCard: {
backgroundColor: '#ffffff',
border: '1px solid #e1e4e8',
borderRadius: '12px',
padding: '48px 36px',
width: '340px',
textAlign: 'center',
position: 'relative',
boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
},
pricingCardPopular: {
border: '2px solid #087ea4',
},
badgePopular: {
position: 'absolute',
top: '-14px',
left: '50%',
transform: 'translateX(-50%)',
backgroundColor: '#087ea4',
color: 'white',
padding: '6px 16px',
borderRadius: '20px',
fontSize: '12px',
fontWeight: 'bold',
},
pricingName: {
fontSize: '20px',
fontWeight: '600',
marginBottom: '10px',
},
pricingPrice: {
fontSize: '38px',
fontWeight: '800',
marginBottom: '24px',
},
pricingPriceSpan: {
fontSize: '14px',
color: '#57606a',
fontWeight: '400',
},
pricingFeatures: {
listStyle: 'none',
textAlign: 'left',
marginBottom: '40px',
paddingLeft: 0,
},
pricingFeaturesLi: {
fontSize: '15px',
marginBottom: '14px',
color: '#444d56',
display: 'flex',
alignItems: 'center',
gap: '10px',
},
disabledFeature: {
color: '#adbbc9',
textDecoration: 'line-through',
},
footer: {
backgroundColor: '#f6f8fa',
padding: '40px 0',
borderTop: '1px solid #e1e4e8',
textAlign: 'center',
fontSize: '14px',
color: '#57606a',
}
};