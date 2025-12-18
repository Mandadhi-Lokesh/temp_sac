const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');

// GET /api/qr - Generate QR data URL
// Usage: /api/qr?data=<string>&size=200
router.get('/', async (req, res) => {
  try {
    const data = req.query.data;
    const size = parseInt(req.query.size || '200', 10);

    if (!data || typeof data !== 'string') {
      return res.status(400).json({ message: 'Missing required query param: data' });
    }

    // Limit payload length for safety
    if (data.length > 512) {
      return res.status(400).json({ message: 'Data too long for QR generation (max 512 chars)' });
    }

    const options = {
      width: Math.max(100, Math.min(512, size)),
      margin: 2,
      errorCorrectionLevel: 'M'
    };

    const dataUrl = await QRCode.toDataURL(data, options);
    res.json({ success: true, dataUrl });
  } catch (error) {
    console.error('QR generation error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate QR', error: error.message });
  }
});

module.exports = router;

