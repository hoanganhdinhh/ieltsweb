import React from 'react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-6 px-6 font-sans">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Cot 1: information thuong hieu */}
        <div className="space-y-4">
          <h2 className="text-white text-xl font-bold tracking-wider">Ielts Scoring</h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Ielts Scoring is an AI-powered platform designed to help learners improve their IELTS skills through interactive games and challenges. Our mission is to make learning engaging, effective, and fun.
          </p>
          <div className="flex space-x-4 text-slate-400">
            {/* Cac icon mang xa question */}
            <a href="#" className="hover:text-white transition-colors">Facebook</a>
            <a href="#" className="hover:text-white transition-colors">LinkedIn</a>
          </div>
        </div>

        {/* Cot 2: Kham pha / Tinh nang */}
        <div>
          <h3 className="text-white text-md font-semibold mb-4 uppercase tracking-wider">Explore</h3>
          <ul className="space-y-2.5 text-sm">
            <li><a href="/#features" className="hover:text-white transition-colors">Features</a></li>
            <li><a href="/#pricing" className="hover:text-white transition-colors">Pricing</a></li>
            <li><a href="/#integrations" className="hover:text-white transition-colors">Integrations</a></li>
          </ul>
        </div>

        {/* Cot 3: Ho tro */}
        <div>
          <h3 className="text-white text-md font-semibold mb-4 uppercase tracking-wider">Support</h3>
          <ul className="space-y-2.5 text-sm">
            <li><a href="/docs" className="hover:text-white transition-colors">Documentation</a></li>
            <li><a href="/contact" className="hover:text-white transition-colors">Contact Support</a></li>
            <li><a href="/privacy" className="hover:text-white transition-colors">Privacy Policy</a></li>
          </ul>
        </div>

        {/* Cot 4: sign up receive tin tuc (Newsletter) */}
        <div className="space-y-4">
          <h3 className="text-white text-md font-semibold uppercase tracking-wider">Register for Updates</h3>
          <p className="text-sm text-slate-400">Register to stay updated with the latest news and offers.</p>
          <form className="flex flex-col sm:flex-row gap-2" onSubmit={(e) => e.preventDefault()}>
            <input 
              type="email" 
              placeholder="Enter your email" 
              className="bg-slate-800 text-white placeholder-slate-500 px-4 py-2 text-sm rounded border border-slate-700 focus:outline-none focus:border-blue-500 w-full"
            />
            <button className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2 rounded transition-colors whitespace-nowrap">
               Register
            </button>
          </form>
        </div>

      </div>

      {/* Dong you permission o duoi cung */}
      <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-slate-800 text-center text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-4">
        <p>&copy; {currentYear} Ielts Scoring AI Platform. All rights reserve?.</p>
        <div className="flex space-x-6">
          <a href="#" className="hover:text-slate-400">Terms of Service</a>
          <a href="#" className="hover:text-slate-400">Cookie Settings</a>
        </div>
      </div>
    </footer>
  );
}
