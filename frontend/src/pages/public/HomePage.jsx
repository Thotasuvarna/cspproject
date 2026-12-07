import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Clock,
  MessageSquareWarning,
  Bus,
  Wrench,
  MapPin,
  CheckCircle2,
  ShieldAlert,
  ArrowRight,
  PhoneCall,
  Navigation,
  Cpu,
  Gauge,
  MessageCircle,
  BrainCircuit,
  Boxes,
  Sparkles,
  Megaphone,
} from 'lucide-react';
import heroBusImage from '../../assets/apsrtc-hero-bus.svg';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

const FUTURE_FEATURES = [
  {
    title: 'GPS-Based Live Bus Tracking',
    description:
      'Real-time vehicle telemetry allowing Polepalli commuters to see exact bus arrival countdowns on rural roads.',
    icon: Navigation,
  },
  {
    title: 'IoT-Based Engine Health Monitoring',
    description:
      'On-board OBD-II sensors streaming engine coolant temperature, oil pressure, and battery health to the depot.',
    icon: Cpu,
  },
  {
    title: 'Smart Tyre Condition Monitoring',
    description:
      'Automated TPMS pressure and tread wear alerts to prevent highway blowouts and improve passenger safety.',
    icon: Gauge,
  },
  {
    title: 'SMS and WhatsApp Notifications',
    description:
      'Instant vernacular Telugu & English delay or cancellation alerts sent directly to registered rural commuters.',
    icon: MessageCircle,
  },
  {
    title: 'AI-Based Predictive Maintenance',
    description:
      'Machine learning models forecasting component wear from mileage, route terrain, and breakdown history.',
    icon: BrainCircuit,
  },
  {
    title: 'Smart Spare Parts Management',
    description:
      'Automated depot inventory tracking for brake liners, filters, and belts linked directly to maintenance work orders.',
    icon: Boxes,
  },
];

const HomePage = () => {
  const [polepalliData, setPolepalliData] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .get('/public/polepalli-overview')
      .then((res) => {
        if (active && res.data?.success) {
          setPolepalliData(res.data.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-[#14213D] text-white overflow-hidden">
        <img
          src={heroBusImage}
          alt="APSRTC Rural Bus Service near Polepalli Village"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#14213D]/95 via-[#14213D]/80 to-[#14213D]/40" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold tracking-wide text-amber-300">
              <MapPin className="w-3.5 h-3.5" />
              APSRTC • Polepalli Village, Andhra Pradesh
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Smart Bus Maintenance &amp; Transport Management
            </h1>

            <p className="text-base sm:text-xl text-slate-200 leading-relaxed">
              Making Rural Transportation Smarter, Safer and More Reliable.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/passenger?tab=search"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#B5121B] hover:bg-[#8E0D14] text-white font-semibold text-sm shadow-lg transition"
              >
                <Search className="w-4 h-4" />
                Search Bus
              </Link>
              <Link
                to="/passenger?tab=timings"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#14213D] hover:bg-slate-100 font-semibold text-sm shadow-lg transition"
              >
                <Clock className="w-4 h-4 text-[#B5121B]" />
                View Timings
              </Link>
              <Link
                to="/passenger?tab=complaints"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm backdrop-blur-xs transition"
              >
                <MessageSquareWarning className="w-4 h-4 text-amber-300" />
                Submit Complaint
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 1. About the Project */}
      <section id="about-project" className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-[#B5121B]">
                1. About the Project
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#14213D]">
                Solving Rural Bus Reliability &amp; Preventive Maintenance Challenges
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Rural commuters in Polepalli village rely daily on APSRTC Palle Velugu and Express
                services for education, agriculture markets, hospitals, and employment. Unscheduled
                breakdowns, overdue servicing, and lack of schedule clarity disproportionately disrupt
                rural mobility.
              </p>
              <p className="text-slate-600 leading-relaxed">
                This system unifies depot maintenance records, automated service-due alerts,
                breakdown tracking, route timetables, and passenger grievance resolution into one
                transparent platform—with zero app installation needed for villagers.
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-[#F5F7FA] border border-slate-200">
                <Wrench className="w-7 h-7 text-[#B5121B] mb-2" />
                <div className="text-lg font-bold text-[#14213D]">Preventive Care</div>
                <p className="text-xs text-slate-500 mt-1">
                  Automated alerts before servicing deadlines expire.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-[#F5F7FA] border border-slate-200">
                <Clock className="w-7 h-7 text-[#B5121B] mb-2" />
                <div className="text-lg font-bold text-[#14213D]">Verified Timings</div>
                <p className="text-xs text-slate-500 mt-1">
                  Timetable status updated directly by depot staff.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-[#F5F7FA] border border-slate-200">
                <ShieldAlert className="w-7 h-7 text-[#B5121B] mb-2" />
                <div className="text-lg font-bold text-[#14213D]">Breakdown Logs</div>
                <p className="text-xs text-slate-500 mt-1">
                  Rapid technician dispatch &amp; repair completion tracking.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-[#F5F7FA] border border-slate-200">
                <MessageSquareWarning className="w-7 h-7 text-[#B5121B] mb-2" />
                <div className="text-lg font-bold text-[#14213D]">Complaint IDs</div>
                <p className="text-xs text-slate-500 mt-1">
                  Instant tracking IDs for every citizen grievance.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Our Transport Services */}
      <section className="py-16 bg-[#F5F7FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#B5121B]">
              2. Our Transport Services
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#14213D] mt-2">
              Integrated Services for Rural Commuters &amp; Depot Staff
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-red-50 text-[#B5121B] flex items-center justify-center mb-4">
                <Bus className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#14213D] mb-2">Palle Velugu &amp; Express</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Daily rural connectivity linking Polepalli village with Guntur, Vijayawada,
                Sattenapalli, Narasaraopet, and Tenali on affordable public fares.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#14213D] flex items-center justify-center mb-4">
                <Wrench className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#14213D] mb-2">Smart Fleet Maintenance</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Structured inspection histories, brake &amp; engine repair logs, parts tracking, and
                automatic upcoming service alerts for depot engineers.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#14213D] mb-2">Transparent Passenger Desk</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Browser-based schedule search, verified delay/cancellation notices, and trackable
                grievance redressal without needing a mobile app.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Polepalli Village Bus Services */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#B5121B]">
                3. Polepalli Village Bus Services
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#14213D] mt-1">
                Live Village Snapshot (Demonstration Dataset)
              </h2>
            </div>
            <Link
              to="/passenger?tab=polepalli"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#B5121B] hover:underline"
            >
              Open Full Polepalli Village Portal
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="p-5 rounded-2xl bg-[#F5F7FA] border border-slate-200">
              <div className="text-xs font-semibold text-slate-500 uppercase">Active Fleet</div>
              <div className="text-2xl font-extrabold text-[#14213D] mt-1">
                {polepalliData?.summary?.availableBuses ?? '—'}
                <span className="text-xs font-medium text-slate-500 ml-1">
                  / {polepalliData?.summary?.totalBuses ?? '—'} buses
                </span>
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-[#F5F7FA] border border-slate-200">
              <div className="text-xs font-semibold text-slate-500 uppercase">Polepalli Routes</div>
              <div className="text-2xl font-extrabold text-[#14213D] mt-1">
                {polepalliData?.summary?.polepalliRoutesCount ?? '—'}
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-[#F5F7FA] border border-slate-200">
              <div className="text-xs font-semibold text-slate-500 uppercase">Daily Trips</div>
              <div className="text-2xl font-extrabold text-[#14213D] mt-1">
                {polepalliData?.summary?.dailyTripsCount ?? '—'}
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-[#F5F7FA] border border-slate-200">
              <div className="text-xs font-semibold text-slate-500 uppercase">Nearby Hubs</div>
              <div className="text-sm font-bold text-[#14213D] mt-2 truncate">
                Guntur, Vijayawada, Sattenapalli, Tenali
              </div>
            </div>
          </div>

          {polepalliData?.announcements?.length > 0 && (
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 mb-6">
              <div className="flex items-center gap-2 text-sm font-bold text-[#14213D] mb-3">
                <Megaphone className="w-4 h-4 text-[#B5121B]" />
                Depot Transport Announcements
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {polepalliData.announcements.slice(0, 4).map((ann) => (
                  <div
                    key={ann.id}
                    className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs"
                  >
                    <div className="font-bold text-[#14213D]">{ann.title}</div>
                    <div className="text-slate-600 mt-1">{ann.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {polepalliData?.polepalliTimetables?.length > 0 && (
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-[#14213D] text-white text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3">Bus Number</th>
                    <th className="px-4 py-3">From</th>
                    <th className="px-4 py-3">To</th>
                    <th className="px-4 py-3">Departure</th>
                    <th className="px-4 py-3">Arrival</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {polepalliData.polepalliTimetables.slice(0, 5).map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-bold text-[#14213D]">{item.busNumber}</td>
                      <td className="px-4 py-3">{item.startingPoint}</td>
                      <td className="px-4 py-3">{item.destination}</td>
                      <td className="px-4 py-3 font-medium">{item.departureTime}</td>
                      <td className="px-4 py-3">{item.arrivalTime}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={item.serviceStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* 4. How It Works */}
      <section id="how-it-works" className="py-16 bg-[#F5F7FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#B5121B]">
              4. How It Works
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#14213D] mt-2">
              End-to-End Rural Fleet &amp; Commuter Workflow
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Depot Registers Fleet & Routes',
                desc: 'Authorized staff record buses, drivers, routes, and daily Polepalli schedules.',
              },
              {
                step: '02',
                title: 'Preventive Maintenance Alerts',
                desc: 'System monitors service due dates and flags overdue inspections before breakdowns occur.',
              },
              {
                step: '03',
                title: 'Passengers Check Timings',
                desc: 'Villagers search routes and view real depot-verified On Time, Delayed, or Cancelled status.',
              },
              {
                step: '04',
                title: 'Grievance & Resolution Loop',
                desc: 'Commuters submit complaints with tracking IDs; depot staff resolve and update status.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs"
              >
                <div className="text-2xl font-black text-[#B5121B]/25 mb-2">{item.step}</div>
                <h3 className="text-base font-bold text-[#14213D] mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Passenger Support */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-[#14213D] to-[#1e325c] rounded-3xl p-8 sm:p-12 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                5. Passenger Support
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Need Assistance or Want to Report a Bus Issue?
              </h2>
              <p className="text-slate-200 text-sm sm:text-base">
                Submit a complaint in under 60 seconds, receive a unique tracking ID immediately, or
                share your travel feedback with the Polepalli depot team.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/passenger?tab=complaints"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#B5121B] hover:bg-[#8E0D14] text-white font-semibold text-sm transition"
              >
                <PhoneCall className="w-4 h-4" />
                Submit / Track Complaint
              </Link>
              <Link
                to="/passenger?tab=feedback"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#14213D] hover:bg-slate-100 font-semibold text-sm transition"
              >
                Share Feedback
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Future Technology */}
      <section id="future-tech" className="py-16 bg-[#F5F7FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#B5121B]">
                6. Future Technology Roadmap
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#14213D] mt-2">
                Upcoming Smart Transport Enhancements
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Planned next-phase upgrades marked as upcoming capabilities for APSRTC rural depots.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold border border-amber-200 self-start">
              <Sparkles className="w-3.5 h-3.5" />
              Upcoming / Planned Modules
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FUTURE_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-11 h-11 rounded-xl bg-[#14213D]/5 text-[#14213D] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        Upcoming Feature
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#14213D] mb-2">{feat.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{feat.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
