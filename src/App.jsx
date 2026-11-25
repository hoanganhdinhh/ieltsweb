import React, { useEffect, useState } from 'react';
import CookieConsent, { resetCookieConsentValue } from "react-cookie-consent";
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import './App.css'

import { AuthProvider } from './context/AuthContext'; //Manage authentication state
import { WritingHistoryProvider } from './context/WritingHistoryContext';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import SignUp from './pages/Signup';
import VerifyOTP from './pages/VerifyOTP';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import TermsOfService from './pages/TermsOfService';
import PrivacyPolicy from './pages/PrivacyPolicy';
import { startTracking } from './utils/tracking';

//Client side pages
import Dashboard from './pages/user/Dashboard';
import UserNavbar from './layouts/UserNavbar';
import IeltsWriting from './pages/user/IeltsWriting';
import IeltsSpeaking from './pages/user/IeltsSpeaking';
import WritingTopics from './pages/user/WritingTopics';
import IeltsReading from './pages/user/IeltsReading';
import IeltsListening from './pages/user/IeltsListening';

import Settings from './pages/user/Settings';
import UserSubscriptions from './pages/user/UserSubscriptions';
import UserTransactions from './pages/user/UserTransactions';

import GameMenu from './components/GameMenu';
import GameDetail from './components/GameDetail';

import DataPickerGame from './games/DataPickerGame';
import SentenceScramble from './games/SentenceScramble';
import GrammarSniper from './games/GrammarSniper';
import VocabGame from './games/VocabGame';
import LinkerChainGame from './games/LinkerChainGame';
import BrainstormBlink from './games/BrainstormBlink';
import PunctuationMaze from './games/PunctuationMaze';
import {ParagraphPuzzle} from './games/ParagraphPuzzle';
import ParaphraseSprint from './games/ParaphraseSprint';
import CollocationTetris from './games/CollocationTetris';

//Admin side pages
import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminSubscriptions from './pages/admin/AdminSubscriptions';
import AdminTransactions from './pages/admin/AdminTransactions';
import AdminGameQuestions from './pages/admin/AdminGameQuestions';
import AdminWritingTopics from './pages/admin/AdminWritingTopics';
import AdminReadingList from './pages/admin/AdminReadingList';
import AdminListeningList from './pages/admin/AdminListeningList';
import AdminManageChats from './pages/admin/AdminManageChats';
import AdminSettings from './pages/admin/AdminSettings';

//Route protection components
import { AdminRoute } from './components/AdminRoute';
import PremiumRoute from './components/PremiumRoute';
import UpgradePage from './components/UpgradePage';

// Layout chung cho area User sau khi sign in
const UserLayout = () => {
  return (
    <>
      <UserNavbar /> 
      {/* please dam bao class "main-content" not co thuoc tinh h-0 hoac overflow-hidden qua muc */}
      <div className="main-content" style={{ minHeight: 'calc(100vh - 64px)', width: '100%' }}>
        <Outlet /> 
      </div>
    </>
  );
};

// const Settings = () => <div style={{ padding: '24px' }}><h2>Setting page</h2></div>;

export default function App() {
  const COOKIE_NAME = "myAwesomeCookieName";
  const [bannerKey, setBannerKey] = useState(0);
  
   // Initialize tracking when the app loads
  useEffect(() => {
    // const hasConsented = document.cookie.includes('myAwesomeCookieName=true');
    const hasConsented = document.cookie.includes(`${COOKIE_NAME}=true`);
    // Hoặc dùng localStorage.getItem('cookie_consent') === 'accepted' nếu tự viết banner
    
    if (hasConsented) {
      startTracking();
    }
  }, []);

  useEffect(() => {
    const openCookieSettings = () => {
      handleOpenCookieSettings();
    };

    window.addEventListener('open-cookie-settings', openCookieSettings);
    return () => window.removeEventListener('open-cookie-settings', openCookieSettings);
  }, []);

  // Function to reset cookie consent and show the banner again
  const handleOpenCookieSettings = () => {
    // Delete the cookie consent value to force the banner to reappear
    resetCookieConsentValue(COOKIE_NAME);
    // Force re-render of the CookieConsent component by changing its key
    setBannerKey(prevKey => prevKey + 1);
  };

  return (
    <AuthProvider> {/* BAT BUOC PHAI BOC AUTH_PROVIDER O DAY */}
      <WritingHistoryProvider>
        <Router>
          <Routes>
          {/* === Group 1: Pages not display NAVBAR === */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-otp" element={<VerifyOTP />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />

          {/* === Group 2:    (NAVBAR) === */}
          <Route element={<UserLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/writing" element={<IeltsWriting />} />
            <Route path="/writing-topics" element={<WritingTopics />} />
            <Route path="/speaking" element={<IeltsSpeaking />} />
            <Route path="/reading" element={<IeltsReading />} />
            <Route path="/listening" element={<IeltsListening />} />
            <Route path="/upgrade" element={<UpgradePage />} />
            {/* MENU games */}
            <Route path="/games" element={<PremiumRoute><GameMenu /></PremiumRoute>} />
            
            {/* Integration of game Detail pages based on dynamic ID */}
            <Route path="/games/:id/detail" element={<PremiumRoute><GameDetail /></PremiumRoute>} />
            <Route path="/games/:id" element={<PremiumRoute><GameDetail /></PremiumRoute>} />
            <Route path="/games/1" element={<PremiumRoute><DataPickerGame /></PremiumRoute>} /> // Pass
            <Route path="/games/2" element={<PremiumRoute><SentenceScramble /></PremiumRoute>} />
            <Route path="/games/3" element={<PremiumRoute><GrammarSniper /></PremiumRoute>} />
            <Route path="/games/4" element={<PremiumRoute><VocabGame /></PremiumRoute>} />
            <Route path="/games/5" element={<PremiumRoute><LinkerChainGame /></PremiumRoute>} /> //Pass
            <Route path="/games/6" element={<PremiumRoute><BrainstormBlink /></PremiumRoute>} /> //Pass
            <Route path="/games/7" element={<PremiumRoute><PunctuationMaze /></PremiumRoute>} />//Pass
            <Route path="/games/8" element={<PremiumRoute><ParagraphPuzzle /></PremiumRoute>} /> //Tam Pass
            <Route path="/games/9" element={<PremiumRoute><ParaphraseSprint /></PremiumRoute>} /> //Tam Pass
            <Route path="/games/10" element={<PremiumRoute><CollocationTetris /></PremiumRoute>} /> //Pass

            <Route path="/settings" element={<Settings />} />
            <Route path="/subscriptions" element={<UserSubscriptions />} />
            <Route path="/transactions" element={<UserTransactions />} />
          </Route>

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="subscriptions" element={<AdminSubscriptions />} />
            <Route path="transactions" element={<AdminTransactions />} />
            <Route path="content" element={<AdminGameQuestions />} />
            <Route path="writing-topics" element={<AdminWritingTopics />} />
            <Route path="reading" element={<AdminReadingList />} />
            <Route path="listening" element={<AdminListeningList />} />
            <Route path="chat" element={<AdminManageChats />} />
            <Route path="settings" element={<AdminSettings />} />

            <Route path="transactions2" element={<AdminTransactions />} />
          </Route>
          </Routes>
        </Router>
      </WritingHistoryProvider>

      {/* Truyền hàm mở lại Cookie xuống Footer */}
      {/* <Footer onOpenCookieSettings={handleOpenCookieSettings} /> */}

      {/* Thanh thông báo Cookie */}
      <CookieConsent
        key={bannerKey} // Quan trọng: Giúp banner hiển thị lại khi bấm nút ở Footer
        location="bottom"
        buttonText="Accept"
        declineButtonText="Decline"
        enableDeclineButton
        // cookieName="myAwesomeCookieName"
        cookieName={COOKIE_NAME}
        style={{ background: "#2B373B", fontSize: "14px" }}
        buttonStyle={{ background: "#4e503b", color: "#fff", fontSize: "13px", borderRadius: "5px" }}
        declineButtonStyle={{ background: "#c12a2a", color: "#fff", fontSize: "13px", borderRadius: "5px" }}
        expires={150} // Number of days until the cookie expires
        onAccept={() => {
          startTracking();
          console.log("Người dùng đã đồng ý cookie!");
        }}
        onDecline={() => {// Nếu trước đó khách đã lỡ đồng ý mà giờ đổi sang từ chối, tải lại trang để ngắt script
          if (window.gtag || window.fbq) {
            window.location.reload();
          }
          console.log("Người dùng đã từ chối cookie.");
        }}
      >
        We use cookies to enhance your browsing experience and analyze our traffic. Read our{" "}
        <a href="/privacy-policy" style={{ color: "#f1d600" }}>
          Privacy Policy
        </a>
      </CookieConsent>
    </AuthProvider>
  );
}
