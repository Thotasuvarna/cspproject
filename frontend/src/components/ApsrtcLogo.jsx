import React from 'react';

const ApsrtcLogo = ({ light = false, size = 'md' }) => {
  const iconSize = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11';
  const titleSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`${iconSize} rounded-xl bg-[#B5121B] flex items-center justify-center shadow-sm border border-white/20 shrink-0`}
      >
        <svg
          viewBox="0 0 40 40"
          className="w-7 h-7 text-white"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect x="6" y="7" width="28" height="22" rx="4" stroke="currentColor" strokeWidth="2.4" />
          <path d="M6 19H34" stroke="currentColor" strokeWidth="2" />
          <rect x="10" y="10.5" width="9" height="5.5" rx="1" fill="currentColor" fillOpacity="0.9" />
          <rect x="21" y="10.5" width="9" height="5.5" rx="1" fill="currentColor" fillOpacity="0.9" />
          <circle cx="12" cy="24" r="2" fill="currentColor" />
          <circle cx="28" cy="24" r="2" fill="currentColor" />
          <path d="M10 31V34M30 31V34" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>
      <div className="leading-tight">
        <div
          className={`${titleSize} font-extrabold tracking-tight ${
            light ? 'text-white' : 'text-[#14213D]'
          }`}
        >
          APSRTC <span className={light ? 'text-red-300' : 'text-[#B5121B]'}>SmartBus</span>
        </div>
        <div
          className={`text-[11px] font-medium tracking-wide uppercase ${
            light ? 'text-slate-300' : 'text-slate-500'
          }`}
        >
          Polepalli Rural Depot
        </div>
      </div>
    </div>
  );
};

export default ApsrtcLogo;
