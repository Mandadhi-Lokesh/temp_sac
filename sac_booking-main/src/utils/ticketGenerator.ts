// Utility function to generate professional ticket image with QR code and details

export interface TicketData {
  appName: string;
  ticketNumber: string;
  movieName: string;
  showDate: string;
  showTime: string;
  seatNumber: string;
  venue: string;
  studentName: string;
  studentId: string;
  studentEmail: string;
  qrCodeDataUrl: string;
}

export const generateTicketImage = async (data: TicketData): Promise<string> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Canvas context not available'));
      return;
    }

    // Set canvas size (A4 width ratio, ticket format)
    canvas.width = 800;
    canvas.height = 1000;

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(1, '#f5f5f5');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header section with app name
    ctx.fillStyle = '#0066ff';
    ctx.fillRect(0, 0, canvas.width, 120);
    
    // App name
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(data.appName, canvas.width / 2, 45);
    
    ctx.font = '16px Arial';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('Digital Movie Ticket', canvas.width / 2, 75);
    ctx.fillText('SAC Auditorium Booking System', canvas.width / 2, 95);

    let yPos = 160;

    // Movie section
    ctx.fillStyle = '#1a1a1a';
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('MOVIE', 40, yPos);
    
    yPos += 35;
    ctx.fillStyle = '#0066ff';
    ctx.font = 'bold 24px Arial';
    ctx.fillText(data.movieName, 40, yPos);
    
    yPos += 50;

    // Details section
    ctx.fillStyle = '#666666';
    ctx.font = '14px Arial';
    ctx.fillText('SHOW DETAILS', 40, yPos);
    
    yPos += 30;
    ctx.fillStyle = '#1a1a1a';
    ctx.font = '16px Arial';
    
    // Date
    const dateLabel = 'Date:';
    ctx.fillText(dateLabel, 40, yPos);
    const dateLabelWidth = ctx.measureText(dateLabel).width;
    ctx.fillText(new Date(data.showDate).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }), 40 + dateLabelWidth + 15, yPos);
    
    yPos += 30;
    // Time
    const timeLabel = 'Time:';
    ctx.fillText(timeLabel, 40, yPos);
    const timeLabelWidth = ctx.measureText(timeLabel).width;
    ctx.fillText(data.showTime, 40 + timeLabelWidth + 15, yPos);
    
    yPos += 30;
    // Seat
    const seatLabel = 'Seat:';
    ctx.fillText(seatLabel, 40, yPos);
    const seatLabelWidth = ctx.measureText(seatLabel).width;
    ctx.fillStyle = '#0066ff';
    ctx.font = 'bold 20px Arial';
    ctx.fillText(data.seatNumber, 40 + seatLabelWidth + 15, yPos);
    
    yPos += 30;
    ctx.fillStyle = '#1a1a1a';
    ctx.font = '16px Arial';
    // Venue
    const venueLabel = 'Venue:';
    ctx.fillText(venueLabel, 40, yPos);
    const venueLabelWidth = ctx.measureText(venueLabel).width;
    ctx.fillText(data.venue, 40 + venueLabelWidth + 15, yPos);
    
    yPos += 50;

    // Student Information section
    ctx.fillStyle = '#666666';
    ctx.font = '14px Arial';
    ctx.fillText('STUDENT INFORMATION', 40, yPos);
    
    yPos += 30;
    ctx.fillStyle = '#1a1a1a';
    ctx.font = '16px Arial';
    
    // Name
    const nameLabel = 'Name:';
    ctx.fillText(nameLabel, 40, yPos);
    const nameLabelWidth = ctx.measureText(nameLabel).width;
    ctx.fillText(data.studentName, 40 + nameLabelWidth + 15, yPos);
    
    yPos += 30;
    // Roll Number/ID
    const rollNumberLabel = 'Roll Number:';
    ctx.fillText(rollNumberLabel, 40, yPos);
    const rollNumberLabelWidth = ctx.measureText(rollNumberLabel).width;
    ctx.fillText(data.studentId, 40 + rollNumberLabelWidth + 15, yPos);
    
    yPos += 30;
    // Email
    const emailLabel = 'Email:';
    ctx.fillText(emailLabel, 40, yPos);
    const emailLabelWidth = ctx.measureText(emailLabel).width;
    ctx.fillText(data.studentEmail, 40 + emailLabelWidth + 15, yPos);
    
    yPos += 50;

    // Ticket Number
    ctx.fillStyle = '#666666';
    ctx.font = '14px Arial';
    ctx.fillText('TICKET NUMBER', 40, yPos);
    
    yPos += 25;
    ctx.fillStyle = '#1a1a1a';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(data.ticketNumber, 40, yPos);
    
    yPos += 60;

    // QR Code section
    ctx.fillStyle = '#666666';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('SCAN AT ENTRY', canvas.width / 2, yPos);
    
    yPos += 30;

    // Load and draw QR code image
    const qrImage = new Image();
    qrImage.crossOrigin = 'anonymous';
    qrImage.onload = () => {
      const qrSize = 250;
      const qrX = (canvas.width - qrSize) / 2;
      const qrY = yPos;
      
      // White background for QR code
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20);
      
      // Border
      ctx.strokeStyle = '#e5e5e5';
      ctx.lineWidth = 2;
      ctx.strokeRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20);
      
      // Draw QR code
      ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize);
      
      // Footer
      yPos += qrSize + 50;
      ctx.fillStyle = '#999999';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Please arrive 15 minutes before showtime', canvas.width / 2, yPos);
      ctx.fillText('Keep this ticket ready for scanning at the entrance', canvas.width / 2, yPos + 20);
      
      // Convert to image
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          resolve(url);
        } else {
          reject(new Error('Failed to generate ticket image'));
        }
      }, 'image/png');
    };
    
    qrImage.onerror = () => {
      reject(new Error('Failed to load QR code image'));
    };
    
    qrImage.src = data.qrCodeDataUrl;
  });
};

