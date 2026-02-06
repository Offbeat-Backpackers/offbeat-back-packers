import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, Calendar, Users, MapPin, Mail, Phone, Copy, ArrowRight, Download, Share2, Home } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { getBooking } from '../lib/api';
import { Button } from '../components/ui/button';

const BookingConfirmationPage = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const response = await getBooking(id);
        setBooking(response.data);
      } catch (error) {
        console.error('Error fetching booking:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [id]);

  const copyConfirmationCode = () => {
    if (booking?.confirmation_code) {
      navigator.clipboard.writeText(booking.confirmation_code);
      toast.success('Confirmation code copied!');
    }
  };

  const shareBooking = () => {
    if (navigator.share) {
      navigator.share({
        title: 'My Offbeat Packers Booking',
        text: `I'm staying at ${booking?.hostel_name}!`,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Booking link copied!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="w-16 h-16 bg-zinc-200 rounded-full mx-auto mb-4" />
          <div className="h-6 bg-zinc-200 rounded w-48 mx-auto" />
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-zinc-900 mb-4">Booking not found</h1>
          <Link to="/destinations">
            <Button>Explore Destinations</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isPaid = booking.payment_status === 'paid';

  return (
    <div className="min-h-screen pt-20 bg-zinc-50" data-testid="booking-confirmation-page">
      <div className="container-main section-padding">
        <div className="max-w-2xl mx-auto">
          {/* Success Header */}
          <div className="text-center mb-12">
            <div className={`w-20 h-20 ${isPaid ? 'bg-green-100' : 'bg-amber-100'} rounded-full flex items-center justify-center mx-auto mb-6`}>
              <CheckCircle className={`w-10 h-10 ${isPaid ? 'text-green-600' : 'text-amber-600'}`} strokeWidth={1.5} />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-zinc-900 tracking-tight mb-4">
              {isPaid ? 'Booking Confirmed!' : 'Booking Created'}
            </h1>
            <p className="text-lg text-zinc-600">
              {isPaid 
                ? 'Your adventure awaits. We\'ve sent the confirmation details to your email.'
                : 'Complete your payment to confirm your booking.'}
            </p>
          </div>

          {/* Confirmation Code */}
          <div className={`${isPaid ? 'bg-[#0055FF]' : 'bg-amber-500'} rounded-2xl p-6 mb-8 text-center`}>
            <p className="text-white/80 text-sm mb-2">Confirmation Code</p>
            <div className="flex items-center justify-center gap-3">
              <span className="text-3xl font-bold text-white tracking-wider">
                {booking.confirmation_code}
              </span>
              <button
                onClick={copyConfirmationCode}
                className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
                data-testid="copy-code-btn"
              >
                <Copy className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>

          {/* Status Badge */}
          <div className="flex justify-center mb-8">
            <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
              isPaid 
                ? 'bg-green-100 text-green-700' 
                : 'bg-amber-100 text-amber-700'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isPaid ? 'bg-green-500' : 'bg-amber-500'}`} />
              {isPaid ? 'Payment Confirmed' : 'Payment Pending'}
            </span>
          </div>

          {/* Booking Details Card */}
          <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden mb-8">
            {/* Hostel Image & Info */}
            {booking.hostel_image && (
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={booking.hostel_image} 
                  alt={booking.hostel_name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-4 left-4 text-white">
                  <p className="text-sm opacity-80">Your stay at</p>
                  <h2 className="text-xl font-semibold">{booking.hostel_name}</h2>
                </div>
              </div>
            )}

            {/* Hostel Info (if no image) */}
            {!booking.hostel_image && (
              <div className="p-6 border-b border-zinc-100">
                <div className="flex items-center gap-3 mb-2">
                  <Home className="w-5 h-5 text-[#0055FF]" />
                  <h2 className="text-xl font-semibold text-zinc-900">{booking.hostel_name}</h2>
                </div>
                <p className="text-zinc-600">{booking.room_name}</p>
              </div>
            )}

            {/* Stay Details */}
            <div className="p-6 border-b border-zinc-100">
              <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-wider mb-4">Stay Details</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center gap-2 text-zinc-600 mb-1">
                    <Calendar className="w-4 h-4" strokeWidth={1.5} />
                    <span className="text-sm">Check-in</span>
                  </div>
                  <p className="font-medium text-zinc-900">
                    {format(new Date(booking.check_in), 'EEE, MMM d, yyyy')}
                  </p>
                  <p className="text-sm text-zinc-500">After 2:00 PM</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-zinc-600 mb-1">
                    <Calendar className="w-4 h-4" strokeWidth={1.5} />
                    <span className="text-sm">Check-out</span>
                  </div>
                  <p className="font-medium text-zinc-900">
                    {format(new Date(booking.check_out), 'EEE, MMM d, yyyy')}
                  </p>
                  <p className="text-sm text-zinc-500">Before 11:00 AM</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-zinc-600 mb-1">
                    <Users className="w-4 h-4" strokeWidth={1.5} />
                    <span className="text-sm">Guests</span>
                  </div>
                  <p className="font-medium text-zinc-900">{booking.guests} {booking.guests === 1 ? 'Guest' : 'Guests'}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-zinc-600 mb-1">
                    <span className="text-sm">Duration</span>
                  </div>
                  <p className="font-medium text-zinc-900">{booking.nights || 1} {booking.nights === 1 ? 'Night' : 'Nights'}</p>
                </div>
              </div>
            </div>

            {/* Room Info */}
            <div className="p-6 border-b border-zinc-100">
              <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-wider mb-4">Room</h3>
              <p className="font-medium text-zinc-900">{booking.room_name}</p>
            </div>

            {/* Guest Info */}
            <div className="p-6 border-b border-zinc-100">
              <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-wider mb-4">Guest Information</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-zinc-700">
                  <Users className="w-5 h-5 text-zinc-400" strokeWidth={1.5} />
                  <span>{booking.guest_name}</span>
                </div>
                <div className="flex items-center gap-3 text-zinc-700">
                  <Mail className="w-5 h-5 text-zinc-400" strokeWidth={1.5} />
                  <span>{booking.guest_email}</span>
                </div>
                {booking.guest_phone && (
                  <div className="flex items-center gap-3 text-zinc-700">
                    <Phone className="w-5 h-5 text-zinc-400" strokeWidth={1.5} />
                    <span>{booking.guest_phone}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Price Summary */}
            <div className="p-6 bg-zinc-50">
              <div className="flex items-center justify-between">
                <span className="text-zinc-600">Total Amount</span>
                <div className="text-right">
                  <span className="text-2xl font-bold text-[#0055FF]">₹{booking.total_price?.toLocaleString()}</span>
                  <p className="text-sm text-zinc-500">{isPaid ? 'Paid' : 'Due on check-in'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Special Requests */}
          {booking.special_requests && (
            <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-8">
              <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-wider mb-2">Special Requests</h3>
              <p className="text-zinc-700">{booking.special_requests}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <Button 
              variant="outline" 
              onClick={shareBooking}
              className="flex-1 h-14 rounded-xl text-base gap-2"
            >
              <Share2 className="w-5 h-5" />
              Share Booking
            </Button>
            <Link to={`/hostels/${booking.hostel_id}`} className="flex-1">
              <Button 
                className="w-full h-14 bg-[#0055FF] hover:bg-[#0044CC] text-white rounded-xl text-base"
              >
                View Hostel Details
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>

          {/* Explore More */}
          <div className="text-center">
            <Link to="/destinations">
              <Button variant="ghost" className="text-[#0055FF]">
                Explore More Destinations
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>

          {/* Help Note */}
          <div className="mt-8 text-center text-zinc-500 text-sm">
            <p>
              Need help? Contact us at{' '}
              <a href="mailto:support@offbeatpackers.com" className="text-[#0055FF] hover:underline">
                support@offbeatpackers.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmationPage;
