import React from 'react';
import { Link } from 'react-router-dom';
import './PrivacyPolicy.css';

const TermsOfService = () => {
  return (
    <main className="privacy-page">
      <div className="privacy-shell">
        <Link to="/" className="privacy-back-link">
          <span aria-hidden="true">←</span> Back to Home
        </Link>

        <header className="privacy-hero">
          <div>
            <p className="privacy-eyebrow">IELTS Engine · Legal</p>
            <h1>Terms of Service</h1>
            <p className="privacy-updated">Last updated: November 18, 2026</p>
          </div>
        </header>

        <div className="privacy-layout">
          <aside className="privacy-sidebar">
            <p className="privacy-sidebar-title">On this page</p>
            <nav aria-label="Terms of service sections">
              <a href="#acceptance">Acceptance of terms</a>
              <a href="#use">Use of the website</a>
              <a href="#property">Intellectual property</a>
              <a href="#disclaimer">Disclaimers</a>
              <a href="#liability">Liability</a>
              <a href="#changes">Changes to terms</a>
              <a href="#contact">Contact us</a>
            </nav>
          </aside>

          <article className="privacy-card">
            <section id="acceptance" className="privacy-section">
              <h2><span>01</span> Acceptance of Terms</h2>
              <p>
                By accessing and using <strong>IELTS Engine</strong> at <strong>ieltsweb.hoanganh.cloud</strong>,
                you accept and agree to be bound by these Terms of Service. If you do not agree to these terms,
                please do not use our website.
              </p>
            </section>

            <section id="use" className="privacy-section">
              <h2><span>02</span> Use of the Website</h2>
              <p>You agree to use IELTS Engine only for lawful purposes. You must not:</p>
              <ul>
                <li>Use the site in any way that violates applicable local, national, or international laws.</li>
                <li>Attempt to interfere with the proper working of the website or bypass its security measures.</li>
                <li>Copy, scrape, or harvest data from the website without our prior written permission.</li>
                <li>Share your account or use the service to submit content that is illegal, harmful, or abusive.</li>
              </ul>
            </section>

            <section id="property" className="privacy-section">
              <h2><span>03</span> Intellectual Property Rights</h2>
              <p>
                All content published on IELTS Engine, including text, graphics, logos, images, learning materials,
                and software, is owned by IELTS Engine or its content providers and is protected by applicable
                copyright and trademark laws.
              </p>
            </section>

            <section id="disclaimer" className="privacy-section">
              <h2><span>04</span> Disclaimer of Warranties</h2>
              <p>
                IELTS Engine and its content are provided on an &quot;as is&quot; and &quot;as available&quot; basis.
                We do not guarantee that the website will always be uninterrupted, error-free, completely secure,
                or that AI-generated scores and feedback will exactly match an official IELTS assessment.
              </p>
            </section>

            <section id="liability" className="privacy-section">
              <h2><span>05</span> Limitation of Liability</h2>
              <p>
                To the fullest extent permitted by law, IELTS Engine will not be liable for any indirect, incidental,
                special, or consequential damages arising from or related to your use of the website or its services.
              </p>
            </section>

            <section id="changes" className="privacy-section">
              <h2><span>06</span> Changes to These Terms</h2>
              <p>
                We may modify or replace these Terms of Service from time to time. Any updates will be posted on this
                page with a revised date. Your continued use of IELTS Engine after changes are posted means you accept
                the updated terms.
              </p>
            </section>

            <section id="contact" className="privacy-section privacy-contact">
              <h2><span>07</span> Contact Us</h2>
              <p>
                If you have any questions about these Terms of Service, please contact us at
                <strong> contact@hoanganh.cloud</strong>.
              </p>
            </section>
          </article>
        </div>
      </div>
    </main>
  );
};

export default TermsOfService;
