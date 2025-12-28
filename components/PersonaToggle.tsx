
import React from 'react';
import { PersonaType } from '../types';

interface PersonaToggleProps {
  persona: PersonaType;
  onToggle: (type: PersonaType) => void;
}

const PersonaToggle: React.FC<PersonaToggleProps> = ({ persona, onToggle }) => {
  return (
    <div className="flex justify-center p-1 bg-slate-900 rounded-2xl w-full max-w-sm mx-auto mb-10 border border-slate-800 shadow-2xl">
      <button
        onClick={() => onToggle(PersonaType.HYPE_MAN)}
        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all duration-300 ${
          persona === PersonaType.HYPE_MAN 
            ? "gradient-hype text-white shadow-lg shadow-indigo-500/20" 
            : "text-slate-400 hover:text-white"
        }`}
      >
        <span className="text-xl">🚀</span>
        <span className="font-bold">Hype-Man</span>
      </button>
      <button
        onClick={() => onToggle(PersonaType.SHARK)}
        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all duration-300 ${
          persona === PersonaType.SHARK 
            ? "gradient-shark text-white shadow-lg shadow-red-500/20" 
            : "text-slate-400 hover:text-white"
        }`}
      >
        <span className="text-xl">🦈</span>
        <span className="font-bold">Shark Tank</span>
      </button>
    </div>
  );
};

export default PersonaToggle;
