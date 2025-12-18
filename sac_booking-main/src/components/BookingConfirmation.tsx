import React from 'react';
import { motion } from 'motion/react';
import { X, Download } from 'lucide-react';

interface BookingConfirmationProps {
  isOpen: boolean;
  onClose: () => void;
  booking: {
    id: string;
    ticketNumber: string;
    qrCode: string;
    show: {
      movie: string;
      date: string;
      time: string;
    };
    seatNumber: string;
  };
}

export const BookingConfirmation: React.FC<BookingConfirmationProps> = ({ isOpen, onClose, booking }) => {
  if (!isOpen) return null;

  const handleDownloadQR = () => {
    const link = document.createElement('a');
    link.href = booking.qrCode;
    link.download = `booking-${booking.ticketNumber}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl w-full max-w-md overflow-hidden"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Booking Confirmed!</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="bg-gray-50 p-6 rounded-xl mb-6">
            <div className="flex justify-center mb-6">
              <img
                src={booking.qrCode}
                alt="Booking QR Code"
                className="w-48 h-48"
              />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-500">Movie:</span>
                <span className="font-medium">{booking.show.movie}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Date & Time:</span>
                <span className="font-medium">
                  {new Date(booking.show.date).toLocaleDateString()} at {booking.show.time}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Seat:</span>
                <span className="font-medium">{booking.seatNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Ticket #:</span>
                <span className="font-mono">{booking.ticketNumber}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={handleDownloadQR}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              Download QR Code
            </button>
            <button
              onClick={onClose}
              className="w-full border border-gray-300 hover:bg-gray-50 text-gray-700 py-3 px-4 rounded-lg font-medium"
            >
              Done
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
