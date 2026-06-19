import React, { useState, useEffect } from "react";
import { Wind, Play, RotateCcw } from "lucide-react";

const ZenMode = ({ darkMode }) => {
  const [isActive, setIsActive] = useState(false);
  const [breathStage, setBreathStage] = useState("Ready?");
  const [timer, setTimer] = useState(60);

  useEffect(() => {
    let interval;
    if (isActive && timer > 0) {
      interval = setInterval(() => {
        setTimer((t) => t - 1);
        
        // Stages for Box Breathing (4-4-4-4)
        const cycle = timer % 16;
        if (cycle >= 12) setBreathStage("Inhale... 🌬️");
        else if (cycle >= 8) setBreathStage("Hold... 🛑");
        else if (cycle >= 4) setBreathStage("Exhale... 🌪️");
        else setBreathStage("Hold... 🛑");
      }, 1000);
    } else if (timer === 0) {
      setIsActive(false);
      setBreathStage("Done! 🧘");
    }
    return () => clearInterval(interval);
  }, [isActive, timer]);

  const toggleZen = () => {
    setIsActive(!isActive);
    if (!isActive && timer === 0) {
      setTimer(60);
      setBreathStage("Inhale... 🌬️");
    }
  };

  const resetZen = () => {
    setIsActive(false);
    setTimer(60);
    setBreathStage("Ready?");
  };

  const cardClasses = darkMode 
    ? "bg-white/10 backdrop-blur-lg border-white/20" 
    : "bg-white border-slate-200 shadow-sm";

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold flex items-center justify-center gap-3">
          <Wind className="text-cyan-400" />
          Zen Mode
        </h1>
        <p className="opacity-60 text-lg">Calm your mind and reduce stress with guided breathing.</p>
      </div>

      <div className={`${cardClasses} p-12 rounded-[3rem] border flex flex-col items-center space-y-12 relative overflow-hidden`}>
        {/* Animated Background Pulse */}
        <div 
          className={`absolute w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl transition-all duration-[4000ms] ${isActive ? "scale-150 opacity-100" : "scale-100 opacity-50"}`}
          style={{ top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}
        ></div>

        {/* Breathing Circle */}
        <div className="relative z-10">
          <div 
            className={`w-64 h-64 rounded-full border-8 border-cyan-400/30 flex flex-col items-center justify-center shadow-2xl transition-all duration-[4000ms] ${
              isActive && breathStage.includes("Inhale") ? "scale-150 bg-cyan-400/20" : 
              isActive && breathStage.includes("Exhale") ? "scale-100 bg-cyan-400/5" : "scale-110"
            }`}
          >
            <p className="text-3xl font-black text-cyan-400">{breathStage}</p>
            <p className="text-sm opacity-60 mt-2 font-mono">00:{timer < 10 ? `0${timer}` : timer}</p>
          </div>
        </div>

        <div className="flex gap-4 relative z-10">
          <button 
            onClick={toggleZen}
            className={`px-10 py-4 rounded-2xl font-black text-xl flex items-center gap-3 transition-all hover:scale-105 ${
              isActive ? "bg-red-500 hover:bg-red-600" : "bg-cyan-500 hover:bg-cyan-600"
            } text-white shadow-xl shadow-cyan-500/20`}
          >
            {isActive ? "Pause" : timer === 0 ? "Restart" : "Start Guided Session"}
            <Play size={24} className={isActive ? "hidden" : ""} />
          </button>
          
          <button 
            onClick={resetZen}
            className={`p-4 rounded-2xl border transition-all hover:scale-110 ${darkMode ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-slate-100 border-slate-200 hover:bg-slate-200"}`}
          >
            <RotateCcw size={24} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-center relative z-10 pt-8 border-t border-white/5">
          <div>
            <p className="text-xs uppercase font-bold text-cyan-400 tracking-widest mb-1">Inhale</p>
            <p className="text-sm opacity-60">Deeply through nose</p>
          </div>
          <div>
            <p className="text-xs uppercase font-bold text-cyan-400 tracking-widest mb-1">Hold</p>
            <p className="text-sm opacity-60">Keep breath steady</p>
          </div>
          <div>
            <p className="text-xs uppercase font-bold text-cyan-400 tracking-widest mb-1">Exhale</p>
            <p className="text-sm opacity-60">Slowly through mouth</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ZenMode;
