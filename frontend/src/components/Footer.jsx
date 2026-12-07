import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, ShieldCheck } from 'lucide-react';
import ApsrtcLogo from './ApsrtcLogo';

const Footer = () => {
  return (
    <footer className="bg-[#14213D] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-4">
            <ApsrtcLogo light />
            <p className="text-sm text-slate-400 leading-relaxed">
              Smart Bus Maintenance and Transport Management System designed for APSRTC rural bus
              operations serving Polepalli Village and surrounding towns in Andhra Pradesh.
            </p>
            <div className="inline-block px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-400/20 text-amber-300 text-xs">
              Note: Fleet, timings, and records shown in this portal are demonstration data.
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Passenger Portal
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/passenger?tab=search" className="hover:text-white transition">
                  Search Rural Buses
                </Link>
              </li>
              <li>
                <Link to="/passenger?tab=timings" className="hover:text-white transition">
                  Daily Bus Timings
                </Link>
              </li>
              <li>
                <Link to="/passenger?tab=polepalli" className="hover:text-white transition">
                  Polepalli Village Services
                </Link>
              </li>
              <li>
                <Link to="/passenger?tab=complaints" className="hover:text-white transition">
                  Submit & Track Complaint
                </Link>
              </li>
              <li>
                <Link to="/passenger?tab=feedback" className="hover:text-white transition">
                  Share Passenger Feedback
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Depot & Staff
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/admin/login" className="hover:text-white transition inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#B5121B]" />
                  Depot Admin Login
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition">
                  Maintenance & Fleet Console
                </Link>
              </li>
              <li>
                <a href="#future-tech" className="hover:text-white transition">
                  Future Technology Roadmap
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-white transition">
                  System Workflow
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Polepalli Contact Desk
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#B5121B] shrink-0 mt-0.5" />
                <span>APSRTC Polepalli Sub-Depot & Village Bus Shelter, Andhra Pradesh, India</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#B5121B] shrink-0" />
                <span>Helpdesk: +91 863-220-0100 (Demo)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#B5121B] shrink-0" />
                <span>support@apsrtc-polepalli.demo</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#B5121B] shrink-0" />
                <span>Depot Desk: 05:30 AM – 09:30 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} Smart Bus Maintenance & Transport Management System —
            APSRTC Polepalli Initiative (Demonstration Project).
          </p>
          <p>Built with React, Vite, Tailwind CSS, Node.js, Express & MongoDB</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
