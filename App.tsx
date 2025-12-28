
import React, { useState, useEffect } from 'react';
import { PersonaType, AppState, User } from './types';
import Header from './components/Header';
import PersonaToggle from './components/PersonaToggle';
import FeedbackDisplay from './components/FeedbackDisplay';
import Login from './components/Login';
import { generateFeedback, refineIdea } from './services/geminiService';

const App: React.FC = () => {
  // Use lazy initializer for session state
  const [state, setState] = useState<AppState>(() => {
    const savedUserJson = localStorage.getItem('pitchpal_current_session_user');
    const user = savedUserJson ? JSON.parse(savedUserJson) : null;
    
    // If we have a user, try to load THEIR specific pitch
    let pitch = '';
    if (user && user.email) {
      pitch = localStorage.getItem(`pitchpal_pitch_${user.email}`) || '';
    }

    return {
      user,
      persona: PersonaType.HYPE_MAN,
      pitch,
      isLoading: false,
      isImproving: false,
      feedback: null,
      error: null,
    };
  });

  const [location, setLocation] = useState<{ lat: number; lng: number } | undefined>();

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => console.log("Location access denied")
      );
    }
  }, []);

  // Effect to save pitch data whenever it changes, specifically for the logged-in user
  useEffect(() => {
    if (state.user && state.user.email) {
      localStorage.setItem(`pitchpal_pitch_${state.user.email}`, state.pitch);
    }
  }, [state.pitch, state.user]);

  const handleLogin = (user: User) => {
    localStorage.setItem('pitchpal_current_session_user', JSON.stringify(user));
    // When logging in, also fetch this user's specific saved pitch
    const savedPitch = localStorage.getItem(`pitchpal_pitch_${user.email}`) || '';
    setState(prev => ({ ...prev, user, pitch: savedPitch, feedback: null }));
  };

  const handleLogout = () => {
    localStorage.removeItem('pitchpal_current_session_user');
    setState(prev => ({ ...prev, user: null, feedback: null, pitch: '' }));
  };

  const handlePitchChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setState(prev => ({ ...prev, pitch: e.target.value }));
  };

  const handleTogglePersona = (persona: PersonaType) => {
    setState(prev => ({ ...prev, persona }));
  };

  const handleAnalyze = async () => {
    if (!state.pitch.trim()) {
      setState(prev => ({ ...prev, error: "Pitch something first, genius!" }));
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null, feedback: null }));

    try {
      const feedback = await generateFeedback(state.pitch, state.persona, location);
      setState(prev => ({ ...prev, feedback, isLoading: false }));
    } catch (err: any) {
      setState(prev => ({ ...prev, error: err.message, isLoading: false }));
    }
  };

  const handleRefineIdea = async () => {
    if (!state.feedback) return;
    setState(prev => ({ ...prev, isImproving: true, error: null }));
    
    try {
      const refined = await refineIdea(state.pitch);
      setState(prev => ({
        ...prev,
        isImproving: false,
        feedback: prev.feedback ? { ...prev.feedback, refinedIdea: refined } : null
      }));
    } catch (err: any) {
      setState(prev => ({ ...prev, isImproving: false, error: "Could not refine idea right now." }));
    }
  };

  if (!state.user) {
    return <Login onLogin={handleLogin} />;
  }

  const isHype = state.persona === PersonaType.HYPE_MAN;

  return (
    <div className="min-h-screen px-4 overflow-x-hidden flex flex-col selection:bg-indigo-500/30">
      {/* Background Ambience */}
      <div className={`fixed top-0 left-1/2 -translate-x-1/2 w-full h-[600px] blur-[140px] opacity-10 transition-all duration-1000 -z-10 ${
        isHype ? "bg-indigo-600" : "bg-red-600"
      }`}></div>

      <div className="max-w-4xl mx-auto pt-6 flex-grow w-full">
        {/* User Profile Mini-Bar */}
        <div className="flex justify-between items-center mb-8 px-4">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
              <div className="relative w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-indigo-400 font-black border border-slate-700 shadow-inner text-xl">
                {state.user.name[0]}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-0.5">Authorized Founder</div>
              <div className="text-base font-bold text-white flex items-center gap-2">
                {state.user.name}
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
              </div>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="text-[10px] font-black text-slate-500 hover:text-white transition-all uppercase tracking-[0.2em] bg-slate-800/30 hover:bg-red-900/20 px-4 py-2 rounded-xl border border-slate-700 hover:border-red-500/30"
          >
            Terminate Session
          </button>
        </div>

        <Header persona={state.persona} />
        
        <PersonaToggle 
          persona={state.persona} 
          onToggle={handleTogglePersona} 
        />

        <div className="relative group">
          <div className={`absolute -inset-1 rounded-[2.5rem] blur-2xl opacity-20 group-hover:opacity-40 transition duration-1000 ${
            isHype ? "bg-indigo-500" : "bg-red-500"
          }`}></div>
          <div className="relative glass p-8 md:p-12 rounded-[2.5rem] border border-white/5 shadow-2xl">
            <textarea
              value={state.pitch}
              onChange={handlePitchChange}
              placeholder="Inject your vision here... let's see if it survives the arena."
              className="w-full h-48 bg-transparent text-white text-2xl font-medium resize-none outline-none placeholder:text-slate-700 leading-relaxed custom-scrollbar"
            />
            
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 mt-8">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${isHype ? "bg-indigo-500 shadow-indigo-500/50" : "bg-red-500 shadow-red-500/50"} shadow-[0_0_10px_rgba(0,0,0,0.5)] animate-pulse`}></div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em]">
                  Encrypted Pitch Vault Active
                </p>
              </div>
              
              <button
                onClick={handleAnalyze}
                disabled={state.isLoading}
                className={`w-full md:w-auto px-12 py-5 rounded-2xl font-black text-white text-lg transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden ${
                  isHype ? "gradient-hype shadow-2xl shadow-indigo-500/40" : "gradient-shark shadow-2xl shadow-red-500/40"
                }`}
              >
                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                <span className="relative flex items-center gap-3">
                  {state.isLoading ? (
                    <>
                      <svg className="animate-spin h-6 w-6 text-white" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      CRUNCHING...
                    </>
                  ) : (
                    isHype ? "GET HYPED 🚀" : "THE CHOPPING BLOCK 🦈"
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>

        {state.error && (
          <div className="mt-8 p-6 rounded-2xl bg-red-900/20 border border-red-500/30 text-red-400 text-center font-bold animate-pulse uppercase tracking-widest text-sm shadow-lg shadow-red-500/10">
            {state.error}
          </div>
        )}

        {state.feedback && (
          <FeedbackDisplay 
            feedback={state.feedback} 
            persona={state.persona} 
            onRefine={handleRefineIdea}
            isImproving={state.isImproving}
          />
        )}

        {!state.feedback && !state.isLoading && (
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="glass p-8 rounded-3xl text-center border-white/5 opacity-40 hover:opacity-100 transition-all duration-500 hover:translate-y-[-4px]">
              <div className="text-3xl mb-4">📍</div>
              <h4 className="font-black text-slate-300 text-xs uppercase tracking-[0.2em] mb-3">Geo-Grounding</h4>
              <p className="text-slate-500 text-xs leading-relaxed font-medium">Hyper-local grants and schemes pinpointed to your region via Gemini Search.</p>
            </div>
            <div className="glass p-8 rounded-3xl text-center border-white/5 opacity-40 hover:opacity-100 transition-all duration-500 hover:translate-y-[-4px]">
              <div className="text-3xl mb-4">🧾</div>
              <h4 className="font-black text-slate-300 text-xs uppercase tracking-[0.2em] mb-3">Capital Audit</h4>
              <p className="text-slate-500 text-xs leading-relaxed font-medium">Algorithmic Capex/Opex estimates broken down by priority categories.</p>
            </div>
            <div className="glass p-8 rounded-3xl text-center border-white/5 opacity-40 hover:opacity-100 transition-all duration-500 hover:translate-y-[-4px]">
              <div className="text-3xl mb-4">⚡</div>
              <h4 className="font-black text-slate-300 text-xs uppercase tracking-[0.2em] mb-3">Market Roast</h4>
              <p className="text-slate-500 text-xs leading-relaxed font-medium">Choose between lethal cynicism or high-octane visionary hype.</p>
            </div>
          </div>
        )}
      </div>

      {/* Footer Credits */}
      <footer className="w-full py-12 mt-auto text-center border-t border-white/5 bg-slate-900/20 backdrop-blur-sm">
        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] mb-4">Executive Production</p>
        <p className="text-slate-400 text-sm font-bold tracking-wide flex items-center justify-center gap-2">
          Made by <span className="text-white bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">Akshar, Ishant, Sumit and Himanshu</span>
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-800"></span>
          <span className="w-1.5 h-1.5 rounded-full bg-slate-700"></span>
          <span className="w-1.5 h-1.5 rounded-full bg-slate-800"></span>
        </div>
      </footer>
    </div>
  );
};

export default App;
