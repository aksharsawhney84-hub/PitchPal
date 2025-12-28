
import React from 'react';
import { FeedbackResponse, PersonaType } from '../types';

interface FeedbackDisplayProps {
  feedback: FeedbackResponse;
  persona: PersonaType;
  onRefine: () => void;
  isImproving: boolean;
}

const FeedbackDisplay: React.FC<FeedbackDisplayProps> = ({ feedback, persona, onRefine, isImproving }) => {
  const isHype = persona === PersonaType.HYPE_MAN;

  return (
    <div className="space-y-8 mt-12 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      
      {/* Pivot / Improve Section */}
      <div className="relative group">
        {!feedback.refinedIdea ? (
           <button 
             onClick={onRefine}
             disabled={isImproving}
             className="w-full py-6 rounded-3xl bg-amber-500/10 border border-amber-500/30 text-amber-500 font-bold flex items-center justify-center gap-3 hover:bg-amber-500/20 transition-all group overflow-hidden"
           >
             <span className="text-2xl animate-pulse">💡</span>
             {isImproving ? "ARCHITECTING THE GOLDEN PIVOT..." : "GET A BETTER BUSINESS IDEA RELATED TO THIS"}
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-500/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
           </button>
        ) : (
          <div className="glass p-8 rounded-3xl border-2 border-amber-500/30 bg-amber-500/5 relative overflow-hidden">
            <div className="absolute top-0 left-0 p-2 bg-amber-500 text-black text-[10px] font-black uppercase tracking-tighter rounded-br-xl">The Golden Pivot</div>
            <h3 className="text-xl font-black mb-4 text-amber-500 uppercase tracking-widest flex items-center gap-2">
              ✨ The Visionary Evolution
            </h3>
            <p className="text-slate-200 leading-relaxed text-lg italic">
              {feedback.refinedIdea}
            </p>
          </div>
        )}
      </div>

      <div className={`glass p-8 rounded-3xl relative overflow-hidden border-t-2 ${isHype ? "border-indigo-500/50" : "border-red-500/50"}`}>
        <div className={`absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 rounded-full blur-3xl opacity-20 ${isHype ? "bg-indigo-500" : "bg-red-500"}`}></div>
        <h3 className={`text-xl font-bold mb-4 uppercase tracking-wider ${isHype ? "text-indigo-400" : "text-red-500"}`}>
          {isHype ? "The Vision" : "The Reality Check"}
        </h3>
        <p className="text-slate-200 leading-relaxed text-lg whitespace-pre-wrap italic">
          "{feedback.analysis}"
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="glass p-8 rounded-3xl">
          <h3 className={`text-xl font-bold mb-6 uppercase tracking-wider ${isHype ? "text-indigo-400" : "text-red-500"}`}>
            {isHype ? "🚀 Marketing Fire" : "⚠️ Lethal Risks"}
          </h3>
          <ul className="space-y-4">
            {feedback.slogans.map((item, idx) => (
              <li key={idx} className="flex items-start gap-4 p-3 bg-white/5 rounded-xl">
                <span className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${isHype ? "bg-indigo-500/20 text-indigo-400" : "bg-red-500/20 text-red-400"}`}>
                  {idx + 1}
                </span>
                <span className="text-slate-200">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass p-8 rounded-3xl">
          <h3 className={`text-xl font-bold mb-4 uppercase tracking-wider ${isHype ? "text-indigo-400" : "text-red-500"}`}>
            💰 Financial Blueprint (INR)
          </h3>
          <div className="text-3xl font-black mb-6 text-white tracking-tight">
            {feedback.totalEstimatedBudget}
          </div>
          <div className="space-y-3">
            {feedback.budgetBreakdown.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center p-4 bg-slate-900/40 rounded-2xl border border-slate-800">
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">{item.category}</div>
                  <div className="text-sm text-slate-300">{item.description}</div>
                </div>
                <div className={`font-mono font-bold ${isHype ? "text-indigo-400" : "text-red-400"}`}>{item.amount}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass p-8 rounded-3xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-yellow-500/10 rounded-xl text-yellow-500 text-2xl">🏛️</div>
          <h3 className={`text-xl font-bold uppercase tracking-wider ${isHype ? "text-indigo-400" : "text-red-500"}`}>
            Government Schemes & Grants
          </h3>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {feedback.governmentSchemes.map((scheme, idx) => (
            <div key={idx} className="group p-5 bg-slate-900/50 rounded-2xl border border-slate-800 hover:border-indigo-500/30 transition-all">
              <p className="text-slate-300 leading-relaxed font-medium">
                {scheme}
              </p>
            </div>
          ))}
        </div>
        
        {feedback.sources && feedback.sources.length > 0 && (
          <div className="mt-8 pt-8 border-t border-slate-800/50">
            <h4 className="text-xs font-bold text-slate-500 uppercase mb-4 tracking-[0.2em]">Verified Sources</h4>
            <div className="flex flex-wrap gap-4">
              {feedback.sources.map((source, idx) => (
                <a 
                  key={idx} 
                  href={source.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-slate-800 rounded-full text-xs text-indigo-400 hover:bg-slate-700 transition-colors flex items-center gap-2 border border-slate-700"
                >
                  <span className="truncate max-w-[150px]">{source.title}</span>
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedbackDisplay;
