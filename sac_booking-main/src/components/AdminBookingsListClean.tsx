
import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Search, Calendar, Clock, FileSpreadsheet, Filter, CheckCircle, Download } from 'lucide-react';
import { useAuth, Show, Booking } from '../contexts/AuthContext';

interface AdminBookingsListCleanProps {
  onBack: () => void;
}

export const AdminBookingsListClean: React.FC<AdminBookingsListCleanProps> = ({ onBack }) => {
  const { shows, token } = useAuth(); // Destructure token from useAuth
  const [adminBookings, setAdminBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'male' | 'female'>('male');
  const [selectedShowId, setSelectedShowId] = useState<string>('all');

  // Fetch ALL bookings for admin
  useEffect(() => {
    const fetchAdminBookings = async () => {
      if (!token) { // Ensure token is available
        setIsLoading(false);
        return;
      }
      try {
        const response = await fetch('http://localhost:5000/api/admin/bookings', {
          headers: { Authorization: `Bearer ${token} ` }
        });

        if (response.ok) {
          const data = await response.json();
          // Transform if necessary or correctly map
          // The admin endpoint returns populated studentId and showId, but our Booking interface might expect strings/objects differently
          // We need to map it carefully to match the expected structure for exports and display
          // Based on backend routes/admin.js: .populate('studentId', ...).populate('showId', ...)

          const mappedBookings = data.bookings.map((b: any) => ({
            id: b._id,
            userId: b.studentId || { name: 'Unknown User' }, // Start storing the full object or handle it
            showId: b.showId?._id || b.showId, // Handle populated show
            seatNumber: b.seatNumber,
            bookingDate: b.timestamp,
            ticketNumber: `TKT - ${b._id.substring(0, 8)} `, // Corrected format
            qrCode: '', // QR not needed for this list view really, or generates on fly
            show: b.showId // Keep the populated show details accessible
          }));

          setAdminBookings(mappedBookings);
        } else {
          console.error('Failed to fetch admin bookings:', response.status, response.statusText);
        }
      } catch (error) {
        console.error('Failed to fetch admin bookings', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdminBookings();
  }, [token]); // Depend on token

  // Filter shows based on active tab (for the dropdown)
  const filteredShows = shows.filter(show => show.gender === activeTab);

  // Filter bookings based on active Tab AND selected Show AND search
  const filteredBookings = adminBookings.filter((booking) => {
    // 1. Show Gender Filter (Active Tab)
    // bookings.show is populated.
    const show = booking.show as any; // Populated object
    const showGender = show?.allowedGender || 'male'; // Fallback?

    if (showGender !== activeTab) return false;

    // 2. Selected Show Filter
    const showIdMatch = selectedShowId === 'all' || (show?._id === selectedShowId) || (booking.showId === selectedShowId);
    if (!showIdMatch) return false;

    // 3. Search Filter
    const showName = show?.movie || show?.movieName || '';
    const ticketNum = booking.ticketNumber || '';
    const seatNum = booking.seatNumber || '';
    const studentName = (booking.userId as any)?.name || '';

    const searchMatch = ticketNum.toLowerCase().includes(searchTerm.toLowerCase()) ||
      showName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      seatNum.toLowerCase().includes(searchTerm.toLowerCase()) ||
      studentName.toLowerCase().includes(searchTerm.toLowerCase());

    return searchMatch;
  });

  const handleDownloadReport = () => {
    // Determine context for report title
    const reportTitle = selectedShowId === 'all'
      ? `All_${activeTab} _Shows_Report`
      : `Show_${filteredShows.find(s => s.id === selectedShowId)?.movieName} _Report`;

    // Headers
    const headers = ['Ticket ID', 'Student Name', 'Roll No', 'Gender', 'Movie', 'Show Date', 'Time', 'Seat', 'Booking Date'];

    // Data
    const csvData = filteredBookings.map(booking => {
      const student = booking.userId as any;
      const show = booking.show as any;

      return [
        booking.ticketNumber,
        `"${student?.name || 'Unknown'}"`,
        student?.rollNumber || '-',
        student?.gender || '-',
        `"${show?.movie || show?.movieName || 'Unknown'}"`,
        new Date(show?.date || show?.showDate).toLocaleDateString(),
        show?.time || show?.showTime,
        booking.seatNumber,
        new Date(booking.bookingDate).toLocaleString()
      ].join(',');
    });

    const csvString = [headers.join(','), ...csvData].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${reportTitle}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <motion.button
            onClick={onBack}
            whileHover={{ x: -5 }}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </motion.button>
          <h1 className="text-2xl font-bold text-slate-900">Bookings List</h1>
        </div>

        {/* Tab Switcher */}
        <div className="flex justify-center mb-8">
          <div className="bg-white p-1 rounded-xl shadow-sm border border-slate-200 inline-flex">


            <button
              onClick={() => { setActiveTab('male'); setSelectedShowId('all'); }}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'male'
                ? 'shadow-sm'
                : 'hover:text-slate-900'
                }`}
              style={{
                backgroundColor: activeTab === 'male' ? '#2563eb' : 'transparent',
                color: activeTab === 'male' ? '#ffffff' : '#475569'
              }}
            >
              Male Shows
            </button>
            <button
              onClick={() => { setActiveTab('female'); setSelectedShowId('all'); }}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'female'
                ? 'shadow-sm'
                : 'hover:text-slate-900'
                }`}
              style={{
                backgroundColor: activeTab === 'female' ? '#2563eb' : 'transparent',
                color: activeTab === 'female' ? '#ffffff' : '#475569'
              }}
            >
              Female Shows
            </button>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Filter */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <Filter className="w-5 h-5 text-slate-400" />
            <select
              value={selectedShowId}
              onChange={(e) => setSelectedShowId(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 outline-none"
            >
              <option value="all">All Movies</option>
              {filteredShows.map(show => (
                <option key={show.id} value={show.id}>
                  {show.movieName} ({show.showTime})
                </option>
              ))}
            </select>
          </div>

          {/* Search */}
          <div className="relative w-full md:w-96">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="w-4 h-4 text-slate-400" />
            </div>
            <input
              type="text"
              className="bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 p-2.5 outline-none"
              placeholder="Search ticket, name, movie..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Export Button */}

          <button
            onClick={handleDownloadReport}
            disabled={filteredBookings.length === 0}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${filteredBookings.length > 0
              ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
          >
            <Download className="w-4 h-4" />
            Download Excel
          </button>
        </div>

        {/* Table Content */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-500">
              <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-6 py-4 font-semibold">Ticket ID</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Student</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Movie</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Date & Time</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Seat</th>
                  <th scope="col" className="px-6 py-4 font-semibold text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center">
                      <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                      </div>
                    </td>
                  </tr>
                ) : filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                      No bookings found for the selected criteria.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((booking) => {
                    const show = booking.show as any;
                    const student = booking.userId as any;
                    return (
                      <tr key={booking.id} className="bg-white border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                          {booking.ticketNumber}
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-slate-900">{student?.name || 'Unknown'}</div>
                          <div className="text-xs text-slate-500">{student?.rollNumber}</div>
                        </td>
                        <td className="px-6 py-4 font-medium">
                          {show?.movie || show?.movieName}
                        </td>
                        <td className="px-6 py-4">
                          <div>{new Date(show?.date || show?.showDate).toLocaleDateString()}</div>
                          <div className="text-xs text-slate-500">{show?.time || show?.showTime}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-semibold border border-blue-100">
                            {booking.seatNumber}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium border border-emerald-100">
                            <CheckCircle className="w-3 h-3" />
                            Confirmed
                          </span>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
          {/* Footer / Count */}
          <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 text-xs text-slate-500 flex justify-between">
            <span>Total: {filteredBookings.length} records</span>
            <span>Generated: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </div>
    </div>

  );
};
