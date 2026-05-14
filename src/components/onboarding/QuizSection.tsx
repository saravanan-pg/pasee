import React, { useState } from 'react';
import { HelpCircle, Check, X, ChevronRight, RotateCcw } from 'lucide-react';

interface Props {
  onNext: () => void;
  onFail: () => void;
}

const questions = [
  { id: 1, question: "What is the maximum speed limit for Pasee delivery partners in residential areas?", options: ["20 km/h", "30 km/h", "40 km/h", "50 km/h"], correct: 1 },
  { id: 2, question: "When should you mark an order as 'Out for Delivery'?", options: ["When you reach the restaurant", "When you receive the food from the restaurant", "When you are 1km away from customer", "After reaching customer"], correct: 1 },
  { id: 3, question: "If a customer is unreachable, what is the first step you should take?", options: ["Cancel the order immediately", "Keep the food for yourself", "Call the support team through the app", "Wait at the gate for 1 hour"], correct: 2 },
  { id: 4, question: "Which document is NOT mandatory for Cycle delivery partners?", options: ["Aadhar Card", "Driving License", "Phone Number", "Home Address"], correct: 1 },
  { id: 5, question: "How should food be placed in the delivery bag?", options: ["Vertically to save space", "Horizontally and securely on the base", "It doesn't matter", "Outside the bag if it's hot"], correct: 1 }
];

const QuizSection: React.FC<Props> = ({ onNext, onFail }) => {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);

  const handleSelect = (idx: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQ] = idx;
    setAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (currentQ < questions.length - 1) setCurrentQ(currentQ + 1);
    else setShowResult(true);
  };

  const score = (answers.filter((ans, idx) => ans === questions[idx].correct).length / questions.length) * 100;
  const passed = score >= 70;

  if (showResult) {
    return (
      <div className="animate-scale-in max-w-2xl mx-auto bg-white rounded-[2.5rem] p-8 sm:p-12 shadow-2xl border border-slate-100 text-center space-y-8">
        <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center shadow-lg ${passed ? 'bg-emerald-100 text-emerald-600 shadow-emerald-500/20' : 'bg-red-100 text-red-600 shadow-red-500/20'}`}>
          {passed ? <Check size={48} strokeWidth={3} /> : <X size={48} strokeWidth={3} />}
        </div>
        <h2 className="text-4xl font-black text-slate-900">{passed ? "Congratulations!" : "Almost there!"}</h2>
        <p className="text-slate-500 font-bold text-lg">Your Score: <span className={passed ? 'text-emerald-600' : 'text-red-600'}>{score}%</span></p>
        <p className="text-slate-600 font-medium leading-relaxed">{passed ? "You're now ready to join the Pasee Logistics team!" : "You didn't reach the minimum passing score of 70%. Please review the training video and try the quiz again."}</p>
        <div className="pt-4">
          {passed ? (
            <button onClick={onNext} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-5 rounded-2xl font-black text-xl transition-all shadow-xl flex justify-center gap-3"><ChevronRight size={24} /> Finish Onboarding</button>
          ) : (
            <button onClick={onFail} className="w-full bg-slate-900 hover:bg-black text-white px-8 py-5 rounded-2xl font-black text-xl transition-all shadow-xl flex justify-center gap-3"><RotateCcw size={20} /> Retake Training</button>
          )}
        </div>
      </div>
    );
  }

  const q = questions[currentQ];

  return (
    <div className="animate-fade-in max-w-2xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div><h2 className="text-2xl font-black text-slate-900">Partner Quiz</h2><p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Question {currentQ + 1} of {questions.length}</p></div>
        <div className="w-16 h-16 rounded-2xl bg-white border border-slate-100 flex flex-col items-center justify-center shadow-sm"><span className="text-emerald-600 font-black text-xl">{currentQ + 1}</span></div>
      </div>
      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-emerald-500 transition-all" style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }} /></div>
      <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 space-y-8">
        <h3 className="text-xl font-bold text-slate-900 leading-tight">{q.question}</h3>
        <div className="grid grid-cols-1 gap-4">
          {q.options.map((opt, idx) => (
            <button key={idx} onClick={() => handleSelect(idx)} className={`text-left p-6 rounded-2xl border-2 transition-all font-bold text-lg ${answers[currentQ] === idx ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-md translate-x-2' : 'border-slate-100 bg-slate-50 text-slate-600 hover:bg-white'}`}>
              {opt}
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-end">
        <button onClick={nextQuestion} disabled={answers[currentQ] === undefined} className={`flex items-center gap-2 px-12 py-4 rounded-2xl font-black text-lg transition-all shadow-xl ${answers[currentQ] !== undefined ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>
          {currentQ < questions.length - 1 ? 'Next Question' : 'Finish Quiz'} <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default QuizSection;
