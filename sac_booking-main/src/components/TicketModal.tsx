import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, QrCode } from 'lucide-react';
import { generateTicketImage, TicketData } from '../utils/ticketGenerator';

interface TicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: any;
  show: any;
  user: any;
}

export const TicketModal: React.FC<TicketModalProps> = ({ isOpen, onClose, booking, show, user }) => {
  const [ticketImageUrl, setTicketImageUrl] = React.useState<string | null>(null);
  const [isGenerating, setIsGenerating] = React.useState(false);

  React.useEffect(() => {
    if (isOpen && booking && booking.qrCode) {
      generateTicket();
    }
  }, [isOpen, booking]);

  const generateTicket = async () => {
    if (!booking || !show || !user || !booking.qrCode) return;
    
    setIsGenerating(true);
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
      setTicketImageUrl(imageUrl);
    } catch (error) {
      console.error('Error generating ticket:', error);
      alert('Failed to generate ticket. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!ticketImageUrl) return;
    
    const link = document.createElement('a');
    link.href = ticketImageUrl;
    link.download = `Ticket-${booking.ticketNumber}-${booking.seatNumber}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-auto"
        >
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-[#e5e5e5] p-4 flex items-center justify-between z-10">
            <h2 className="text-xl font-bold text-[#1a1a1a]">Your Ticket</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-[#f5f5f5] transition-colors"
            >
              <X className="w-5 h-5 text-[#666666]" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#0066ff] mb-4" />
                <p className="text-[#666666]">Generating ticket...</p>
              </div>
            ) : ticketImageUrl ? (
              <div className="space-y-4">
                {/* Ticket Preview */}
                <div className="border-2 border-[#e5e5e5] rounded-xl overflow-hidden">
                  <img
                    src={ticketImageUrl}
                    alt="Ticket"
                    className="w-full h-auto"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <motion.button
                    onClick={handleDownload}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-[#0066ff] hover:bg-[#0052cc] text-white rounded-xl font-semibold shadow-card transition-colors"
                  >
                    <Download className="w-5 h-5" />
                    Download Ticket
                  </motion.button>
                  <motion.button
                    onClick={onClose}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-6 py-3 bg-white border-2 border-[#e5e5e5] hover:border-[#0066ff] text-[#1a1a1a] rounded-xl font-semibold transition-colors"
                  >
                    Close
                  </motion.button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20">
                <QrCode className="w-16 h-16 text-[#d9d9d9] mb-4" />
                <p className="text-[#666666]">Unable to generate ticket</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

