import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import QRCode from 'qrcode';

export interface User {
  id: string;
  name?: string;
  email: string;
  rollNumber?: string;
  gender: 'male' | 'female';
  role?: 'student' | 'admin';
  createdAt?: string;
}

export interface Show {
  id: string;
  movieName: string;
  showDate: string;
  showTime: string;
  gender: 'male' | 'female';
  totalSeats: number;
  availableSeats: number;
  posterUrl: string;
  genre: string;
  duration: string;
  rows: number;
  cols: number;
  showType: string;
  damagedSeats: string[];
}

export interface Seat {
  id: string;
  showId: string;
  seatNumber: string;
  row: string;
  status: 'available' | 'booked' | 'damaged';
  bookedBy?: string;
  damageReport?: {
    reportedBy: string;
    reportedAt: string;
    photo?: string;
    description: string;
    beforeUser?: string;
    afterUser?: string;
  };
}

export interface Booking {
  id: string;
  userId: string;
  showId: string;
  seatNumber: string;
  bookingDate: string;
  ticketNumber: string;
  qrCode: string;
  show?: {
    movie: string;
    date: string;
    time: string;
  };
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, rollNumber: string, email: string, password: string, gender: 'male' | 'female') => Promise<{ success: boolean; error?: string; suggestion?: string }>;
  logout: () => void;
  adminLogin: (username: string, password: string) => Promise<boolean>;
  shows: Show[];
  seats: Seat[];
  bookings: Booking[];
  createBooking: (showId: string, seatNumber: string) => Promise<{ success: boolean; booking?: Booking; error?: string }>;
  reportDamage: (seatId: string, photo: string, description: string, beforeUser?: string, afterUser?: string) => Promise<void>;
  getUserBookings: () => Promise<void>;
  getShowSeats: (showId: string) => Promise<void>;
  updateSeatStatus: (seatId: string, status: 'available' | 'booked' | 'damaged') => void;
  fetchShows: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_URL = 'http://localhost:5000/api';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [isAdmin, setIsAdmin] = useState(false);
  const [shows, setShows] = useState<Show[]>([]);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      setToken(storedToken);
      if (parsedUser.role === 'admin') {
        setIsAdmin(true);
      }
    }
  }, []);

  // Fetch shows and bookings when user logs in (both students and admins)
  useEffect(() => {
    if (user && !isAdmin) {
      fetchShows();
      getUserBookings(); // Refresh bookings after login
    } else if (user && isAdmin) {
      fetchShows();
    }
  }, [user, isAdmin]);

  const fetchShows = async () => {
    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json'
      };

      const activeToken = token || localStorage.getItem('token');
      if (activeToken) {
        headers['Authorization'] = `Bearer ${activeToken}`;
      }

      const response = await fetch(`${API_URL}/shows`, {
        headers
      });
      if (response.ok) {
        const data = await response.json();
        const formattedShows: Show[] = data.shows.map((show: any) => {
          const totalSeats = show.rows * show.cols;
          const bookedCount = show.bookedCount || 0;
          const availableSeats = totalSeats - bookedCount;

          return {
            id: show._id,
            movieName: show.movie,
            genre: show.genre || 'Action',
            duration: show.duration || '2h 30m',
            posterUrl: show.posterUrl || 'https://via.placeholder.com/300x450?text=Movie+Poster',
            showDate: show.date,
            showTime: show.time,
            gender: show.allowedGender,
            rows: show.rows,
            cols: show.cols,
            totalSeats,
            availableSeats,
            showType: '2D', // Assuming default or needs to be added to backend model
            damagedSeats: show.damagedSeats || [] // Assuming default or needs to be added to backend model
          };
        });

        setShows(formattedShows);
      }
    } catch (error) {
      console.error('Error fetching shows', error);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
        return true;
      }

      // Try to get error message from response
      const errorData = await response.json().catch(() => ({ message: 'Invalid email or password' }));
      alert(errorData.message || 'Login failed');
      return false;
    } catch (error) {
      console.error('Login error', error);
      alert('Cannot connect to server. Please make sure the backend is running.');
      return false;
    }
  };

  const signup = async (name: string, rollNumber: string, email: string, password: string, gender: 'male' | 'female'): Promise<{ success: boolean; error?: string; suggestion?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, rollNumber, email, password, gender })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
        return { success: true };
      }

      return {
        success: false,
        error: data.message || 'Registration failed',
        suggestion: data.suggestion
      };
    } catch (error) {
      console.error('Signup error', error);
      return {
        success: false,
        error: 'Cannot connect to server. Please make sure the backend is running.'
      };
    }
  };

  const adminLogin = async (username: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_URL}/auth/admin-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      if (response.ok) {
        const data = await response.json();
        // IMPORTANT: For admin, we DO NOT save to localStorage to ensure
        // logout on refresh. Only set React state.
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        setToken(data.token);
        setUser(data.user);
        setIsAdmin(true);
        // Fetch shows after admin login
        await fetchShows();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Admin login error', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setIsAdmin(false);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setShows([]);
    setSeats([]);
    setBookings([]);
  };

  const createBooking = async (showId: string, seatNumber: string): Promise<{ success: boolean; booking?: Booking; error?: string }> => {
    try {
      const activeToken = token || localStorage.getItem('token');
      if (!activeToken) return { success: false, error: 'Not authenticated' };

      const response = await fetch(`${API_URL}/book`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${activeToken}`
        },
        body: JSON.stringify({ showId, seatNumber })
      });

      const data = await response.json();

      if (response.ok) {
        // Refresh bookings and seats
        await getUserBookings();
        await getShowSeats(showId);
        return { success: true, booking: data.booking };
      } else {
        return { success: false, error: data.message };
      }
    } catch (error) {
      console.error('Booking error', error);
      return { success: false, error: 'Booking failed. Please try again.' };
    }
  };

  const getUserBookings = async () => {
    try {
      // Use active token
      const activeToken = token || localStorage.getItem('token');
      if (!activeToken) return;

      const response = await fetch(`${API_URL}/book/my-bookings`, {
        headers: {
          'Authorization': `Bearer ${activeToken}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const transformedBookings = await Promise.all(data.bookings.map(async (b: any) => {
          // Use client-side QR generation
          const generateQr = async (id: string) => {
            try {
              return await QRCode.toDataURL(id, { width: 200, margin: 2 });
            } catch (error) {
              console.error('Client-side QR generation failed:', error);
              return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(id)}`;
            }
          };
          const qrDataUrl = await generateQr(b._id);
          // Convert studentId to string to ensure proper comparison (handles both ObjectId and string)
          const studentId = b.studentId?._id ? String(b.studentId._id) : String(b.studentId || '');
          return {
            id: b._id,
            userId: studentId,
            showId: b.showId._id,
            seatNumber: b.seatNumber,
            bookingDate: b.timestamp,
            ticketNumber: `TKT-${b._id.substring(0, 8)}`,
            qrCode: qrDataUrl,
            show: {
              movie: b.showId.movie,
              date: b.showId.date,
              time: b.showId.time
            }
          };
        })
        );
        setBookings(transformedBookings);
      }
    } catch (error) {
      console.error('Get user bookings error', error);
    }
  };

  const getShowSeats = async (showId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/shows/${showId}/seats`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        const bookedSeats = data.bookedSeats;

        // Generate all seats for the show based on rows/cols
        const show = shows.find(s => s.id === showId);
        if (!show) return;

        const allSeats: Seat[] = [];
        // Generate rows dynamically (A, B, C...)
        const rows = Array.from({ length: show.rows }, (_, i) => String.fromCharCode(65 + i));

        rows.forEach((row, rowIdx) => {
          const maxSeats = rowIdx <= 11 ? 38 : 34;
          for (let i = 1; i <= Math.min(show.cols, maxSeats); i++) {
            const seatNumber = `${row}-${i}`;
            const isBooked = bookedSeats.includes(seatNumber);
            const isDamaged = show.damagedSeats.includes(seatNumber);

            let status: 'available' | 'booked' | 'damaged' = 'available';
            if (isDamaged) status = 'damaged';
            else if (isBooked) status = 'booked';

            allSeats.push({
              id: `${showId}-${seatNumber}`,
              showId,
              seatNumber,
              row,
              status
            });
          }
        });
        setSeats(allSeats);
      }
    } catch (error) {
      console.error('Get show seats error', error);
    }
  };

  const reportDamage = async (seatId: string, photo: string, description: string) => {
    // TODO: Implement API call for damage report
    console.log('Report damage', seatId, description);
  };

  const updateSeatStatus = (seatId: string, status: 'available' | 'booked' | 'damaged') => {
    setSeats(prevSeats =>
      prevSeats.map(seat =>
        seat.id === seatId ? { ...seat, status } : seat
      )
    );
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        login,
        signup,
        logout,
        adminLogin,
        shows,
        seats,
        bookings,
        createBooking,
        reportDamage,
        getUserBookings,
        getShowSeats,
        updateSeatStatus,
        fetchShows
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
