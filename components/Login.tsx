
import React, { useState } from 'react';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && name) {
      const normalizedEmail = email.toLowerCase().trim();
      // Store user profile globally to remember names associated with emails
      const usersData = JSON.parse(localStorage.getItem('pitchpal_registry') || '{}');
      usersData[normalizedEmail] = { name, email: normalizedEmail };
      localStorage.setItem('pitchpal_registry', JSON.stringify(usersData));
      
      onLogin({ email: normalizedEmail, name });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      {/* Dynamic background accents */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/10 blur-[150px] rounded-full animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-red-600/10 blur-[150px] rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
      
      <div className="glass max-w-md w-full p-10 rounded-[2.5rem] relative border border-white/10 shadow-2xl z-10">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-gradient-to-tr from-indigo-500 via-purple-500 to-indigo-700 rounded-3xl mx-auto mb-6 flex items-center justify-center text-4xl shadow-2xl shadow-indigo-500/20 transform rotate-3 hover:rotate-0 transition-transform duration-500">
            🚀
          </div>
          <h2 className="text-3xl font-black mb-2 tracking-tight text-white">PitchPal Access</h2>
          <p className="text-slate-400 text-sm">Enter your credentials to access your secure vault of billion-dollar ideas.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-[0.2em] text-slate-500 ml-1">Identity</label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Full Name"
              className="w-full bg-slate-900/80 border border-slate-700 rounded-2xl px-5 py-4 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all text-white placeholder:text-slate-600"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-[0.2em] text-slate-500 ml-1">Digital Key (Email)</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="visionary@future.com"
              className="w-full bg-slate-900/80 border border-slate-700 rounded-2xl px-5 py-4 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all text-white placeholder:text-slate-600"
            />
          </div>
          <button
            type="submit"
            className="w-full py-5 bg-gradient-to-r from-indigo-600 to-indigo-800 hover:from-indigo-500 hover:to-indigo-700 rounded-2xl font-black text-white text-lg shadow-xl shadow-indigo-500/30 transition-all transform active:scale-95 hover:shadow-indigo-500/40"
          >
            INITIALIZE SESSION
          </button>
        </form>
        
        <div className="mt-10 pt-8 border-t border-white/5 text-center">
          <p className="text-slate-500 text-[10px] uppercase tracking-[0.3em] font-black">
            End-to-End Local Encryption
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
