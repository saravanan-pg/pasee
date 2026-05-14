import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, LayoutDashboard } from 'lucide-react';

const SuccessModal: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="animate-scale-in max-w-2xl mx-auto text-center space-y-12 py-8">
      <div className="relative inline-block">
        <div className="relative w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-2xl border-4 border-emerald-50 text-emerald-600">
           <Trophy size={64} strokeWidth={1.5} />
        </div>
      </div>

      <div className="space-y-4">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
          Welcome to the <br />
          <span className="text-emerald-600">Delivery Partner Platform!</span>
        </h1>
        <p className="text-xl text-slate-500 font-medium max-w-lg mx-auto">
          Your application is currently under review. You will receive an SMS and Email once your account is activated.
        </p>
      </div>

      <div className="pt-8">
        <button 
          onClick={() => navigate('/admin/riders')}
          className="inline-flex items-center gap-3 bg-slate-900 hover:bg-black text-white px-12 py-5 rounded-2xl font-black text-xl transition-all shadow-2xl shadow-slate-900/20 active:scale-95"
        >
          <LayoutDashboard size={24} />
          Go to Dashboard
        </button>
      </div>
    </div>
  );
};

export default SuccessModal;
