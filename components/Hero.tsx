 import React, { useState, useEffect } from 'react';

interface HeroProps {
  onPrimaryClick?: () => void;
  onSecondaryClick?: () => void;
  loading?: boolean;
}

const Hero: React.FC<HeroProps> = ({ onPrimaryClick, onSecondaryClick, loading = false }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const scrollToForm = () => {
    const formSection = document.getElementById('document-form-section');
    if (formSection) {
      formSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <section className="w-full min-h-[90vh] flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        {/* Gradient wave animation */}
        <div className="absolute top-0 left-0 w-full h-full opacity-20">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-blue-400/20 via-purple-400/20 to-indigo-400/20 animate-gradient-x"></div>
        </div>
        
        {/* Floating animated shapes */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-blob"></div>
        <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-1/4 left-1/2 w-60 h-60 bg-gradient-to-r from-indigo-400 to-blue-400 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-blob animation-delay-4000"></div>
        
        {/* Floating particles */}
        {[...Array(20)].map((_, i) => (
          <div 
            key={i}
            className={`absolute rounded-full bg-gradient-to-r from-blue-300 to-indigo-300 opacity-10`}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${Math.random() * 20 + 5}px`,
              height: `${Math.random() * 20 + 5}px`,
              animation: `float ${15 + Math.random() * 10}s infinite ease-in-out`,
              animationDelay: `${Math.random() * 5}s`
            }}
          ></div>
        ))}
      </div>
      
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
          {/* Left: Messaging */}
          <div className={`flex-1 max-w-2xl space-y-8 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'}`}>
            <div className="inline-flex items-center gap-3 px-5 py-2.5 bg-white/80 backdrop-blur-sm text-indigo-700 rounded-full text-sm font-semibold uppercase tracking-wide border border-indigo-100 shadow-sm animate-fade-in-down">
              <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-ping"></div>
              AI-Powered Legal Intelligence
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-slate-900 leading-tight animate-fade-in-up">
              Draft <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-700 animate-text-shine">enforceable agreements</span> in minutes
            </h1>
            
            <p className="text-lg text-slate-600 max-w-xl leading-relaxed animate-fade-in-up animation-delay-200">
              Generate, analyze, and refine contracts with AI-powered insights, risk assessment, and
              legally-grounded templates trusted by enterprises and legal professionals.
            </p>

            <div className="flex flex-wrap gap-5 pt-2 animate-fade-in-up animation-delay-400">
              <button
                onClick={scrollToForm}
                disabled={loading}
                className="group relative overflow-hidden px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/40 hover:from-blue-700 hover:to-indigo-800 focus:outline-none focus:ring-4 focus:ring-blue-500/30 disabled:opacity-70 disabled:cursor-not-allowed transform hover:-translate-y-1"
              >
                <span className="relative z-10 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                  </svg>
                  Create Document
                </span>
                <span className="absolute inset-0 bg-gradient-to-r from-blue-700 to-indigo-800 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
              </button>
              
              <button
                onClick={onSecondaryClick}
                className="px-8 py-4 bg-white text-slate-700 font-bold rounded-xl border border-slate-200 shadow-sm hover:bg-slate-50 hover:shadow-md transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-slate-300/30 flex items-center gap-2 transform hover:-translate-y-1"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Learn More
              </button>
            </div>

            <div className="pt-8 flex flex-wrap items-center gap-x-8 gap-y-4 text-base text-slate-600">
              <div className="inline-flex items-center gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span>Enterprise-grade security</span>
              </div>

              <div className="inline-flex items-center gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span>Legally compliant</span>
              </div>

              <div className="inline-flex items-center gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span>AI-assisted drafting</span>
              </div>
            </div>
          </div>

          {/* Right: Document Preview Card */}
          <div className={`w-full lg:w-96 flex-shrink-0 transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <div className="bg-gradient-to-br from-white to-slate-50 border border-slate-200 rounded-2xl p-7 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 hover:scale-105">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Document Preview
                </span>
                <span className="text-xs px-3 py-1.5 bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 rounded-full font-medium border border-blue-200 animate-pulse">
                  NDA Template
                </span>
              </div>
              
              <div className="space-y-5">
                <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm animate-slide-in-left">
                  <div className="h-4 bg-gradient-to-r from-slate-200 to-slate-100 rounded w-2/3 mb-4"></div>
                  <div className="h-3 bg-gradient-to-r from-slate-100 to-slate-50 rounded w-full mb-2"></div>
                  <div className="h-3 bg-gradient-to-r from-slate-100 to-slate-50 rounded w-5/6 mb-2"></div>
                  <div className="h-3 bg-gradient-to-r from-slate-100 to-slate-50 rounded w-3/4"></div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-1 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100 animate-slide-in-left animation-delay-200">
                    <div className="text-xs font-medium text-blue-700 mb-1 flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      Risk Level
                    </div>
                    <div className="text-lg font-bold text-slate-800">Low</div>
                  </div>
                  <div className="col-span-1 p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-100 animate-slide-in-right animation-delay-200">
                    <div className="text-xs font-medium text-green-700 mb-1 flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Status
                    </div>
                    <div className="text-lg font-bold text-slate-800">Ready</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
