import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, Calendar, Users, MapPin, Mail, Phone, Copy, ArrowRight } from 'lucide-react';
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

  return (
    <div className="min-h-screen pt-20 bg-zinc-50" data-testid="booking-confirmation-page">
      <div className="container-main section-padding">
        <div className="max-w-2xl mx-auto">
          {/* Success Header */}
          <div className="text-center mb-12">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" strokeWidth={1.5} />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-zinc-900 tracking-tight mb-4">
              Booking Confirmed!
            </h1>
            <p className="text-lg text-zinc-600">
              Your adventure awaits. We've sent the confirmation details to your email.
            </p>
          </div>

          {/* Confirmation Code */}
          <div className="bg-[#0055FF] rounded-2xl p-6 mb-8 text-center">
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

          {/* Booking Details Card */}
          <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden mb-8">
            {/* Hostel Info */}
            <div className="p-6 border-b border-zinc-100">
              <h2 className="text-xl font-semibold text-zinc-900 mb-2">{booking.hostel_name}</h2>
              <p className="text-zinc-600">{booking.room_name}</p>
            </div>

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
                </div>
                <div>
                  <div className="flex items-center gap-2 text-zinc-600 mb-1">
                    <Calendar className="w-4 h-4" strokeWidth={1.5} />
                    <span className="text-sm">Check-out</span>
                  </div>
                  <p className="font-medium text-zinc-900">
                    {format(new Date(booking.check_out), 'EEE, MMM d, yyyy')}
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-zinc-600 mb-1">
                    <Users className="w-4 h-4" strokeWidth={1.5} />
                    <span className="text-sm">Guests</span>
                  </div>
                  <p className="font-medium text-zinc-900">{booking.guests}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-zinc-600 mb-1">
                    <span className="text-sm">Status</span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full capitalize">
                    <CheckCircle className="w-4 h-4" />
                    {booking.status}
                  </span>
                </div>
              </div>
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
                <span className="text-2xl font-bold text-[#0055FF]">${booking.total_price}</span>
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
          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/destinations" className="flex-1">
              <Button 
                variant="outline" 
                className="w-full h-14 rounded-xl text-base"
              >
                Explore More Destinations
              </Button>
            </Link>
            <Link to={`/hostels/${booking.hostel_id}`} className="flex-1">
              <Button 
                className="w-full h-14 bg-[#0055FF] hover:bg-[#0044CC] text-white rounded-xl text-base"
              >
                View Hostel Details
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>

          {/* Help Note */}
          <div className="mt-8 text-center text-zinc-500 text-sm">
            <p>Need help? Contact us at <a href="mailto:support@offbeatpackers.com" className="text-[#0055FF]">support@offbeatpackers.com</a></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmationPage;
