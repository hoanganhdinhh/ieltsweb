import React from 'react';
import { Link } from 'react-router-dom';
import './PrivacyPolicy.css';

const PrivacyPolicy = () => {
  return (
    <main className="privacy-page">
      <div className="privacy-shell">
        <Link to="/" className="privacy-back-link">
          <span aria-hidden="true">←</span> Back to Home
        </Link>

        <header className="privacy-hero">
          {/* <div className="privacy-hero-icon" aria-hidden="true">🔒</div> */}
          <div>
            <p className="privacy-eyebrow">IELTS Engine</p>
            <h1>Privacy Policy</h1>
            <p className="privacy-updated">Last updated: November 18, 2026</p>
          </div>
        </header>

        <div className="privacy-layout">
          <aside className="privacy-sidebar">
            <p className="privacy-sidebar-title">On this page</p>
            <nav aria-label="Privacy policy sections">
              <a href="#introduction">Introduction</a>
              <a href="#information">Information we collect</a>
              <a href="#cookies">Cookies & tracking</a>
              <a href="#rights">Your privacy rights</a>
              <a href="#security">Data security</a>
              <a href="#contact">Contact us</a>
            </nav>
          </aside>

          <article className="privacy-card">
            <section id="introduction" className="privacy-section">
              <h2><span>01</span> Introduction</h2>
              <p>
          Welcome to <strong>Ielts Engine</strong> (accessible at <strong>ieltsweb.hoanganh.cloud</strong>). 
          We are committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, and safeguard your data when you visit our website.
              </p>
            </section>

            <section id="information" className="privacy-section">
              <h2><span>02</span> Information We Collect</h2>
              <p>When you interact with our website, we may collect the following types of information:</p>
              <ul>
                <li><strong>Information you voluntarily provide:</strong> Name, email address, and phone number when you fill out registration or contact forms.</li>
                <li><strong>Automatically collected data (via Cookies):</strong> IP address, browser type, device information, visit duration, and pages viewed.</li>
              </ul>
            </section>

            <section id="cookies" className="privacy-section">
              <h2><span>03</span> How We Use Cookies and Tracking Technologies</h2>
              <p>
          We use cookies to enhance your browsing experience. Third-party tracking tools are <strong>only activated after you click "Accept"</strong> on our Cookie Consent banner:
              </p>
              <ul>
                <li><strong>Essential Cookies:</strong> Necessary for the website to function properly and to remember your cookie consent preferences.</li>
                <li><strong>Google Analytics (GA4):</strong> Helps us analyze website traffic and understand how visitors interact with our site to improve content and performance.</li>
                <li><strong>Facebook Pixel (Meta):</strong> Helps us measure the effectiveness of our advertising campaigns and deliver relevant ads to you on Facebook and Instagram.</li>
              </ul>
            </section>

            <section id="rights" className="privacy-section">
              <h2><span>04</span> Your Privacy Rights and Choices</h2>
              <p>
          You have the right to decline non-essential cookies when visiting our website. Additionally, you can disable or delete cookies at any time through your browser settings.
              </p>
            </section>

            <section id="security" className="privacy-section">
              <h2><span>05</span> Data Security and Third-Party Sharing</h2>
              <p>
          We do not sell, trade, or rent your personal information to third parties. Analytical data is processed anonymously through trusted platforms such as Google and Meta in compliance with industry security standards.
              </p>
            </section>

            <section id="contact" className="privacy-section privacy-contact">
              <h2><span>06</span> Contact Us</h2>
              <p>
          If you have any questions or concerns about this Privacy Policy, please contact us at:
              </p>
              <ul>
                <li><strong>Email:</strong> contact@hoanganh.cloud</li>
                <li><strong>Phone:</strong> +1 (123) 456-7890</li>
                <li><strong>Address:</strong> Vietnam</li>
              </ul>
            </section>
          </article>
        </div>
      </div>
    </main>
  );
};

export default PrivacyPolicy;
