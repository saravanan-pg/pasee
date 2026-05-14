import React, { useState, useEffect } from 'react';
import { Play, ArrowRight, ArrowLeft, Clock, BookOpen, Info } from 'lucide-react';

interface Props {
  onNext: () => void;
  onBack: () => void;
}

const TrainingSection: React.FC<Props> = ({ onNext, onBack }) => {
  const [videoWatched, setVideoWatched] = useState(false);
  const [timeLeft, setTimeLeft] = useState(5);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setVideoWatched(true);
    }
  }, [timeLeft]);

  return (
    <div className="animate-fade-in space-y-8 max-w-3xl mx-auto">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Delivery Excellence Training</h2>
        <p className="text-slate-500 font-medium">Watch this short video to understand our safety protocols.</p>
      </div>

      <div className="bg-slate-900 rounded-[2rem] overflow-hidden shadow-2xl relative aspect-video group">
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white bg-gradient-to-br from-slate-900 to-slate-800">
           <div className="w-20 h-20 bg-emerald-600 rounded-full flex items-center justify-center shadow-2xl shadow-emerald-600/50 group-hover:scale-110 transition-transform cursor-pointer">
             <Play size={40} fill="currentColor" />
           </div>
           <p className="mt-6 font-bold text-lg tracking-wide">Pasee Safety Training Module</p>
        </div>

        {!videoWatched && (
          <div className="absolute bottom-0 left-0 w-full h-2 bg-slate-800">
            <div 
              className="h-full bg-emerald-500 transition-all duration-1000 ease-linear"
              style={{ width: `${((5 - timeLeft) / 5) * 100}%` }}
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 flex items-start gap-4">
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center flex-shrink-0"><Clock size={24} /></div>
          <div><h4 className="font-bold text-slate-900">Watch Time</h4><p className="text-sm text-slate-500 font-medium">Please watch the full video.</p></div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 flex items-start gap-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0"><BookOpen size={24} /></div>
          <div><h4 className="font-bold text-slate-900">Quiz Format</h4><p className="text-sm text-slate-500 font-medium">5 Questions. 70% to pass.</p></div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-bold transition-colors">
          <ArrowLeft size={20} /> Back
        </button>

        <button 
          onClick={onNext}
          disabled={!videoWatched}
          className={`flex items-center gap-2 px-10 py-4 rounded-2xl font-black text-lg transition-all shadow-xl active:scale-95 ${videoWatched ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20' : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'}`}
        >
          {videoWatched ? <>Proceed to Quiz <ArrowRight size={20} /></> : <>Unlocks in {timeLeft}s...</>}
        </button>
      </div>
    </div>
  );
};

export default TrainingSection;
