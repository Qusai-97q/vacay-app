import { Routes, Route } from 'react-router-dom'
import GuestLayout from './layouts/GuestLayout'
import AdminLayout from './layouts/AdminLayout'
import ProtectedRoute from './components/ProtectedRoute'

// Guest pages
import Home from './pages/Home'
import Explore from './pages/Explore'
import HotelDetail from './pages/HotelDetail'
import Search from './pages/Search'
import About from './pages/About'
import Contact from './pages/Contact'
import Deals from './pages/Deals'

// Auth
import Login from './pages/Login'
import Signup from './pages/Signup'

// Guest account
import Profile from './pages/Profile'
import MyBookings from './pages/MyBookings'
import BookingDetail from './pages/BookingDetail'

// Booking flow
import BookingGuestDetails from './pages/BookingGuestDetails'
import BookingPayment from './pages/BookingPayment'
import BookingConfirmation from './pages/BookingConfirmation'

// System admin
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminHotels from './pages/admin/AdminHotels'
import AdminUsers from './pages/admin/AdminUsers'
import AdminAnalytics from './pages/admin/AdminAnalytics'
import AdminSettings from './pages/admin/AdminSettings'

// Hotel admin
import HotelDashboard from './pages/hotel/HotelDashboard'
import HotelReservations from './pages/hotel/HotelReservations'
import HotelRooms from './pages/hotel/HotelRooms'
import HotelGuests from './pages/hotel/HotelGuests'
import HotelReports from './pages/hotel/HotelReports'
import HotelSettings from './pages/hotel/HotelSettings'

export default function App() {
  return (
    <Routes>
      {/* Auth — full-page, no layout */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Guest-facing site */}
      <Route element={<GuestLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/deals" element={<Deals />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/search" element={<Search />} />
        <Route path="/hotels/:hotelId" element={<HotelDetail />} />

        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
        <Route path="/bookings/:bookingId" element={<ProtectedRoute><BookingDetail /></ProtectedRoute>} />

        <Route path="/book/:roomId/details" element={<ProtectedRoute><BookingGuestDetails /></ProtectedRoute>} />
        <Route path="/book/:bookingId/payment" element={<ProtectedRoute><BookingPayment /></ProtectedRoute>} />
        <Route path="/book/:bookingId/confirmation" element={<ProtectedRoute><BookingConfirmation /></ProtectedRoute>} />
      </Route>

      {/* System admin */}
      <Route element={
        <ProtectedRoute roles={['system_admin']}>
          <AdminLayout variant="system" />
        </ProtectedRoute>
      }>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/hotels" element={<AdminHotels />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/analytics" element={<AdminAnalytics />} />
        <Route path="/admin/settings" element={<AdminSettings />} />
      </Route>

      {/* Hotel admin */}
      <Route element={
        <ProtectedRoute roles={['hotel_admin', 'system_admin']}>
          <AdminLayout variant="hotel" />
        </ProtectedRoute>
      }>
        <Route path="/hotel-admin" element={<HotelDashboard />} />
        <Route path="/hotel-admin/reservations" element={<HotelReservations />} />
        <Route path="/hotel-admin/rooms" element={<HotelRooms />} />
        <Route path="/hotel-admin/guests" element={<HotelGuests />} />
        <Route path="/hotel-admin/reports" element={<HotelReports />} />
        <Route path="/hotel-admin/settings" element={<HotelSettings />} />
      </Route>

      <Route path="*" element={<div className="p-20 text-center"><h1 className="text-4xl font-display text-navy">404</h1><p className="mt-2 text-navy/60">Page not found</p></div>} />
    </Routes>
  )
}
