import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Clock,
  MapPin,
  MessageSquareWarning,
  MessageSquareHeart,
  Bus,
  CheckCircle2,
  Megaphone,
  Route as RouteIcon,
  Star,
  Copy,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import { LoadingSpinner, EmptyState } from '../../components/LoadingSpinner';

const TABS = [
  { id: 'search', label: 'Bus Search', icon: Search },
  { id: 'timings', label: 'Bus Timings', icon: Clock },
  { id: 'polepalli', label: 'Polepalli Services', icon: MapPin },
  { id: 'complaints', label: 'Complaints & Tracking', icon: MessageSquareWarning },
  { id: 'feedback', label: 'Passenger Feedback', icon: MessageSquareHeart },
];

const COMPLAINT_CATEGORIES = [
  'Bus Delay',
  'Bus Breakdown',
  'Poor Bus Condition',
  'Staff Behaviour',
  'Irregular Timings',
  'Other',
];

const PassengerPortalPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = TABS.some((t) => t.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'search';

  const setActiveTab = (tabId) => {
    setSearchParams({ tab: tabId });
  };

  // Search State
  const [searchQuery, setSearchQuery] = useState({ source: '', destination: '', busNumber: '' });
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  // Timings State
  const [timings, setTimings] = useState([]);
  const [timingsStatusFilter, setTimingsStatusFilter] = useState('All');
  const [timingsLoading, setTimingsLoading] = useState(false);

  // Polepalli State
  const [polepalliData, setPolepalliData] = useState(null);
  const [polepalliLoading, setPolepalliLoading] = useState(false);

  // Complaint Form & Tracker State
  const [complaintForm, setComplaintForm] = useState({
    passengerName: '',
    contactNumber: '',
    busNumber: '',
    category: 'Bus Delay',
    description: '',
  });
  const [submittingComplaint, setSubmittingComplaint] = useState(false);
  const [submittedComplaint, setSubmittedComplaint] = useState(null);
  const [complaintError, setComplaintError] = useState('');
  const [busOptions, setBusOptions] = useState([]);

  const [trackIdInput, setTrackIdInput] = useState('');
  const [trackedComplaint, setTrackedComplaint] = useState(null);
  const [trackingLoading, setTrackingLoading] = useState(false);

  // Feedback State
  const [feedbackForm, setFeedbackForm] = useState({
    passengerName: '',
    contactNumber: '',
    busNumber: '',
    routeName: 'Polepalli - Guntur',
    rating: 5,
    category: 'Service Quality',
    message: '',
  });
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const runBusSearch = useCallback(async (paramsObj = searchQuery) => {
    setSearchLoading(true);
    try {
      const { data } = await api.get('/public/buses/search', { params: paramsObj });
      setSearchResults(data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to search buses.');
    } finally {
      setSearchLoading(false);
    }
  }, [searchQuery]);

  const fetchTimings = useCallback(async () => {
    setTimingsLoading(true);
    try {
      const params = timingsStatusFilter !== 'All' ? { status: timingsStatusFilter } : {};
      const { data } = await api.get('/timetables', { params });
      setTimings(data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load bus timings.');
    } finally {
      setTimingsLoading(false);
    }
  }, [timingsStatusFilter]);

  const fetchPolepalli = useCallback(async () => {
    setPolepalliLoading(true);
    try {
      const { data } = await api.get('/public/polepalli-overview');
      setPolepalliData(data.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load Polepalli village services.');
    } finally {
      setPolepalliLoading(false);
    }
  }, []);

  useEffect(() => {
    api
      .get('/buses')
      .then((res) => setBusOptions(res.data?.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (activeTab === 'search') {
      runBusSearch({ source: '', destination: '', busNumber: '' });
    } else if (activeTab === 'timings') {
      fetchTimings();
    } else if (activeTab === 'polepalli') {
      fetchPolepalli();
    }
  }, [activeTab, fetchTimings, fetchPolepalli]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    runBusSearch(searchQuery);
  };

  const handleResetSearch = () => {
    const cleared = { source: '', destination: '', busNumber: '' };
    setSearchQuery(cleared);
    runBusSearch(cleared);
  };

  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    setComplaintError('');

    if (!complaintForm.busNumber.trim()) {
      const msg = 'Please enter a valid Bus Number.';
      setComplaintError(msg);
      toast.error(msg);
      return;
    }
    if (complaintForm.description.trim().length < 10) {
      const msg = 'Complaint description must be at least 10 characters.';
      setComplaintError(msg);
      toast.error(msg);
      return;
    }

    setSubmittingComplaint(true);
    try {
      const { data } = await api.post('/complaints', complaintForm);
      setSubmittedComplaint(data.data);
      setTrackIdInput(data.data.complaintId);
      setComplaintForm({
        passengerName: '',
        contactNumber: '',
        busNumber: '',
        category: 'Bus Delay',
        description: '',
      });
      toast.success(data.message);
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        'Unable to reach server. Please ensure the backend service is running.';
      setComplaintError(msg);
      toast.error(msg);
    } finally {
      setSubmittingComplaint(false);
    }
  };

  const handleTrackComplaint = async (e) => {
    e.preventDefault();
    if (!trackIdInput.trim()) {
      toast.warning('Please enter a Complaint ID (e.g. CMP-2026-1001).');
      return;
    }
    setTrackingLoading(true);
    setTrackedComplaint(null);
    try {
      const { data } = await api.get(`/complaints/track/${trackIdInput.trim()}`);
      setTrackedComplaint(data.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Complaint not found.');
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setSubmittingFeedback(true);
    try {
      const { data } = await api.post('/feedback', feedbackForm);
      toast.success(data.message);
      setFeedbackForm({
        passengerName: '',
        contactNumber: '',
        busNumber: '',
        routeName: 'Polepalli - Guntur',
        rating: 5,
        category: 'Service Quality',
        message: '',
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit feedback.');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D]">
            Passenger Information &amp; Support Portal
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Polepalli Village &amp; Nearby APSRTC Routes — No mobile app installation required.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium self-start">
          <AlertCircle className="w-4 h-4 shrink-0" />
          Demonstration Data • Live Admin Updates Enabled
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                isActive
                  ? 'bg-[#B5121B] text-white shadow-xs'
                  : 'text-[#14213D] hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB A: BUS SEARCH */}
      {activeTab === 'search' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSearchSubmit}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs"
          >
            <h2 className="text-lg font-bold text-[#14213D] mb-4">Search Available Buses</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Starting Point (Source)
                </label>
                <input
                  type="text"
                  placeholder="e.g., Polepalli"
                  value={searchQuery.source}
                  onChange={(e) => setSearchQuery({ ...searchQuery, source: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Destination
                </label>
                <input
                  type="text"
                  placeholder="e.g., Guntur, Vijayawada"
                  value={searchQuery.destination}
                  onChange={(e) =>
                    setSearchQuery({ ...searchQuery, destination: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Bus Number
                </label>
                <input
                  type="text"
                  placeholder="e.g., AP-07-Z-0412"
                  value={searchQuery.busNumber}
                  onChange={(e) =>
                    setSearchQuery({ ...searchQuery, busNumber: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                />
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#B5121B] hover:bg-[#8E0D14] text-white text-sm font-semibold transition cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  Search
                </button>
                <button
                  type="button"
                  onClick={handleResetSearch}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-sm font-semibold transition cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>
          </form>

          {searchLoading ? (
            <LoadingSpinner message="Searching scheduled buses..." />
          ) : searchResults.length === 0 ? (
            <EmptyState
              icon={Bus}
              title="No matching buses found"
              description="Try clearing filters or searching for Polepalli, Guntur, Vijayawada, Sattenapalli, or Tenali."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {searchResults.map((item) => (
                <div
                  key={item._id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-extrabold text-[#14213D]">
                          {item.busNumber}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
                          {item.bus?.busType || 'APSRTC'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Route {item.route?.routeId || '—'} • {item.route?.distance || '—'} km
                      </div>
                    </div>
                    <StatusBadge status={item.serviceStatus} />
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#F5F7FA] text-sm mb-3">
                    <div>
                      <div className="text-[11px] uppercase font-semibold text-slate-500">
                        Departure ({item.startingPoint})
                      </div>
                      <div className="font-bold text-[#14213D]">{item.departureTime}</div>
                    </div>
                    <div>
                      <div className="text-[11px] uppercase font-semibold text-slate-500">
                        Arrival ({item.destination})
                      </div>
                      <div className="font-bold text-[#14213D]">{item.arrivalTime}</div>
                    </div>
                  </div>

                  {item.route?.intermediateStops?.length > 0 && (
                    <div className="text-xs text-slate-600 mb-2">
                      <span className="font-semibold text-[#14213D]">Stops: </span>
                      {item.route.intermediateStops.join(' → ')}
                    </div>
                  )}

                  {item.remarks && (
                    <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 mt-2">
                      {item.remarks}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB B: BUS TIMINGS */}
      {activeTab === 'timings' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#14213D]">Daily Bus Timings Schedule</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Showing authorized schedule statuses entered by depot administrators.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {['All', 'On Time', 'Delayed', 'Cancelled'].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setTimingsStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    timingsStatusFilter === status
                      ? 'bg-[#14213D] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {timingsLoading ? (
            <LoadingSpinner message="Loading bus timings..." />
          ) : timings.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={Clock} title="No timetable entries found" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-5 py-3.5 font-bold">Bus Number</th>
                    <th className="px-5 py-3.5 font-bold">Starting Point</th>
                    <th className="px-5 py-3.5 font-bold">Destination</th>
                    <th className="px-5 py-3.5 font-bold">Departure Time</th>
                    <th className="px-5 py-3.5 font-bold">Arrival Time</th>
                    <th className="px-5 py-3.5 font-bold">Service Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {timings.map((row) => (
                    <tr key={row._id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3.5 font-bold text-[#14213D]">
                        {row.busNumber}
                        <div className="text-[11px] font-normal text-slate-500">
                          {row.bus?.busType || 'APSRTC'}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">{row.startingPoint}</td>
                      <td className="px-5 py-3.5">{row.destination}</td>
                      <td className="px-5 py-3.5 font-semibold text-[#14213D]">
                        {row.departureTime}
                      </td>
                      <td className="px-5 py-3.5">{row.arrivalTime}</td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={row.serviceStatus} />
                        {row.remarks && (
                          <div className="text-[11px] text-slate-500 mt-1 max-w-xs">
                            {row.remarks}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB C: POLEPALLI VILLAGE SERVICES */}
      {activeTab === 'polepalli' && (
        <div className="space-y-6">
          {polepalliLoading ? (
            <LoadingSpinner message="Loading Polepalli village bus services..." />
          ) : !polepalliData ? (
            <EmptyState icon={MapPin} title="Unable to load Polepalli overview" />
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Announcements */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                  <div className="flex items-center gap-2 text-base font-bold text-[#14213D] mb-4">
                    <Megaphone className="w-5 h-5 text-[#B5121B]" />
                    Transport Announcements (Polepalli Sub-Depot)
                  </div>
                  <div className="space-y-3">
                    {polepalliData.announcements.map((ann) => (
                      <div
                        key={ann.id}
                        className={`p-4 rounded-xl border text-sm ${
                          ann.type === 'danger'
                            ? 'bg-red-50 border-red-200 text-red-900'
                            : ann.type === 'warning'
                            ? 'bg-amber-50 border-amber-200 text-amber-900'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        }`}
                      >
                        <div className="font-bold">{ann.title}</div>
                        <div className="text-xs mt-1 opacity-90">{ann.detail}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Nearby Destinations & Bus Availability */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                  <h3 className="text-base font-bold text-[#14213D]">
                    Bus Availability &amp; Destinations
                  </h3>
                  <div className="p-4 rounded-xl bg-[#F5F7FA] border border-slate-200">
                    <div className="text-xs text-slate-500 uppercase font-semibold">
                      Currently Active Buses
                    </div>
                    <div className="text-2xl font-extrabold text-emerald-700 mt-1">
                      {polepalliData.summary.availableBuses} of {polepalliData.summary.totalBuses}{' '}
                      Ready
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-600 uppercase mb-2">
                      Connected Towns &amp; Stops
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {polepalliData.nearbyDestinations.map((dest) => (
                        <span
                          key={dest}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 text-[#14213D] text-xs font-semibold"
                        >
                          {dest}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Village Routes */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex items-center gap-2 text-base font-bold text-[#14213D] mb-4">
                  <RouteIcon className="w-5 h-5 text-[#B5121B]" />
                  Polepalli Village Bus Routes
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {polepalliData.polepalliRoutes.map((route) => (
                    <div
                      key={route._id}
                      className="p-4 rounded-xl border border-slate-200 bg-[#F5F7FA]/60"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-[#B5121B]">{route.routeId}</span>
                        <span className="text-xs font-semibold text-slate-500">
                          {route.distance} km
                        </span>
                      </div>
                      <div className="font-bold text-[#14213D] text-sm">
                        {route.startingLocation} → {route.destination}
                      </div>
                      <div className="text-xs text-slate-600 mt-1">
                        Stops: {(route.intermediateStops || []).join(', ')}
                      </div>
                      <div className="text-xs font-medium text-slate-700 mt-2">
                        {route.departureTime} – {route.arrivalTime}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB D: COMPLAINTS & TRACKING */}
      {activeTab === 'complaints' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Submit Complaint */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <h2 className="text-lg font-bold text-[#14213D] mb-1">Submit a Passenger Complaint</h2>
            <p className="text-xs text-slate-500 mb-5">
              Report delays, breakdowns, bus condition, or staff issues directly to Polepalli depot.
            </p>

            {submittedComplaint && (
              <div className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  Complaint Registered Successfully!
                </div>
                <div className="mt-2 flex items-center gap-2 text-sm text-emerald-900">
                  <span>Unique Complaint ID:</span>
                  <code className="px-2 py-0.5 rounded bg-white border border-emerald-300 font-bold">
                    {submittedComplaint.complaintId}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(submittedComplaint.complaintId);
                      toast.info('Complaint ID copied!');
                    }}
                    className="p-1 rounded hover:bg-emerald-100 cursor-pointer"
                    title="Copy ID"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {complaintError && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
                {complaintError}
              </div>
            )}

            <form onSubmit={handleComplaintSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Passenger Name (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Your name"
                    value={complaintForm.passengerName}
                    onChange={(e) =>
                      setComplaintForm({ ...complaintForm, passengerName: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Contact Number (Optional)
                  </label>
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={complaintForm.contactNumber}
                    onChange={(e) =>
                      setComplaintForm({ ...complaintForm, contactNumber: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Bus Number *
                  </label>
                  <input
                    type="text"
                    required
                    list="bus-number-list"
                    placeholder="e.g., AP-07-Z-0412"
                    value={complaintForm.busNumber}
                    onChange={(e) =>
                      setComplaintForm({ ...complaintForm, busNumber: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                  />
                  <datalist id="bus-number-list">
                    {busOptions.map((b) => (
                      <option key={b._id} value={b.busNumber} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Complaint Category *
                  </label>
                  <select
                    value={complaintForm.category}
                    onChange={(e) =>
                      setComplaintForm({ ...complaintForm, category: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                  >
                    {COMPLAINT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Complaint Description *
                </label>
                <textarea
                  rows={4}
                  required
                  minLength={10}
                  placeholder="Describe the issue (minimum 10 characters)..."
                  value={complaintForm.description}
                  onChange={(e) =>
                    setComplaintForm({ ...complaintForm, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                />
              </div>

              <button
                type="submit"
                disabled={submittingComplaint}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#B5121B] hover:bg-[#8E0D14] disabled:opacity-60 text-white text-sm font-semibold transition cursor-pointer"
              >
                {submittingComplaint ? 'Submitting...' : 'Submit Complaint'}
              </button>
            </form>
          </div>

          {/* Track Complaint */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5 self-start">
            <div>
              <h2 className="text-lg font-bold text-[#14213D] mb-1">Track Complaint Status</h2>
              <p className="text-xs text-slate-500">
                Enter your unique Complaint ID (e.g., <code className="font-bold">CMP-2026-1001</code>)
              </p>
            </div>

            <form onSubmit={handleTrackComplaint} className="flex gap-2">
              <input
                type="text"
                placeholder="CMP-2026-1001"
                value={trackIdInput}
                onChange={(e) => setTrackIdInput(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#14213D]"
              />
              <button
                type="submit"
                disabled={trackingLoading}
                className="px-4 py-2.5 rounded-xl bg-[#14213D] hover:bg-slate-800 text-white text-sm font-semibold transition cursor-pointer"
              >
                {trackingLoading ? 'Checking...' : 'Track'}
              </button>
            </form>

            {trackedComplaint && (
              <div className="p-4 rounded-xl bg-[#F5F7FA] border border-slate-200 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#14213D]">
                    {trackedComplaint.complaintId}
                  </span>
                  <StatusBadge status={trackedComplaint.status} />
                </div>
                <div className="text-xs text-slate-600">
                  <div>
                    <span className="font-semibold">Bus:</span> {trackedComplaint.busNumber}
                  </div>
                  <div>
                    <span className="font-semibold">Category:</span> {trackedComplaint.category}
                  </div>
                  <div className="mt-2 text-slate-700">{trackedComplaint.description}</div>
                </div>
                {trackedComplaint.resolutionRemarks && (
                  <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs">
                    <div className="font-bold text-[#14213D] mb-0.5">Depot Resolution Remarks:</div>
                    <div className="text-slate-600">{trackedComplaint.resolutionRemarks}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB E: PASSENGER FEEDBACK */}
      {activeTab === 'feedback' && (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <h2 className="text-lg font-bold text-[#14213D] mb-1">Share Service Feedback</h2>
          <p className="text-xs text-slate-500 mb-6">
            Help APSRTC Polepalli depot improve rural punctuality, cleanliness, and passenger comfort.
          </p>

          <form onSubmit={handleFeedbackSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Your Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Passenger name"
                  value={feedbackForm.passengerName}
                  onChange={(e) =>
                    setFeedbackForm({ ...feedbackForm, passengerName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Bus Number (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g., AP-07-Z-0412"
                  value={feedbackForm.busNumber}
                  onChange={(e) =>
                    setFeedbackForm({ ...feedbackForm, busNumber: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Route Name
                </label>
                <input
                  type="text"
                  value={feedbackForm.routeName}
                  onChange={(e) =>
                    setFeedbackForm({ ...feedbackForm, routeName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Feedback Category
                </label>
                <select
                  value={feedbackForm.category}
                  onChange={(e) =>
                    setFeedbackForm({ ...feedbackForm, category: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                >
                  {[
                    'Service Quality',
                    'Timeliness',
                    'Cleanliness',
                    'Staff Conduct',
                    'Suggestion',
                    'Appreciation',
                  ].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Rating (1 to 5 Stars)
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFeedbackForm({ ...feedbackForm, rating: star })}
                    className="p-1.5 rounded-lg hover:bg-amber-50 transition cursor-pointer"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= feedbackForm.rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-semibold text-slate-600 ml-2">
                  {feedbackForm.rating} / 5
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Suggestions / Comments *
              </label>
              <textarea
                rows={4}
                required
                minLength={5}
                placeholder="Write your feedback or suggestion..."
                value={feedbackForm.message}
                onChange={(e) =>
                  setFeedbackForm({ ...feedbackForm, message: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
              />
            </div>

            <button
              type="submit"
              disabled={submittingFeedback}
              className="px-6 py-2.5 rounded-xl bg-[#B5121B] hover:bg-[#8E0D14] disabled:opacity-60 text-white text-sm font-semibold transition cursor-pointer"
            >
              {submittingFeedback ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default PassengerPortalPage;
