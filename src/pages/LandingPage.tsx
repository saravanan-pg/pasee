import React from 'react';
import {
  Building2, UtensilsCrossed, Package,
  Warehouse, Users, LineChart, Wallet,
  ChevronRight, Laptop, LogIn, TrendingUp, CheckCircle2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import dashboardImg from '../assets/dashboard.png';

import { useAuth } from '../context/AuthContext';
import { ShieldCheck } from 'lucide-react';

const LandingPage: React.FC = () => {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">

      {/* 1. Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-emerald-600/30">
                P
              </div>
              <span className="font-extrabold text-2xl tracking-tight text-slate-900">Pasee POS</span>
            </div>

            <div className="hidden md:flex space-x-8">
              <a href="#about" className="text-slate-600 hover:text-emerald-600 font-semibold transition-colors">About</a>
              <a href="#how-it-works" className="text-slate-600 hover:text-emerald-600 font-semibold transition-colors">How it Works</a>
              <a href="#features" className="text-slate-600 hover:text-emerald-600 font-semibold transition-colors">Features</a>
              <a href="#benefits" className="text-slate-600 hover:text-emerald-600 font-semibold transition-colors">Benefits</a>
            </div>

            <div className="flex items-center gap-4">

              <Link to="/login" className="hidden sm:inline-flex text-slate-600 hover:text-emerald-600 font-bold transition-colors">
                Log In
              </Link>
              <Link
                to="/login"
                className="bg-slate-900 hover:bg-black text-white px-6 py-2.5 rounded-full font-bold transition-all shadow-md active:scale-95"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* 2. Hero Section */}
      <div className="relative overflow-hidden bg-white pt-24 pb-32">
        {/* Background Decorative Blur */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[500px] h-[500px] bg-emerald-100/50 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-[500px] h-[500px] bg-blue-50/50 rounded-full blur-3xl -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm font-bold tracking-wide uppercase mb-6 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            The Ultimate POS System
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tight leading-tight mb-8">
            Smart Hotel & Restaurant <br className="hidden md:block" />
            Management with <span className="text-emerald-600">Pasee POS</span>
          </h1>

          <p className="mt-4 max-w-2xl mx-auto text-xl text-slate-500 font-medium leading-relaxed mb-10">
            A comprehensive, all-in-one platform to seamlessly manage your sales, dining tables, inventory, employees, and customers while generating real-time insights.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-16">
            <Link
              to="/login"
              className="inline-flex justify-center items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-all shadow-xl shadow-emerald-600/20 active:scale-95"
            >
              Start Free Trial <ChevronRight size={20} />
            </Link>
            <Link
              to="/login"
              className="inline-flex justify-center items-center bg-white hover:bg-slate-50 text-slate-900 border-2 border-slate-200 px-8 py-4 rounded-2xl font-bold text-lg transition-all active:scale-95"
            >
              Log In to POS
            </Link>
          </div>

          {/* Hero Dashboard Preview */}
          <div className="relative mx-auto mt-10 max-w-5xl rounded-[2.5rem] bg-slate-900 p-4 shadow-2xl border-[8px] border-slate-900/10">
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 to-transparent rounded-[2rem] z-20 pointer-events-none" />
            <div className="bg-white rounded-3xl h-auto overflow-hidden flex flex-col items-center justify-center border border-slate-100 relative">
              <img src={dashboardImg} alt="Pasee POS Dashboard Preview" className="w-full h-auto object-cover" />
            </div>
          </div>

        </div>
      </div>

      {/* 3. About Section */}
      <div id="about" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-sm font-black tracking-widest uppercase text-emerald-600 mb-3">About Pasee POS</h2>
          <p className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-12 max-w-3xl mx-auto">
            Everything your hospitality business needs to thrive, all in one place.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                <Laptop size={28} />
              </div>
              <h3 className="text-xl font-bold mb-3">Unified Platform</h3>
              <p className="text-slate-500 font-medium">Manage hotel operations, dining tables, bookings, and inventory without switching between apps.</p>
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                <LineChart size={28} />
              </div>
              <h3 className="text-xl font-bold mb-3">Real-time Insights</h3>
              <p className="text-slate-500 font-medium">Monitor live sales, track billing summaries, and analyze reports to make data-driven decisions instantly.</p>
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                <Users size={28} />
              </div>
              <h3 className="text-xl font-bold mb-3">Staff & Guests</h3>
              <p className="text-slate-500 font-medium">Control employee shifts and permissions while managing your guest database and loyalty programs.</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. How It Works Section */}
      <div id="how-it-works" className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-sm font-black tracking-widest uppercase text-emerald-600 mb-3">Workflow</h2>
            <p className="text-3xl md:text-4xl font-extrabold text-slate-900">How Pasee POS Works</p>
          </div>

          <div className="flex flex-col md:flex-row justify-center items-stretch gap-6">
            {[
              { step: 1, title: 'Open Pasee POS', icon: <Laptop />, desc: 'Access your cloud-based POS from any device anywhere in the world.' },
              { step: 2, title: 'Secure Login', icon: <LogIn />, desc: 'Log in to your account with role-based secure access for you and your staff.' },
              { step: 3, title: 'Access Dashboard', icon: <Building2 />, desc: 'View your customized daily metrics and active operations instantly.' },
              { step: 4, title: 'Manage Everything', icon: <Package />, desc: 'Handle sales, tables, items, inventory, and staff through dedicated modules.' },
              { step: 5, title: 'Track Performance', icon: <TrendingUp />, desc: 'Generate reports to view growth, optimize stock, and check billing.' }
            ].map((item, idx) => (
              <div key={item.step} className="flex-1 relative group">
                <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 h-full text-center hover:bg-emerald-50 hover:border-emerald-100 transition-all cursor-default">
                  <div className="w-12 h-12 bg-white rounded-full mx-auto flex items-center justify-center text-slate-900 font-black shadow-sm mb-4 border border-slate-100 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    {item.step}
                  </div>
                  <div className="text-emerald-600 mb-4 flex justify-center">{item.icon}</div>
                  <h4 className="font-bold text-slate-900 mb-2">{item.title}</h4>
                  <p className="text-xs text-slate-500 font-medium">{item.desc}</p>
                </div>
                {idx < 4 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 text-slate-300 z-10 transform -translate-y-1/2">
                    <ChevronRight size={24} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Features Section */}
      <div id="features" className="py-24 bg-slate-900 text-white rounded-[3rem] mx-4 sm:mx-8 lg:mx-auto max-w-[1400px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-sm font-black tracking-widest uppercase text-emerald-400 mb-3">Modules</h2>
            <p className="text-3xl md:text-5xl font-extrabold text-white">Powerful Features Grid</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <TrendingUp size={24} />, title: "Sales Management", desc: "Process orders quickly and view a comprehensive day-end summary." },

              { icon: <UtensilsCrossed size={24} />, title: "Dining Management", desc: "Track table lifecycles from booking to food served and departure." },
              { icon: <Package size={24} />, title: "Items Management", desc: "Easily update your menu items, categories, pricing, and variants." },
              { icon: <Warehouse size={24} />, title: "Inventory Tracking", desc: "Automated stock tracking, alerts for low stock, and out-of-stock prevention." },
              { icon: <Users size={24} />, title: "Customer Management", desc: "Save customer profiles, order history, and assign loyalty points." },
              { icon: <Building2 size={24} />, title: "Employee Management", desc: "Manage staff roles, review performance, and award bonus points." },
              { icon: <LineChart size={24} />, title: "Reports & Analytics", desc: "Exportable spreadsheets for daily sales, revenue insights, and audits." },
              { icon: <Wallet size={24} />, title: "Billing & Taxes", desc: "Dynamic itemized taxes, subtotal breakdowns, and multiple payment methods." },
            ].map((feat, idx) => (
              <div key={idx} className="bg-white/5 border border-white/10 rounded-3xl p-6 hover:bg-white/10 transition-all">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-emerald-400 mb-5">
                  {feat.icon}
                </div>
                <h3 className="text-lg font-bold mb-2">{feat.title}</h3>
                <p className="text-sm text-slate-400 font-medium leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 6. Why Choose Us Section */}
      <div id="benefits" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-sm font-black tracking-widest uppercase text-emerald-600 mb-3">Benefits</h2>
              <h3 className="text-3xl md:text-5xl font-extrabold text-slate-900 mb-6 leading-tight">
                Why Choose Pasee POS?
              </h3>
              <p className="text-lg text-slate-500 font-medium mb-8">
                Designed specifically for modern hospitality, our platform ensures you stay on top of your operations with complete transparency and unparalleled control.
              </p>
              <ul className="space-y-4">
                {[
                  "Extremely easy to use interface",
                  "Professional, visually rich dashboard",
                  "All-in-one hotel & restaurant management",
                  "Real-time automated stock tracking",
                  "Better employee control & rewards system",
                  "Improved customer service & loyalty tracing"
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3">
                    <CheckCircle2 className="text-emerald-500 flex-shrink-0" size={24} />
                    <span className="font-bold text-slate-700">{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-10">
                <Link to="/login" className="inline-flex items-center bg-slate-900 text-white px-8 py-4 rounded-xl font-bold hover:bg-black transition-colors">
                  Check out the full feature set
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-emerald-100 rounded-[3rem] transform translate-x-4 translate-y-4 -z-10" />
              <img
                src="https://images.unsplash.com/photo-1556740749-887f6717d7e4?q=80&w=2670&auto=format&fit=crop"
                alt="POS System Checkout"
                className="rounded-[3rem] object-cover h-[500px] w-full shadow-2xl border-4 border-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer minimal */}
      <footer className="bg-slate-900 text-slate-400 py-8 text-center border-t border-slate-800">
        <p className="font-semibold text-sm">© {new Date().getFullYear()} Pasee POS System. All rights reserved.</p>
      </footer>

    </div>
  );
};

export default LandingPage;
