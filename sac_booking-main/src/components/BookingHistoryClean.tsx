import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Ticket, Calendar, Clock, MapPin, Film, Download, QrCode, Eye } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { TicketModal } from './TicketModal';
import { generateTicketImage, TicketData } from '../utils/ticketGenerator';

interface BookingHistoryCleanProps {
  onBack: () => void;
}

export const BookingHistoryClean: React.FC<BookingHistoryCleanProps> = ({ onBack }) => {
  const { user, bookings, shows } = useAuth();
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!user) return null;

  // Filter bookings for current user
  const userBookings = bookings.filter(b => b.userId === user.id);

  // Function to open ticket modal
  const handleOpenTicket = (booking: any) => {
    setSelectedBooking(booking);
    setIsModalOpen(true);
  };

  // Function to download ticket with details
  const handleDownloadTicket = async (booking: any) => {
    if (!booking.qrCode) {
      alert('QR code not available. Please refresh the page.');
      return;
    }

    const show = shows.find(s => s.id === booking.showId);
    if (!show) {
      alert('Show details not found.');
      return;
    }

    try {
      const ticketData: TicketData = {
        appName: 'SAC Booking System',
        ticketNumber: booking.ticketNumber,
        movieName: show.movieName,
        showDate: show.showDate,
        showTime: show.showTime,
        seatNumber: booking.seatNumber,
        venue: 'SAC Hall',
        studentName: user.name || 'Student',
        studentId: user.rollNumber || user.email,
        studentEmail: user.email,
        qrCodeDataUrl: booking.qrCode
      };

      const imageUrl = await generateTicketImage(ticketData);
      
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = `Ticket-${booking.ticketNumber}-${booking.seatNumber}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up
      setTimeout(() => URL.revokeObjectURL(imageUrl), 100);
    } catch (error) {
      console.error('Error generating ticket:', error);
      alert('Failed to generate ticket. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5]">
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <motion.button
            onClick={onBack}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ x: -5 }}
            className="flex items-center gap-2 text-[#666666] hover:text-[#1a1a1a] smooth mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </motion.button>

          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl text-[#1a1a1a] mb-2"
          >
            My Bookings
          </motion.h1>
          <p className="text-[#666666]">View all your ticket bookings</p>
        </div>

        {/* Bookings List */}
        {userBookings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-[#e5e5e5] rounded-2xl p-12 text-center shadow-card"
          >
            <Ticket className="w-16 h-16 text-[#d9d9d9] mx-auto mb-4" />
            <p className="text-[#666666] mb-4">No bookings yet</p>
            <button
              onClick={onBack}
              className="px-6 py-3 bg-[#0066ff] text-white rounded-xl hover:bg-[#0052cc] smooth"
            >
              Browse Shows
            </button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {userBookings.map((booking, index) => {
              const show = shows.find(s => s.id === booking.showId);
              
              if (!show) return null;

              const showDate = new Date(show.showDate);
              const isPastShow = showDate < new Date();

              return (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white border border-[#e5e5e5] rounded-2xl overflow-hidden shadow-card hover-lift"
                >
                  <div className="flex flex-col md:flex-row">
                    {/* Poster */}
                    <div className="md:w-48 h-48 md:h-auto overflow-hidden flex-shrink-0">
                      <img
                        src={show.posterUrl}
                        alt={show.movieName}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-2xl text-[#1a1a1a] mb-1">{show.movieName}</h3>
                          <p className="text-[#666666] text-sm">{show.genre}</p>
                        </div>
                        <div className={`px-3 py-1 rounded-lg text-xs ${
                          isPastShow
                            ? 'bg-[#f5f5f5] text-[#999999]'
                            : 'bg-[#f0fff4] text-[#28a745] border border-[#28a745]'
                        }`}>
                          {isPastShow ? 'Completed' : 'Upcoming'}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#f0f9ff] rounded-lg flex items-center justify-center">
                            <Calendar className="w-5 h-5 text-[#0066ff]" />
                          </div>
                          <div>
                            <p className="text-[#999999] text-xs">Date</p>
                            <p className="text-[#1a1a1a]">
                              {showDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#f0f9ff] rounded-lg flex items-center justify-center">
                            <Clock className="w-5 h-5 text-[#0066ff]" />
                          </div>
                          <div>
                            <p className="text-[#999999] text-xs">Time</p>
                            <p className="text-[#1a1a1a]">{show.showTime}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#f0f9ff] rounded-lg flex items-center justify-center">
                            <Ticket className="w-5 h-5 text-[#0066ff]" />
                          </div>
                          <div>
                            <p className="text-[#999999] text-xs">Seat</p>
                            <p className="text-[#1a1a1a] text-xl">{booking.seatNumber}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#f0f9ff] rounded-lg flex items-center justify-center">
                            <MapPin className="w-5 h-5 text-[#0066ff]" />
                          </div>
                          <div>
                            <p className="text-[#999999] text-xs">Venue</p>
                            <p className="text-[#1a1a1a]">SAC Hall</p>
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-[#e5e5e5]">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex-1">
                            <p className="text-[#999999] text-xs mb-1">Ticket Number</p>
                            <p className="text-[#1a1a1a] tracking-wider font-semibold">{booking.ticketNumber}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            {/* QR Code Display */}
                            <div className="w-20 h-20 bg-white border-2 border-[#e5e5e5] rounded-lg p-1 flex-shrink-0">
                              {booking.qrCode ? (
                                <img
                                  src={booking.qrCode}
                                  alt="QR Code"
                                  className="w-full h-full object-contain"
                                  onError={(e) => {
                                    e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect width="100" height="100" fill="%23f5f5f5"/%3E%3Ctext x="50" y="50" text-anchor="middle" dy=".3em" fill="%23999" font-size="12"%3EQR Code%3C/text%3E%3C/svg%3E';
                                  }}
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-[#f5f5f5] rounded">
                                  <QrCode className="w-8 h-8 text-[#999999]" />
                                </div>
                              )}
                            </div>
                            {/* Action Buttons */}
                            <div className="flex gap-2">
                              <motion.button
                                onClick={() => handleOpenTicket(booking)}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-[#0066ff] text-[#0066ff] rounded-xl font-medium shadow-card transition-colors hover:bg-[#f0f9ff]"
                                title="View Ticket"
                              >
                                <Eye className="w-4 h-4" />
                                <span className="hidden sm:inline">Open</span>
                              </motion.button>
                              <motion.button
                                onClick={() => handleDownloadTicket(booking)}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="flex items-center gap-2 px-4 py-2 bg-[#0066ff] hover:bg-[#0052cc] text-white rounded-xl font-medium shadow-card transition-colors"
                                title="Download Ticket"
                              >
                                <Download className="w-4 h-4" />
                                <span className="hidden sm:inline">Download</span>
                              </motion.button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Ticket Modal */}
      {selectedBooking && (
        <TicketModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedBooking(null);
          }}
          booking={selectedBooking}
          show={shows.find(s => s.id === selectedBooking.showId)}
          user={user}
        />
      )}
    </div>
  );
};
