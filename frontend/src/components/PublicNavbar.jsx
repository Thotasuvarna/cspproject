import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ShieldCheck } from 'lucide-react';
import ApsrtcLogo from './ApsrtcLogo';

const PublicNavbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionLink = (hash) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive
        ? 'text-[#B5121B] bg-red-50 font-semibold'
        : 'text-[#14213D] hover:text-[#B5121B] hover:bg-slate-100'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="bg-[#14213D] text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>
            Andhra Pradesh State Road Transport Corporation (APSRTC) — Polepalli Rural Services Portal
          </span>
          <span className="text-amber-300 font-medium">
            Demonstration System • Sample Schedules & Records
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="shrink-0">
            <ApsrtcLogo />
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/passenger?tab=search" className={() =>
              `px-3 py-2 rounded-lg text-sm font-medium transition ${
                location.pathname === '/passenger' &&
                new URLSearchParams(location.search).get('tab') !== 'timings' &&
                new URLSearchParams(location.search).get('tab') !== 'complaints'
                  ? 'text-[#B5121B] bg-red-50 font-semibold'
                  : 'text-[#14213D] hover:text-[#B5121B] hover:bg-slate-100'
              }`
            }>
              Bus Routes
            </NavLink>
            <NavLink to="/passenger?tab=timings" className={() =>
              `px-3 py-2 rounded-lg text-sm font-medium transition ${
                location.pathname === '/passenger' &&
                new URLSearchParams(location.search).get('tab') === 'timings'
                  ? 'text-[#B5121B] bg-red-50 font-semibold'
                  : 'text-[#14213D] hover:text-[#B5121B] hover:bg-slate-100'
              }`
            }>
              Bus Timings
            </NavLink>
            <NavLink to="/passenger?tab=complaints" className={() =>
              `px-3 py-2 rounded-lg text-sm font-medium transition ${
                location.pathname === '/passenger' &&
                new URLSearchParams(location.search).get('tab') === 'complaints'
                  ? 'text-[#B5121B] bg-red-50 font-semibold'
                  : 'text-[#14213D] hover:text-[#B5121B] hover:bg-slate-100'
              }`
            }>
              Complaints
            </NavLink>
            <button
              type="button"
              onClick={() => handleSectionLink('about-project')}
              className="px-3 py-2 rounded-lg text-sm font-medium text-[#14213D] hover:text-[#B5121B] hover:bg-slate-100 transition cursor-pointer"
            >
              About Project
            </button>
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-[#B5121B] text-white hover:bg-[#8E0D14] shadow-xs transition"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Login
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg text-[#14213D] hover:bg-slate-100 transition"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1.5">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-[#14213D] hover:bg-slate-100"
          >
            Home
          </Link>
          <Link
            to="/passenger?tab=search"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-[#14213D] hover:bg-slate-100"
          >
            Bus Routes & Search
          </Link>
          <Link
            to="/passenger?tab=timings"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-[#14213D] hover:bg-slate-100"
          >
            Bus Timings
          </Link>
          <Link
            to="/passenger?tab=complaints"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-[#14213D] hover:bg-slate-100"
          >
            Complaints & Tracking
          </Link>
          <button
            type="button"
            onClick={() => handleSectionLink('about-project')}
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#14213D] hover:bg-slate-100"
          >
            About Project
          </button>
          <Link
            to="/admin/login"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-center gap-2 mt-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#B5121B] text-white"
          >
            <ShieldCheck className="w-4 h-4" />
            Admin Login
          </Link>
        </div>
      )}
    </header>
  );
};

export default PublicNavbar;
