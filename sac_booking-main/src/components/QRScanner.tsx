
import React, { useRef, useState, useEffect } from 'react';
import { QrScanner } from '@yudiel/react-qr-scanner';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, CheckCircle2, AlertCircle, QrCode as QrCodeIcon, Camera, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface BookingDetails {
    id: string;
    ticketNumber: string;
    show: {
        movie: string;
        date: string;
        time: string;
    };
    seatNumber: string;
    student: {
        name: string;
        rollNumber: string;
        email: string;
        gender?: string;
    };
}

interface QRScannerProps {
    onBack: () => void;
}

const API_URL = 'http://localhost:5000/api';

export const QRScanner: React.FC<QRScannerProps> = ({ onBack }) => {
    const { token } = useAuth();
    const [scanResult, setScanResult] = useState<BookingDetails | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const [scannedIds, setScannedIds] = useState<Set<string>>(new Set());
    const scanTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (scanTimeoutRef.current) {
                clearTimeout(scanTimeoutRef.current);
            }
        };
    }, []);

    const handleScan = async (result: string) => {
        if (!result || isLoading || scanResult) return;

        let bookingId = result.trim();

        if (bookingId.includes('http')) {
            try {
                const url = new URL(bookingId);
                bookingId = url.searchParams.get('id') || url.pathname.split('/').pop() || bookingId;
            } catch (e) {
                const match = bookingId.match(/[a-f\d]{24}/i);
                if (match) bookingId = match[0];
            }
        }

        const objectIdRegex = /^[a-f\d]{24}$/i;
        if (!objectIdRegex.test(bookingId)) {
            setError('Invalid QR code format. Please scan a valid ticket QR code.');
            return;
        }

        if (scannedIds.has(bookingId)) {
            return;
        }

        if (scanTimeoutRef.current) {
            clearTimeout(scanTimeoutRef.current);
        }

        scanTimeoutRef.current = setTimeout(async () => {
            try {
                setIsLoading(true);
                setError(null);
                setScannedIds(prev => new Set(prev).add(bookingId));

                if (!token) {
                    throw new Error('Authentication required');
                }

                const response = await fetch(`${API_URL}/book/${bookingId}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    if (response.status === 404) {
                        throw new Error('Booking not found. This QR code may be invalid or expired.');
                    } else if (response.status === 403) {
                        throw new Error('You do not have permission to view this booking.');
                    } else {
                        throw new Error('Failed to verify booking. Please try again.');
                    }
                }

                const data = await response.json();
                if (data.booking) {
                    setScanResult(data.booking);
                } else {
                    throw new Error('Invalid response from server');
                }
            } catch (err: any) {
                console.error('Scan error:', err);
                setError(err.message || 'Failed to scan QR code. Please try again.');
                setScannedIds(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(bookingId);
                    return newSet;
                });
            } finally {
                setIsLoading(false);
            }
        }, 500);
    };

    const handleError = (err: any) => {
        console.error('Scanner error:', err);
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
            setError('Camera access denied. Please allow camera permissions and refresh the page.');
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
            setError('No camera found. Please connect a camera device.');
        } else {
            setError('Failed to access camera. Please check permissions and try again.');
        }
    };

    const resetScanner = () => {
        setScanResult(null);
        setError(null);
        setScannedIds(new Set());
        if (scanTimeoutRef.current) {
            clearTimeout(scanTimeoutRef.current);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8fafc]">
            <div className="max-w-2xl mx-auto min-h-screen flex flex-col">
                {/* Header - Light Theme */}
                <div className="p-6 bg-white border-b border-slate-200 shadow-sm z-10">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={onBack}
                                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100/80 transition-colors"
                                title="Go Back"
                            >
                                <ArrowLeft className="w-6 h-6" />
                            </button>
                            <div>
                                <h1 className="text-2xl font-bold text-slate-800">QR Code Scanner</h1>
                                <p className="text-slate-500 text-sm mt-0.5">Scan student ticket QR codes</p>
                            </div>
                        </div>
                        {scanResult && (
                            <button
                                onClick={resetScanner}
                                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Scanner Section */}
                <div className="flex-1 flex flex-col items-center justify-center p-6 bg-slate-50">
                    {!scanResult && (
                        <div className="w-full max-w-md">
                            {/* Scanner Container */}
                            <div className="relative aspect-square bg-black rounded-3xl overflow-hidden shadow-xl border-4 border-white mb-6">
                                <QrScanner
                                    onDecode={handleScan}
                                    onError={handleError}
                                    constraints={{
                                        facingMode: 'environment',
                                        aspectRatio: 1
                                    }}
                                    videoStyle={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover'
                                    }}
                                />

                                {/* Scanning Overlay */}
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <div className="relative w-64 h-64">
                                        {/* Corner brackets */}
                                        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-blue-500 rounded-tl-lg" />
                                        <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-blue-500 rounded-tr-lg" />
                                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-blue-500 rounded-bl-lg" />
                                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-blue-500 rounded-br-lg" />

                                        {/* Scanning line animation */}
                                        <motion.div
                                            className="absolute left-0 right-0 h-0.5 bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.6)]"
                                            animate={{
                                                top: ['10%', '90%'],
                                            }}
                                            transition={{
                                                repeat: Infinity,
                                                duration: 2,
                                                ease: "linear",
                                                repeatType: "reverse"
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* Loading State */}
                                {isLoading && (
                                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                                        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                                        <p className="text-white font-medium">Verifying ticket...</p>
                                    </div>
                                )}
                            </div>

                            <div className="text-center space-y-4">
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-slate-200">
                                    <Camera className="w-4 h-4 text-slate-500" />
                                    <p className="text-slate-600 text-sm">Point your camera at the ticket</p>
                                </div>

                                {/* Error Message */}
                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-100 flex items-center justify-center gap-2"
                                    >
                                        <AlertCircle className="w-4 h-4" />
                                        {error}
                                    </motion.div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Scan Result */}
                    <AnimatePresence>
                        {scanResult && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="w-full max-w-md"
                            >
                                <div className="bg-white rounded-3xl p-0 shadow-xl overflow-hidden border border-slate-200">
                                    {/* Success Header */}
                                    <div className="bg-emerald-500 p-6 text-center text-white relative overflow-hidden">
                                        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ type: "spring", delay: 0.2 }}
                                            className="bg-white/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 backdrop-blur-sm"
                                        >
                                            <CheckCircle2 className="w-10 h-10 text-white" />
                                        </motion.div>
                                        <h3 className="text-2xl font-bold">Valid Ticket</h3>
                                        <p className="text-emerald-100 text-sm">Verified successfully</p>
                                    </div>

                                    <div className="p-6 space-y-6">
                                        {/* Booking Details */}
                                        <div>
                                            <div className="flex items-start justify-between mb-4">
                                                <div>
                                                    <h4 className="text-lg font-bold text-slate-800">{scanResult.show.movie}</h4>
                                                    <div className="text-slate-500 text-sm flex gap-2 mt-1">
                                                        <span>{new Date(scanResult.show.date).toLocaleDateString()}</span>
                                                        <span>•</span>
                                                        <span>{scanResult.show.time}</span>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <span className="block text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">Seat</span>
                                                    <span className="block text-2xl font-bold text-slate-800">{scanResult.seatNumber}</span>
                                                </div>
                                            </div>

                                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="text-xs text-slate-500 uppercase font-semibold">Ticket #</span>
                                                    <span className="text-sm font-mono font-medium text-slate-700">{scanResult.ticketNumber}</span>
                                                </div>
                                                <div className="w-full h-px bg-slate-200 my-3"></div>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                                                        {scanResult.student.name.charAt(0)}
                                                    </div>
                                                    <div className="overflow-hidden">
                                                        <p className="font-semibold text-slate-800 truncate">{scanResult.student.name}</p>
                                                        <p className="text-sm text-slate-500 truncate">{scanResult.student.rollNumber}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="space-y-3 pt-2">
                                            <motion.button
                                                onClick={resetScanner}
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                className="w-full bg-slate-900 text-white py-3.5 px-6 rounded-xl font-semibold shadow-sm hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                                            >
                                                <QrCodeIcon className="w-5 h-5" />
                                                Scan Next Ticket
                                            </motion.button>
                                            <motion.button
                                                onClick={onBack}
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                className="w-full bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 py-3.5 px-6 rounded-xl font-medium transition-colors"
                                            >
                                                Back to Dashboard
                                            </motion.button>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};
