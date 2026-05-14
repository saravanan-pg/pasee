import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  Circle, 
  ChevronRight, 
  ArrowLeft,
  Bike,
  Smartphone,
  ShieldCheck,
  Trophy
} from 'lucide-react';
import RiderRegistrationForm from '../components/onboarding/RiderRegistrationForm';
import TrainingSection from '../components/onboarding/TrainingSection';
import QuizSection from '../components/onboarding/QuizSection';
import SuccessModal from '../components/onboarding/SuccessModal';
import { addRiderToStore } from '../admin/data/mockData';

export type OnboardingData = {
  name: string;
  address: string;
  vehicleType: 'Bike' | 'EV Vehicle' | 'Cycle' | '';
  speedLimit: string;
  license?: File | null;
  rcBook?: File | null;
  aadharCard?: File | null;
};

const RiderOnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<OnboardingData>({
    name: '',
    address: '',
    vehicleType: '',
    speedLimit: '30 km/h',
    license: null,
    rcBook: null,
    aadharCard: null,
  });

  const steps = [
    { title: 'Registration', icon: <Smartphone size={20} /> },
    { title: 'Training', icon: <ShieldCheck size={20} /> },
    { title: 'Quiz', icon: <CheckCircle2 size={20} /> },
    { title: 'Success', icon: <Trophy size={20} /> },
  ];

  const handleNext = () => {
    if (currentStep === 2) {
      const newRider = {
        id: `rider_${Math.floor(Math.random() * 10000)}`,
        name: formData.name,
        phone: "+1 000 000 0000",
        email: `${formData.name.split(' ')[0].toLowerCase()}@rider.com`,
        area: formData.address.substring(0, 15) + "...",
        vehicleType: formData.vehicleType || "Cycle",
        vehicleNumber: "NEW-0000",
        status: "Online",
        currentOrder: "-",
        ordersToday: 0,
        avgDeliveryTime: "0 min",
        rating: 5.0,
        photo: "https://ui-avatars.com/api/?name=" + encodeURIComponent(formData.name) + "&background=random",
        licenseNumber: "Pending",
        aadharNumber: "Pending"
      };
      addRiderToStore(newRider);
    }
    setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const handleBack = () => {
    if (currentStep === 0) {
      navigate(-1);
    } else {
      setCurrentStep((prev) => Math.max(prev - 1, 0));
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <RiderRegistrationForm 
            formData={formData} 
            setFormData={setFormData} 
            onNext={handleNext} 
          />
        );
      case 1:
        return (
          <TrainingSection 
            onNext={handleNext} 
            onBack={handleBack}
          />
        );
      case 2:
        return (
          <QuizSection 
            onNext={handleNext} 
            onFail={() => setCurrentStep(1)} // Back to training if failed
          />
        );
      case 3:
        return <SuccessModal />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-4 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button 
            onClick={handleBack}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-semibold transition-colors"
          >
            <ArrowLeft size={20} />
            <span className="hidden sm:inline">Back</span>
          </button>
          
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              P
            </div>
            <span className="font-bold text-slate-900">Partner Onboarding</span>
          </div>

          <div className="w-20" /> {/* Spacer for balance */}
        </div>
      </header>

      {/* Progress Bar */}
      <div className="bg-white border-b border-slate-100 px-4 py-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between relative">
            {/* Background Line */}
            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 -translate-y-1/2 z-0" />
            
            {/* Active Line Progress */}
            <div 
              className="absolute top-1/2 left-0 h-0.5 bg-emerald-500 -translate-y-1/2 z-0 transition-all duration-500" 
              style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
            />

            {steps.map((step, idx) => (
              <div key={idx} className="relative z-10 flex flex-col items-center gap-2">
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300
                  ${idx < currentStep ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 
                    idx === currentStep ? 'bg-white border-2 border-emerald-500 text-emerald-500 shadow-lg' : 
                    'bg-white border-2 border-slate-200 text-slate-400'}
                `}>
                  {idx < currentStep ? <CheckCircle2 size={20} /> : step.icon}
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider transition-colors duration-300 ${idx <= currentStep ? 'text-emerald-600' : 'text-slate-400'}`}>
                  {step.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-8">
        <div className="max-w-4xl mx-auto">
          {renderStep()}
        </div>
      </main>

      {/* Footer Branding */}
      <footer className="py-8 text-center text-slate-400 text-xs font-medium">
        © {new Date().getFullYear()} Pasee Logistics. All rights reserved.
      </footer>
    </div>
  );
};

export default RiderOnboardingPage;
