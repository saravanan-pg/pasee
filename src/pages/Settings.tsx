import React, { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { formatCurrency } from '../utils/currencyUtils';
import {
  Settings as CreditCard, Receipt, IndianRupee,
  ToggleLeft, ToggleRight, Plus, X, Trash2, Save, Globe, Printer, Layout, Check, RefreshCw,
  Upload, Wifi, Bluetooth, Cable, Network
} from 'lucide-react';
import { ManagedPrinter } from '../data/seedData';

type SettingsTab = 'language' | 'printer' | 'billing' | 'payment' | 'taxes' | 'receipt' | 'discounts';

// ─────────────────────────────────────────────
// PRINTER CARD COMPONENT
// ─────────────────────────────────────────────
const INTERFACE_OPTIONS: { label: ManagedPrinter['interface']; icon: React.ReactNode; color: string }[] = [
  { label: 'Bluetooth', icon: <Bluetooth size={14} />, color: 'text-blue-600 bg-blue-50 border-blue-200' },
  { label: 'Ethernet', icon: <Network size={14} />, color: 'text-green-600 bg-green-50 border-green-200' },
  { label: 'WiFi', icon: <Wifi size={14} />, color: 'text-purple-600 bg-purple-50 border-purple-200' },
  { label: 'USB', icon: <Cable size={14} />, color: 'text-orange-600 bg-orange-50 border-orange-200' },
];

interface PrinterCardProps {
  printer: ManagedPrinter;
  index: number;
  onUpdate: (id: string, updates: Partial<ManagedPrinter>) => void;
  onDelete: (id: string) => void;
  onSave: (id: string) => void;
  onTest: (id: string) => void;
  isSaved: boolean;
  isTested: boolean;
}

function PrinterCard({ printer, index, onUpdate, onDelete, onSave, onTest, isSaved, isTested }: PrinterCardProps) {
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'ok' | 'fail'>('idle');

  const handleTest = () => {
    setTestStatus('testing');
    setTimeout(() => {
      const ok = Math.random() > 0.3; // simulate
      setTestStatus(ok ? 'ok' : 'fail');
      onTest(printer.id);
      setTimeout(() => setTestStatus('idle'), 3000);
    }, 1200);
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden">
      {/* Card Header */}
      <div className="flex items-center justify-between px-5 py-3 bg-gray-50 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center shadow-sm">
            <Printer size={14} className="text-gray-500" />
          </div>
          <span className="text-xs font-black text-gray-500 uppercase tracking-widest">
            Printer #{index + 1}
          </span>
          {isSaved && (
            <span className="flex items-center gap-1 text-[9px] font-black text-emerald-600 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full uppercase tracking-widest">
              <Check size={8} /> Saved
            </span>
          )}
        </div>
        <button
          onClick={() => onDelete(printer.id)}
          className="p-1.5 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-500 transition-colors"
          title="Delete Printer"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Card Body */}
      <div className="p-5 space-y-4">
        {/* Name + Model */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">
              Printer Name
            </label>
            <input
              className="input-field text-sm"
              placeholder="e.g. Kitchen Printer 1"
              value={printer.name}
              onChange={e => onUpdate(printer.id, { name: e.target.value })}
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">
              Printer Model
            </label>
            <input
              className="input-field text-sm"
              placeholder="e.g. TSV-8827"
              value={printer.model}
              onChange={e => onUpdate(printer.id, { model: e.target.value })}
            />
          </div>
        </div>

        {/* Interface Type */}
        <div>
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">
            Interface Type
          </label>
          <div className="grid grid-cols-4 gap-2">
            {INTERFACE_OPTIONS.map(opt => (
              <button
                key={opt.label}
                type="button"
                onClick={() => onUpdate(printer.id, { interface: opt.label })}
                className={`flex flex-col items-center gap-1.5 py-2.5 px-2 rounded-xl border-2 text-[10px] font-black uppercase tracking-widest transition-all ${
                  printer.interface === opt.label
                    ? `${opt.color} border-current shadow-sm scale-[1.03]`
                    : 'bg-gray-50 text-gray-400 border-transparent hover:bg-white hover:border-gray-200 hover:text-gray-600'
                }`}
              >
                {opt.icon}
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Page Size */}
        <div>
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">
            Page Size
          </label>
          <div className="flex bg-gray-100 p-1 rounded-xl gap-1">
            {(['58MM', '80MM'] as const).map(sz => (
              <button
                key={sz}
                type="button"
                onClick={() => onUpdate(printer.id, { pageSize: sz })}
                className={`flex-1 py-2 text-xs font-black rounded-lg transition-all ${
                  printer.pageSize === sz
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        {/* Printer Options */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4 bg-gray-50 rounded-2xl px-4 py-3">
            <div>
              <p className="text-sm font-black text-gray-900">Auto Print</p>
              <p className="text-xs text-gray-500">Print automatically when ready</p>
            </div>
            <button
              type="button"
              onClick={() => onUpdate(printer.id, { autoPrint: !printer.autoPrint })}
              className={`inline-flex h-11 w-14 items-center justify-center rounded-full border-1 transition-colors ${printer.autoPrint ? 'border-emerald-400 bg-emerald-50 text-emerald-600' : 'border-gray-200 bg-white text-gray-300'}`}
            >
              {printer.autoPrint ? <ToggleRight size={30} /> : <ToggleLeft size={30} />}
            </button>
          </div>
          <div className="flex items-center justify-between gap-4 bg-gray-50 rounded-2xl px-4 py-3">
            <div>
              <p className="text-sm font-black text-gray-900">Default Printer</p>
              <p className="text-xs text-gray-500">Use this printer by default</p>
            </div>
            <button
              type="button"
              onClick={() => onUpdate(printer.id, { defaultPrinter: !printer.defaultPrinter })}
              className={`inline-flex h-11 w-14 items-center justify-center rounded-full border-1 transition-colors ${printer.defaultPrinter ? 'border-emerald-400 bg-emerald-50 text-emerald-600' : 'border-gray-200 bg-white text-gray-300'}`}
            >
              {printer.defaultPrinter ? <ToggleRight size={30} /> : <ToggleLeft size={30} />}
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-1">
          <button
            onClick={handleTest}
            disabled={testStatus === 'testing'}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold border-2 transition-all ${
              testStatus === 'ok'
                ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                : testStatus === 'fail'
                  ? 'border-red-300 bg-red-50 text-red-600'
                  : testStatus === 'testing'
                    ? 'border-gray-200 bg-gray-50 text-gray-400 animate-pulse'
                    : 'border-gray-200 bg-white text-gray-500 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50'
            }`}
          >
            <RefreshCw size={12} className={testStatus === 'testing' ? 'animate-spin' : ''} />
            {testStatus === 'testing' ? 'Testing...' : testStatus === 'ok' ? 'Connected ✓' : testStatus === 'fail' ? 'Failed ✗' : 'Test Connection'}
          </button>
          <button
            onClick={() => onSave(printer.id)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold bg-gray-900 text-white hover:bg-black transition-all shadow-sm"
          >
            <Save size={12} /> Save Printer
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// PRINTER SECTION COMPONENT
// ─────────────────────────────────────────────
interface PrinterSectionProps {
  title: string;
  subtitle: string;
  icon: string;
  accentColor: 'blue' | 'orange';
  printers: ManagedPrinter[];
  onAdd: () => void;
  onUpdate: (id: string, updates: Partial<ManagedPrinter>) => void;
  onDelete: (id: string) => void;
  onSave: (id: string) => void;
  onTest: (id: string) => void;
  savedIds: string[];
  testedIds: Record<string, boolean>;
}

function PrinterSection({ title, subtitle, icon, accentColor, printers, onAdd, onUpdate, onDelete, onSave, onTest, savedIds, testedIds }: PrinterSectionProps) {
  const accent = accentColor === 'blue'
    ? { bg: 'bg-blue-50', border: 'border-blue-100', text: 'text-blue-700', btn: 'bg-blue-600 hover:bg-blue-700 shadow-blue-100' }
    : { bg: 'bg-orange-50', border: 'border-orange-100', text: 'text-orange-700', btn: 'bg-orange-500 hover:bg-orange-600 shadow-orange-100' };

  return (
    <div className={`rounded-2xl border-2 ${accent.border} overflow-hidden`}>
      {/* Section Header */}
      <div className={`${accent.bg} px-6 py-4 flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <span className="text-2xl">{icon}</span>
          <div>
            <h4 className={`font-black text-base ${accent.text}`}>{title}</h4>
            <p className="text-xs text-gray-500 font-medium mt-0.5">{subtitle}</p>
          </div>
          <span className={`ml-2 text-[10px] font-black px-2 py-0.5 rounded-full ${accent.bg} ${accent.text} border ${accent.border}`}>
            {printers.length} {printers.length === 1 ? 'Printer' : 'Printers'}
          </span>
        </div>
        <button
          onClick={onAdd}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-black uppercase tracking-widest transition-all shadow-md ${accent.btn}`}
        >
          <Plus size={14} /> Add Printer
        </button>
      </div>

      {/* Printer Cards Grid */}
      <div className="p-6">
        {printers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50">
            <Printer size={28} className="text-gray-300 mb-3" />
            <p className="text-sm font-bold text-gray-400">No printers configured</p>
            <p className="text-xs text-gray-400 mt-1">Click <strong>+ Add Printer</strong> to set up a printer for this section.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {printers.map((printer, idx) => (
              <PrinterCard
                key={printer.id}
                printer={printer}
                index={idx}
                onUpdate={onUpdate}
                onDelete={onDelete}
                onSave={onSave}
                onTest={onTest}
                isSaved={savedIds.includes(printer.id)}
                isTested={!!testedIds[printer.id]}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const { settings, updateSettings } = useHotel();
  const [activeTab, setActiveTab] = useState<SettingsTab>('language');
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [newPaymentType, setNewPaymentType] = useState('');
  const [showAddTax, setShowAddTax] = useState(false);
  const [newTax, setNewTax] = useState({ label: '', rate: 0 });
  const [isUploading, setIsUploading] = useState(false);
  const [savedPrinters, setSavedPrinters] = useState<{ bill: string[]; kot: string[] }>({ bill: [], kot: [] });
  const [testedPrinters, setTestedPrinters] = useState<Record<string, boolean>>({});

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      updateSettings({ hotelLogo: base64String });
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };
  const tabs = [
    { key: 'language' as const, label: 'Language', icon: Globe },
    { key: 'printer' as const, label: 'Printer Settings', icon: Printer },
    { key: 'billing' as const, label: 'Billing & subscription', icon: CreditCard },
    { key: 'payment' as const, label: 'Payment Types', icon: IndianRupee },
    { key: 'taxes' as const, label: 'Taxes', icon: Receipt },
    { key: 'receipt' as const, label: 'Receipt Header', icon: Layout },
  ];


  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Configure your hotel management system</p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Tabs */}
        <div className="w-56 flex-shrink-0">
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all border-l-2 ${
                  activeTab === tab.key
                    ? 'bg-primary-50 text-primary-700 border-primary-600'
                    : 'text-gray-600 hover:bg-gray-50 border-transparent'
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {/* Language Settings */}
          {activeTab === 'language' && (
            <div className="card animate-fade-in">
              <h3 className="section-title mb-1">Language Settings</h3>
              <p className="text-sm text-gray-500 mb-6">Choose your preferred language for the interface and menu</p>
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { id: 'English', label: 'English', sub: 'Default System Language', flag: '🇺🇸' },
                    { id: 'Tamil', label: 'Tamil', sub: 'தமிழ்', flag: '🇮🇳' },
                    { id: 'Other', label: 'Hindi', sub: 'Coming Soon', flag: '🇮🇳', disabled: true },
                  ].map(lang => (
                    <button
                      key={lang.id}
                      disabled={lang.disabled}
                      onClick={() => updateSettings({ language: lang.id as any })}
                      className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left ${
                        settings.language === lang.id
                          ? 'border-primary-600 bg-primary-50/50'
                          : lang.disabled 
                            ? 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed'
                            : 'border-gray-50 hover:border-primary-200 hover:bg-gray-50'
                      }`}
                    >
                      <span className="text-3xl">{lang.flag}</span>
                      <div className="flex-1">
                        <p className="font-bold text-gray-900">{lang.label}</p>
                        <p className="text-xs text-gray-500">{lang.sub}</p>
                      </div>
                      {settings.language === lang.id && (
                        <div className="w-6 h-6 rounded-full bg-primary-600 flex items-center justify-center text-white">
                          <Check size={14} />
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                <div className="bg-amber-50 rounded-2xl p-6 border border-amber-100 flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
                    <Globe size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-amber-900">Current Language: {settings.language}</h4>
                    <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                      All UI text and labels are currently being served in {settings.language}. This structure is built to support automated localization in the next phase.
                    </p>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button className="btn-primary flex items-center gap-2 group px-8">
                    <Save size={16} /> Save Language
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Printer Settings — Multi-printer management */}
          {activeTab === 'printer' && (
            <div className="space-y-8 animate-fade-in">
              <div>
                <h3 className="page-title text-xl">Printer Configuration</h3>
                <p className="text-base text-gray-500 mt-1">Manage thermal printers for bills and kitchen orders</p>
              </div>

              {/* SECTION 1: Customer Bill Printers */}
              <PrinterSection
                title="Customer Bill Printer"
                subtitle="Printers assigned to print customer receipts and tax invoices"
                icon="🧾"
                accentColor="blue"
                printers={settings.customerBillPrinters || []}
                onAdd={() => {
                  const newP: ManagedPrinter = { id: `cbp-${Date.now()}`, name: '', model: '', interface: 'USB', pageSize: '80MM', autoPrint: false, defaultPrinter: false };
                  updateSettings({ customerBillPrinters: [...(settings.customerBillPrinters || []), newP] });
                }}
                onUpdate={(id, updates) => {
                  updateSettings({ customerBillPrinters: (settings.customerBillPrinters || []).map(p => p.id === id ? { ...p, ...updates } : p) });
                }}
                onDelete={(id) => {
                  updateSettings({ customerBillPrinters: (settings.customerBillPrinters || []).filter(p => p.id !== id) });
                  setSavedPrinters(s => ({ ...s, bill: s.bill.filter(i => i !== id) }));
                }}
                onSave={(id) => setSavedPrinters(s => ({ ...s, bill: s.bill.includes(id) ? s.bill : [...s.bill, id] }))}
                onTest={(id) => setTestedPrinters(t => ({ ...t, [id]: true }))}
                savedIds={savedPrinters.bill}
                testedIds={testedPrinters}
              />

              {/* SECTION 2: KOT Printers */}
              <PrinterSection
                title="KOT Printer"
                subtitle="Printers assigned to print Kitchen Order Tickets"
                icon="🍳"
                accentColor="orange"
                printers={settings.kotPrinters || []}
                onAdd={() => {
                  const newP: ManagedPrinter = { id: `kot-${Date.now()}`, name: '', model: '', interface: 'Bluetooth', pageSize: '58MM', autoPrint: false, defaultPrinter: false };
                  updateSettings({ kotPrinters: [...(settings.kotPrinters || []), newP] });
                }}
                onUpdate={(id, updates) => {
                  updateSettings({ kotPrinters: (settings.kotPrinters || []).map(p => p.id === id ? { ...p, ...updates } : p) });
                }}
                onDelete={(id) => {
                  updateSettings({ kotPrinters: (settings.kotPrinters || []).filter(p => p.id !== id) });
                  setSavedPrinters(s => ({ ...s, kot: s.kot.filter(i => i !== id) }));
                }}
                onSave={(id) => setSavedPrinters(s => ({ ...s, kot: s.kot.includes(id) ? s.kot : [...s.kot, id] }))}
                onTest={(id) => setTestedPrinters(t => ({ ...t, [id]: true }))}
                savedIds={savedPrinters.kot}
                testedIds={testedPrinters}
              />
            </div>
          )}

          {/* Billing */}
          {activeTab === 'billing' && (
            <div className="card animate-fade-in">
              <h3 className="section-title mb-1">Billing & Subscription</h3>
              <p className="text-sm text-gray-500 mb-6">Manage your subscription plan</p>
              <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl p-6 text-white mb-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm opacity-80">Current Plan</p>
                    <h4 className="text-2xl font-bold mt-1">Professional</h4>
                    <p className="text-sm opacity-80 mt-2">Unlimited items, employees, and orders</p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold">{formatCurrency(49, settings.currency)}</p>
                    <p className="text-sm opacity-80">/month</p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-white/20 flex items-center justify-between">
                  <p className="text-sm opacity-80">Next billing: April 15, 2026</p>
                  <button className="px-4 py-2 bg-white text-primary-700 rounded-lg text-sm font-medium hover:bg-primary-50 transition-colors">Manage</button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { name: 'Starter', price: 19, features: ['Up to 50 items', '2 employees', 'Basic reports'] },
                  { name: 'Professional', price: 49, features: ['Unlimited items', 'Unlimited employees', 'Advanced reports', 'Inventory management'], current: true },
                  { name: 'Enterprise', price: 99, features: ['Everything in Pro', 'Multi-location', 'API access', 'Priority support', 'Custom branding'] },
                ].map(plan => (
                  <div key={plan.name} className={`rounded-xl border-2 p-5 ${plan.current ? 'border-primary-500 bg-primary-50/30' : 'border-gray-200'}`}>
                    <h4 className="font-semibold">{plan.name}</h4>
                    <p className="text-2xl font-bold mt-2">{formatCurrency(plan.price, settings.currency)}<span className="text-sm font-normal text-gray-500">/mo</span></p>
                    <ul className="mt-4 space-y-2">
                      {plan.features.map(f => (
                        <li key={f} className="text-sm text-gray-600 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary-500"></span>{f}
                        </li>
                      ))}
                    </ul>
                    <button className={`w-full mt-4 py-2 rounded-lg text-sm font-medium transition-colors ${plan.current ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                      {plan.current ? 'Current Plan' : 'Upgrade'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Payment Types */}
          {activeTab === 'payment' && (
            <div className="card animate-fade-in">
              <h3 className="section-title mb-1">Payment Types</h3>
              <p className="text-sm text-gray-500 mb-6">Configure accepted payment methods</p>
              <div className="space-y-3">
                {(settings.paymentTypes || []).map(pt => (
                  <div key={pt} className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm">
                        {pt === 'Cash' ? '💵' : pt === 'Card' ? '💳' : pt === 'UPI' ? '📱' : '👛'}
                      </div>
                      <span className="font-medium text-sm">{pt}</span>
                    </div>
                    <button
                      onClick={() => updateSettings({ paymentTypes: (settings.paymentTypes || []).filter(p => p !== pt) })}
                      className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
              {showAddPayment ? (
                <div className="flex items-center gap-2 mt-4">
                  <input className="input-field" value={newPaymentType} onChange={e => setNewPaymentType(e.target.value)} placeholder="e.g., Bank Transfer" />
                  <button onClick={() => {
                    if (newPaymentType.trim()) {
                      updateSettings({ paymentTypes: [...(settings.paymentTypes || []), newPaymentType.trim()] });
                      setNewPaymentType('');
                      setShowAddPayment(false);
                    }
                  }} className="btn-primary"><Plus size={14} /> Add</button>
                  <button onClick={() => setShowAddPayment(false)} className="btn-secondary"><X size={14} /></button>
                </div>
              ) : (
                <button onClick={() => setShowAddPayment(true)} className="btn-secondary mt-4"><Plus size={14} /> Add Payment Type</button>
              )}
            </div>
          )}


          {/* Taxes */}
          {activeTab === 'taxes' && (() => {
            const cgstEntry = settings.taxes.find(t => t.label === 'CGST') || { id: 'tax-1', label: 'CGST', rate: 2.5 };
            const sgstEntry = settings.taxes.find(t => t.label === 'SGST') || { id: 'tax-2', label: 'SGST', rate: 2.5 };
            const otherTaxes = settings.taxes.filter(t => t.label !== 'CGST' && t.label !== 'SGST');
            const totalGst = cgstEntry.rate + sgstEntry.rate;

            const saveTaxRate = (label: 'CGST' | 'SGST', rate: number) => {
              const updated = settings.taxes.filter(t => t.label !== label);
              const entry = label === 'CGST' ? cgstEntry : sgstEntry;
              updateSettings({ taxes: [...updated, { ...entry, rate }] });
            };

            return (
              <div className="card animate-fade-in space-y-6">
                <div>
                  <h3 className="section-title mb-1">GST Configuration</h3>
                  <p className="text-sm text-gray-500">Set CGST and SGST rates — applied to each item's taxable amount after discounts</p>
                </div>

                {/* Main CGST / SGST Editor */}
                <div className="bg-gradient-to-br from-slate-50 to-blue-50 border border-blue-100 rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-5">
                    <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center">
                      <Receipt size={16} className="text-blue-600" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-900">Item-Level GST Rates</h4>
                      <p className="text-[11px] text-slate-500">Combined total: <span className="font-black text-blue-700">{totalGst.toFixed(2)}% GST</span></p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-5">
                    {/* CGST */}
                    <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center text-[10px] font-black text-emerald-700">C</div>
                        <span className="text-xs font-black text-gray-700 uppercase tracking-widest">CGST</span>
                      </div>
                      <div className="relative">
                        <input
                          type="number"
                          min="0" max="50" step="0.5"
                          className="input-field pr-8 text-xl font-black text-slate-900"
                          value={cgstEntry.rate}
                          onChange={e => saveTaxRate('CGST', parseFloat(e.target.value) || 0)}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 font-black text-sm">%</span>
                      </div>
                      <p className="text-[10px] text-gray-400 mt-1.5">Central Goods & Services Tax</p>
                    </div>

                    {/* SGST */}
                    <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 rounded-lg bg-purple-50 flex items-center justify-center text-[10px] font-black text-purple-700">S</div>
                        <span className="text-xs font-black text-gray-700 uppercase tracking-widest">SGST</span>
                      </div>
                      <div className="relative">
                        <input
                          type="number"
                          min="0" max="50" step="0.5"
                          className="input-field pr-8 text-xl font-black text-slate-900"
                          value={sgstEntry.rate}
                          onChange={e => saveTaxRate('SGST', parseFloat(e.target.value) || 0)}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 font-black text-sm">%</span>
                      </div>
                      <p className="text-[10px] text-gray-400 mt-1.5">State Goods & Services Tax</p>
                    </div>
                  </div>

                  {/* Combined total bar */}
                  <div className="mt-4 bg-white rounded-xl border border-gray-100 px-4 py-3 flex items-center justify-between">
                    <span className="text-xs font-black text-gray-500 uppercase tracking-widest">Total GST</span>
                    <span className="text-lg font-black text-blue-700">{totalGst.toFixed(2)}%</span>
                  </div>
                </div>

                {/* Bill Preview */}
                <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5">
                  <h4 className="text-xs font-black text-amber-800 uppercase tracking-widest mb-3">📄 Bill Preview (on ₹1,000 taxable amount)</h4>
                  <div className="space-y-1.5 font-mono text-sm">
                    <div className="flex justify-between text-amber-700">
                      <span>Subtotal Before Tax</span>
                      <span>{formatCurrency(1000, settings.currency)}</span>
                    </div>
                    <div className="flex justify-between text-amber-700">
                      <span>CGST ({cgstEntry.rate}%)</span>
                      <span>+{formatCurrency(1000 * cgstEntry.rate / 100, settings.currency)}</span>
                    </div>
                    <div className="flex justify-between text-amber-700">
                      <span>SGST ({sgstEntry.rate}%)</span>
                      <span>+{formatCurrency(1000 * sgstEntry.rate / 100, settings.currency)}</span>
                    </div>
                    <div className="flex justify-between font-black text-amber-900 border-t border-amber-200 pt-2 mt-1">
                      <span>Grand Total</span>
                      <span>{formatCurrency(1000 * (1 + totalGst / 100), settings.currency)}</span>
                    </div>
                  </div>
                </div>

                {/* Other Tax Components */}
                {otherTaxes.length > 0 && (
                  <div>
                    <h4 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-3">Other Tax Components</h4>
                    <div className="space-y-2">
                      {otherTaxes.map(tax => (
                        <div key={tax.id} className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-xl">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-primary-50 text-primary-600 rounded-lg flex items-center justify-center font-bold text-xs">%</div>
                            <div>
                              <p className="text-sm font-bold text-gray-900">{tax.label}</p>
                              <p className="text-xs text-gray-500">{tax.rate}% Tax Rate</p>
                            </div>
                          </div>
                          <button
                            onClick={() => updateSettings({ taxes: settings.taxes.filter(t => t.id !== tax.id) })}
                            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Add extra tax component */}
                {showAddTax ? (
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 animate-slide-up">
                    <h4 className="text-sm font-bold text-slate-900 mb-4">New Tax Component</h4>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tax Label</label>
                        <input type="text" placeholder="e.g., Service Charge" className="input-field" value={newTax.label} onChange={e => setNewTax({ ...newTax, label: e.target.value })} />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tax Rate (%)</label>
                        <input type="number" placeholder="e.g., 2" className="input-field" value={newTax.rate || ''} onChange={e => setNewTax({ ...newTax, rate: parseFloat(e.target.value) || 0 })} />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setShowAddTax(false)} className="btn-secondary text-xs py-2">Cancel</button>
                      <button onClick={() => {
                        if (newTax.label && newTax.rate >= 0) {
                          updateSettings({ taxes: [...settings.taxes, { ...newTax, id: `tax-${Date.now()}` }] });
                          setNewTax({ label: '', rate: 0 });
                          setShowAddTax(false);
                        }
                      }} className="btn-primary text-xs py-2">Add Component</button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setShowAddTax(true)} className="btn-secondary text-xs">
                    <Plus size={14} /> Add Other Tax Component
                  </button>
                )}
              </div>
            );
          })()}


          {/* Receipt */}
          {activeTab === 'receipt' && (
            <div className="card animate-fade-in">
              <h3 className="section-title mb-1">Receipt Configuration</h3>
              <p className="text-sm text-gray-500 mb-6">Customize your receipt appearance</p>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-4">
                    <h4 className="text-sm font-semibold text-gray-900 border-b border-gray-100 pb-2">Business Branding</h4>
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-1">Restaurant Name</label>
                      <input className="input-field" value={settings.hotelName} onChange={e => updateSettings({ hotelName: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-1">Address</label>
                      <textarea className="input-field" rows={2} value={settings.hotelAddress} onChange={e => updateSettings({ hotelAddress: e.target.value })} placeholder="123 Hotel Street, City..." />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-1">Phone Number</label>
                        <input className="input-field" value={settings.hotelPhone} onChange={e => updateSettings({ hotelPhone: e.target.value })} placeholder="+91 98765 43210" />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-1">GST Number</label>
                        <input className="input-field uppercase" value={settings.gstNumber} onChange={e => updateSettings({ gstNumber: e.target.value })} placeholder="33AAAAA0000A1Z5" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-gray-50">
                    <h4 className="text-sm font-semibold text-gray-900 border-b border-gray-100 pb-2">Receipt Content</h4>
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-1">Header Message (Appears below logo)</label>
                      <textarea className="input-field" rows={3} value={settings.receiptHeader} onChange={e => updateSettings({ receiptHeader: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-1">Footer Message</label>
                      <textarea className="input-field" rows={3} value={settings.receiptFooter} onChange={e => updateSettings({ receiptFooter: e.target.value })} />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">Currency Symbol</label>
                    <input className="input-field w-20" value={settings.currency}
                      onChange={e => updateSettings({ currency: e.target.value })} />
                  </div>
                  
                  <div className="pt-2">
                    <label className="text-sm font-medium text-gray-700 block mb-2">Hotel Logo</label>
                    {settings.hotelLogo ? (
                      <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <img src={settings.hotelLogo} alt="Hotel Logo" className="h-16 w-16 object-contain rounded-lg bg-white border border-gray-200" />
                        <div className="flex-1">
                          <p className="text-xs font-bold text-gray-900">Custom Logo Active</p>
                          <p className="text-[10px] text-gray-500 mt-0.5">Appears centered on bills</p>
                        </div>
                        <button 
                          onClick={() => updateSettings({ hotelLogo: '' })}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl p-8 hover:bg-gray-50 hover:border-primary-300 transition-all cursor-pointer group">
                        <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-primary-50 group-hover:text-primary-500 transition-colors mb-3">
                          <Upload size={24} />
                        </div>
                        <p className="text-sm font-bold text-gray-900">Upload Logo</p>
                        <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-widest font-black">PNG, JPG up to 1MB</p>
                        <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                      </label>
                    )}
                  </div>
                </div>

                {/* Receipt Preview */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 font-mono text-xs max-w-[280px] mx-auto">
                    {/* Custom logo only when uploaded */}
                    {settings.hotelLogo && (
                      <div className="flex justify-center mb-3">
                        <img src={settings.hotelLogo} alt="Preview Logo" className="h-12 w-auto object-contain" />
                      </div>
                    )}

                    <div className="text-center mb-4">
                      <h5 className="font-black text-sm uppercase tracking-wide text-gray-900">{settings.hotelName || 'RESTAURANT'}</h5>
                      {settings.hotelAddress && (
                        <p className="text-[8px] text-gray-500 leading-snug px-3 mt-1 max-w-[200px] mx-auto">{settings.hotelAddress}</p>
                      )}
                      {settings.hotelPhone && (
                        <p className="text-[8px] text-gray-500 font-semibold mt-0.5">Tel: {settings.hotelPhone}</p>
                      )}
                      {settings.gstNumber && (
                        <p className="text-[8px] text-gray-600 font-black uppercase mt-0.5">GSTIN: {settings.gstNumber}</p>
                      )}
                      <div className="w-full border-b-2 border-dashed border-gray-200 my-2"></div>
                      {settings.receiptHeader && (
                        <p className="text-[8px] text-gray-400 whitespace-pre-line leading-relaxed">{settings.receiptHeader}</p>
                      )}
                    </div>

                    <div className="border-t border-dashed border-gray-300 my-3"></div>
                    <div className="space-y-1">
                      <div className="flex justify-between"><span>2x Pancakes</span><span>{formatCurrency(17.98, settings.currency)}</span></div>
                      <div className="flex justify-between"><span>1x Espresso</span><span>{formatCurrency(3.49, settings.currency)}</span></div>
                    </div>
                    <div className="border-t border-dashed border-gray-300 my-3"></div>
                    <div className="space-y-1">
                      <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(1000, settings.currency)}</span></div>
                      {settings.taxes.map(tax => (
                        <div key={tax.id} className="flex justify-between text-[10px]">
                          <span>{tax.label} ({tax.rate}%)</span>
                          <span>{formatCurrency(1000 * tax.rate / 100, settings.currency)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between font-bold text-sm pt-1 mt-1 border-t border-dashed border-gray-200">
                        <span>Total</span>
                        <span>{formatCurrency(1000 * (1 + settings.taxes.reduce((acc, t) => acc + t.rate, 0) / 100), settings.currency)}</span>
                      </div>
                    </div>
                    <div className="border-t border-dashed border-gray-300 my-3"></div>
                    <div className="text-center whitespace-pre-line text-gray-500 leading-relaxed font-sans">{settings.receiptFooter}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Discounts */}
          {activeTab === 'discounts' && (
            <div className="card animate-fade-in">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="section-title mb-1">Today's Offer</h3>
                  <p className="text-sm text-gray-500">Configure an automatic discount for all orders today</p>
                </div>
                <button 
                  onClick={() => updateSettings({ todayOffer: { ...(settings.todayOffer || { label: '', type: 'percentage', value: 0, enabled: false }), enabled: !settings.todayOffer?.enabled } })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ring-2 ring-offset-2 ring-transparent ${settings.todayOffer?.enabled ? 'bg-primary-600' : 'bg-gray-200'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.todayOffer?.enabled ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              <div className={`space-y-6 transition-all duration-300 ${!settings.todayOffer?.enabled ? 'opacity-40 grayscale pointer-events-none' : ''}`}>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Offer Label</label>
                    <input 
                      type="text" 
                      placeholder="e.g., Summer Special" 
                      className="input-field" 
                      value={settings.todayOffer?.label || ''}
                      onChange={e => updateSettings({ todayOffer: { ...settings.todayOffer!, label: e.target.value } })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Discount Type</label>
                    <div className="flex bg-slate-100 p-1 rounded-xl">
                      <button 
                        onClick={() => updateSettings({ todayOffer: { ...settings.todayOffer!, type: 'percentage' } })}
                        className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${settings.todayOffer?.type === 'percentage' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
                      >
                        Percentage (%)
                      </button>
                      <button 
                        onClick={() => updateSettings({ todayOffer: { ...settings.todayOffer!, type: 'flat' } })}
                        className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${settings.todayOffer?.type === 'flat' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
                      >
                        Flat ({settings.currency})
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 max-w-xs">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Discount Value</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      className="input-field pr-12" 
                      placeholder="0"
                      value={settings.todayOffer?.value || ''}
                      onChange={e => updateSettings({ todayOffer: { ...settings.todayOffer!, value: parseFloat(e.target.value) || 0 } })}
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs pointer-events-none">
                      {settings.todayOffer?.type === 'percentage' ? '%' : settings.currency}
                    </div>
                  </div>
                </div>

                <div className="bg-primary-50 rounded-2xl p-6 border border-primary-100">
                  <h4 className="text-xs font-black text-primary-800 uppercase tracking-widest mb-4">Preview on ₹1,000 Bill</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm text-primary-700">
                      <span>Subtotal</span>
                      <span>{formatCurrency(1000, settings.currency)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-primary-700 font-bold">
                      <span>{settings.todayOffer?.label || 'Discount'}</span>
                      <span>-{formatCurrency(settings.todayOffer?.type === 'percentage' ? (1000 * settings.todayOffer.value / 100) : settings.todayOffer?.value || 0, settings.currency)}</span>
                    </div>
                    <div className="border-t border-primary-200 pt-2 flex justify-between font-black text-primary-900">
                      <span>Brand Total (Est.)</span>
                      <span>
                        {formatCurrency(
                          Math.max(0, 1000 - (settings.todayOffer?.type === 'percentage' ? (1000 * settings.todayOffer.value / 100) : settings.todayOffer?.value || 0)), 
                          settings.currency
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}