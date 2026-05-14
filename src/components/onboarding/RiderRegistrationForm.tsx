import React, { useState } from 'react';
import {
  User,
  MapPin,
  Bike as BikeIcon,
  Zap,
  Footprints,
  Upload,
  X,
  FileText,
  AlertCircle
} from 'lucide-react';
import { OnboardingData } from '../../pages/RiderOnboardingPage';

interface Props {
  formData: OnboardingData;
  setFormData: React.Dispatch<React.SetStateAction<OnboardingData>>;
  onNext: () => void;
}

const RiderRegistrationForm: React.FC<Props> = ({ formData, setFormData, onNext }) => {
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fieldName: keyof OnboardingData) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, [fieldName]: file }));

      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews(prev => ({ ...prev, [fieldName as string]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeFile = (fieldName: keyof OnboardingData) => {
    setFormData(prev => ({ ...prev, [fieldName]: null }));
    setPreviews(prev => {
      const newPreviews = { ...prev };
      delete newPreviews[fieldName as string];
      return newPreviews;
    });
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.vehicleType) newErrors.vehicleType = 'Vehicle type is required';

    if (formData.vehicleType === 'Bike' || formData.vehicleType === 'EV Vehicle' || formData.vehicleType === '') {
      if (formData.vehicleType !== '') {
        if (!formData.license && !previews.license) newErrors.license = 'Driving license is required';
        if (!formData.rcBook && !previews.rcBook) newErrors.rcBook = 'RC book is required';
      }
      if (!formData.aadharCard && !previews.aadharCard) newErrors.aadharCard = 'Aadhar card is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onNext();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="animate-fade-in space-y-8">
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
        <h2 className="text-2xl font-black text-slate-900 mb-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
            <User size={24} />
          </div>
          Basic Details
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`w-full pl-10 pr-4 py-3 bg-slate-50 border ${errors.name ? 'border-red-500' : 'border-slate-200'} rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium`}
                placeholder="Enter your full name"
              />
            </div>
            {errors.name && <p className="text-xs text-red-500 font-bold flex items-center gap-1"><AlertCircle size={12} /> {errors.name}</p>}
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-bold text-slate-700">Residential Address</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-4 text-slate-400" size={18} />
              <textarea
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                rows={3}
                className={`w-full pl-10 pr-4 py-3 bg-slate-50 border ${errors.address ? 'border-red-500' : 'border-slate-200'} rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium`}
                placeholder="Enter your full residential address"
              />
            </div>
            {errors.address && <p className="text-xs text-red-500 font-bold flex items-center gap-1"><AlertCircle size={12} /> {errors.address}</p>}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
        <h2 className="text-2xl font-black text-slate-900 mb-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
            <BikeIcon size={24} />
          </div>
          Vehicle Information
        </h2>

        <div className="space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-700">Choose Vehicle Type</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { id: 'Bike', label: 'Bike', icon: <BikeIcon size={20} /> },
                { id: 'EV Vehicle', label: 'EV Vehicle', icon: <Zap size={20} /> },
                { id: 'Cycle', label: 'Cycle', icon: <Footprints size={20} /> },
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setFormData(prev => ({ ...prev, vehicleType: v.id as any }));
                    if (v.id === 'Cycle' && formData.name.trim() !== '' && formData.address.trim() !== '') {
                      onNext();
                    }
                  }}
                  className={`
                    flex items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all group
                    ${formData.vehicleType === v.id
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700 shadow-md scale-[1.02]'
                      : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200 hover:bg-white'}
                  `}
                >
                  <div className={`p-2 rounded-lg transition-colors ${formData.vehicleType === v.id ? 'bg-emerald-600 text-white' : 'bg-white text-slate-400 group-hover:text-slate-600'}`}>
                    {v.icon}
                  </div>
                  <span className="font-bold">{v.label}</span>
                </button>
              ))}
            </div>
            {errors.vehicleType && <p className="text-xs text-red-500 font-bold flex items-center gap-1"><AlertCircle size={12} /> {errors.vehicleType}</p>}
          </div>

          {(formData.vehicleType === 'Bike' || formData.vehicleType === 'EV Vehicle') && (
            <div className="space-y-2 animate-fade-in">
              <label className="text-sm font-bold text-slate-700">Automatic Speed Limit</label>
              <input
                type="text"
                value={formData.speedLimit}
                readOnly
                className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-2xl text-slate-500 font-bold cursor-not-allowed"
              />
              <p className="text-[10px] text-slate-400 font-medium">Speed limit is set to 30km/h for city safety compliance.</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
        <h2 className="text-2xl font-black text-slate-900 mb-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
            <FileText size={24} />
          </div>
          Document Verification
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FileUploadField
            label="Driving License"
            fieldName="license"
            preview={previews.license}
            onChange={(e) => handleFileChange(e, 'license')}
            onRemove={() => removeFile('license')}
            error={errors.license}
          />
          <FileUploadField
            label="RC Book"
            fieldName="rcBook"
            preview={previews.rcBook}
            onChange={(e) => handleFileChange(e, 'rcBook')}
            onRemove={() => removeFile('rcBook')}
            error={errors.rcBook}
          />
          <FileUploadField
            label="Aadhar Card"
            fieldName="aadharCard"
            preview={previews.aadharCard}
            onChange={(e) => handleFileChange(e, 'aadharCard')}
            onRemove={() => removeFile('aadharCard')}
            error={errors.aadharCard}
          />
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button
          type="submit"
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-10 py-4 rounded-2xl font-black text-lg transition-all shadow-xl shadow-emerald-600/20 active:scale-95"
        >
          Proceed to Training
        </button>
      </div>
    </form>
  );
};

interface FileUploadProps {
  label: string;
  fieldName: string;
  preview?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
  error?: string;
}

const FileUploadField: React.FC<FileUploadProps> = ({ label, fieldName, preview, onChange, onRemove, error }) => {
  return (
    <div className="space-y-2">
      <label className="text-sm font-bold text-slate-700">{label}</label>
      <div className={`
        relative h-48 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center overflow-hidden
        ${preview ? 'border-emerald-500 bg-emerald-50/30' : error ? 'border-red-300 bg-red-50/30' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'}
      `}>
        {preview ? (
          <div className="w-full h-full p-2 relative group">
            <img src={preview} alt="preview" className="w-full h-full object-cover rounded-xl" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
              <button
                type="button"
                onClick={onRemove}
                className="bg-white text-red-500 p-2 rounded-full shadow-lg hover:scale-110 transition-transform"
              >
                <X size={20} />
              </button>
            </div>
          </div>
        ) : (
          <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer p-4 text-center">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-slate-400 mb-3 shadow-sm group-hover:scale-110 transition-transform">
              <Upload size={20} />
            </div>
            <p className="text-xs font-bold text-slate-500">Click to upload</p>
            <input type="file" className="hidden" accept="image/*,application/pdf" onChange={onChange} />
          </label>
        )}
      </div>
      {error && <p className="text-xs text-red-500 font-bold flex items-center gap-1"><AlertCircle size={12} /> {error}</p>}
    </div>
  );
};

export default RiderRegistrationForm;
