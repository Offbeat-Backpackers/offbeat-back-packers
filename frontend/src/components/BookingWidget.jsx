import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar as CalendarIcon, Users, Loader2, CheckCircle, CreditCard, Shield } from 'lucide-react';
import { format, differenceInDays, addDays } from 'date-fns';
import { toast } from 'sonner';
import { createBooking, getBooking } from '../lib/api';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Calendar } from './ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

const API = process.env.REACT_APP_BACKEND_URL;

const BookingWidget = ({ hostel }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [paymentConfig, setPaymentConfig] = useState(null);
  
  const [checkIn, setCheckIn] = useState(null);
  const [checkOut, setCheckOut] = useState(null);
  const [guests, setGuests] = useState(1);
  const [selectedRoom, setSelectedRoom] = useState(null);
  
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const nights = checkIn && checkOut ? differenceInDays(checkOut, checkIn) : 0;
  const totalPrice = selectedRoom && nights > 0 
    ? selectedRoom.price_per_night * nights * guests 
    : 0;

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    
    // Fetch payment config
    fetch(`${API}/api/payments/config`)
      .then(res => res.json())
      .then(data => setPaymentConfig(data))
      .catch(err => console.error('Failed to load payment config:', err));
    
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleRoomSelect = (roomId) => {
    const room = hostel.rooms?.find(r => r.id === roomId);
    setSelectedRoom(room);
  };

  const initiatePayment = async (bookingId, amount) => {
    try {
      // Create Razorpay order
      const orderResponse = await fetch(`${API}/api/payments/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking_id: bookingId, amount })
      });
      
      const order = await orderResponse.json();
      
      if (!order.id) {
        throw new Error('Failed to create payment order');
      }

      // Razorpay checkout options
      const options = {
        key: paymentConfig?.key_id || order.key_id,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'Offbeat Packers',
        description: `Booking at ${hostel.name}`,
        order_id: order.id,
        handler: async function (response) {
          // Verify payment
          try {
            const verifyResponse = await fetch(`${API}/api/payments/verify`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                booking_id: bookingId
              })
            });
            
            const result = await verifyResponse.json();
            
            if (result.status === 'success') {
              toast.success('Payment successful! Booking confirmed! 🎉');
              navigate(`/booking/confirmation/${bookingId}`);
            } else {
              toast.error('Payment verification failed');
            }
          } catch (error) {
            console.error('Verification error:', error);
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: guestName,
          email: guestEmail,
          contact: guestPhone
        },
        theme: {
          color: '#0055FF'
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
            toast.info('Payment cancelled');
          }
        }
      };

      // Open Razorpay checkout
      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function (response) {
        toast.error(`Payment failed: ${response.error.description}`);
        setLoading(false);
      });
      razorpay.open();
      
    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Failed to initiate payment');
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!checkIn || !checkOut || !selectedRoom || !guestName || !guestEmail) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      // Create booking
      const response = await createBooking({
        hostel_id: hostel.id,
        room_id: selectedRoom.id,
        check_in: checkIn.toISOString(),
        check_out: checkOut.toISOString(),
        guests,
        guest_name: guestName,
        guest_email: guestEmail,
        guest_phone: guestPhone,
        special_requests: specialRequests
      });
      
      const booking = response.data;
      
      // Initiate payment
      await initiatePayment(booking.id, booking.total_price);
      
    } catch (error) {
      console.error('Booking error:', error);
      toast.error(error.response?.data?.detail || 'Booking failed. Please try again.');
      setLoading(false);
    }
  };

  // For test mode - allow booking without payment
  const handleTestBooking = async () => {
    if (!checkIn || !checkOut || !selectedRoom || !guestName || !guestEmail) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await createBooking({
        hostel_id: hostel.id,
        room_id: selectedRoom.id,
        check_in: checkIn.toISOString(),
        check_out: checkOut.toISOString(),
        guests,
        guest_name: guestName,
        guest_email: guestEmail,
        guest_phone: guestPhone,
        special_requests: specialRequests
      });
      
      const booking = response.data;
      
      // In test mode, simulate payment verification
      if (paymentConfig?.test_mode) {
        const verifyResponse = await fetch(`${API}/api/payments/verify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpay_order_id: `order_mock_${Date.now()}`,
            razorpay_payment_id: `pay_mock_${Date.now()}`,
            razorpay_signature: 'mock_signature',
            booking_id: booking.id
          })
        });
        
        const result = await verifyResponse.json();
        
        if (result.status === 'success') {
          toast.success('Booking confirmed! 🎉');
          navigate(`/booking/confirmation/${booking.id}`);
        }
      } else {
        // Real payment flow
        await initiatePayment(booking.id, booking.total_price);
      }
      
    } catch (error) {
      console.error('Booking error:', error);
      toast.error(error.response?.data?.detail || 'Booking failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-lg sticky top-24">
      {/* Header */}
      <div className="flex items-baseline justify-between mb-6">
        <div>
          <span className="text-sm text-zinc-500">From</span>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-zinc-900">
              ₹{hostel.rooms?.[0]?.price_per_night || 0}
            </span>
            <span className="text-zinc-500">/night</span>
          </div>
        </div>
        <div className="flex items-center gap-1 bg-amber-50 px-3 py-1.5 rounded-lg">
          <span className="text-amber-600 font-semibold">{hostel.rating}</span>
          <span className="text-amber-600">★</span>
        </div>
      </div>

      {step === 1 && (
        <>
          {/* Date Selection */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <Label className="text-zinc-600 text-sm mb-2 block">Check-in</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left h-12 border-zinc-200"
                    data-testid="checkin-picker"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 text-zinc-400" />
                    {checkIn ? format(checkIn, 'MMM d') : 'Select'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={checkIn}
                    onSelect={(date) => {
                      setCheckIn(date);
                      if (!checkOut || date >= checkOut) {
                        setCheckOut(addDays(date, 1));
                      }
                    }}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <Label className="text-zinc-600 text-sm mb-2 block">Check-out</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left h-12 border-zinc-200"
                    data-testid="checkout-picker"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 text-zinc-400" />
                    {checkOut ? format(checkOut, 'MMM d') : 'Select'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={checkOut}
                    onSelect={setCheckOut}
                    disabled={(date) => date <= (checkIn || new Date())}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Guests */}
          <div className="mb-4">
            <Label className="text-zinc-600 text-sm mb-2 block">Guests</Label>
            <Select value={String(guests)} onValueChange={(v) => setGuests(Number(v))}>
              <SelectTrigger className="h-12 border-zinc-200" data-testid="guests-select">
                <Users className="mr-2 h-4 w-4 text-zinc-400" />
                <SelectValue placeholder="Select guests" />
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5, 6].map((num) => (
                  <SelectItem key={num} value={String(num)}>
                    {num} {num === 1 ? 'Guest' : 'Guests'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Room Selection */}
          <div className="mb-6">
            <Label className="text-zinc-600 text-sm mb-2 block">Select Room</Label>
            <div className="space-y-2">
              {hostel.rooms?.map((room) => (
                <button
                  key={room.id}
                  onClick={() => handleRoomSelect(room.id)}
                  className={`w-full p-4 rounded-xl border text-left transition-all ${
                    selectedRoom?.id === room.id
                      ? 'border-[#0055FF] bg-[#0055FF]/5'
                      : 'border-zinc-200 hover:border-zinc-300'
                  }`}
                  data-testid={`room-${room.id}`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-zinc-900">{room.name}</p>
                      <p className="text-sm text-zinc-500 capitalize">{room.type} • {room.beds} beds</p>
                    </div>
                    <p className="font-semibold text-[#0055FF]">₹{room.price_per_night}/night</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Price Summary */}
          {nights > 0 && selectedRoom && (
            <div className="border-t border-zinc-100 pt-4 mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-zinc-600">
                  ₹{selectedRoom.price_per_night} x {nights} nights x {guests} guests
                </span>
                <span className="text-zinc-900">₹{totalPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span className="text-[#0055FF]">₹{totalPrice.toLocaleString()}</span>
              </div>
            </div>
          )}

          <Button
            onClick={() => setStep(2)}
            disabled={!checkIn || !checkOut || !selectedRoom}
            className="w-full h-14 bg-[#0055FF] hover:bg-[#0044CC] text-white rounded-xl text-base font-medium"
            data-testid="continue-booking-btn"
          >
            Continue to Details
          </Button>
        </>
      )}

      {step === 2 && (
        <>
          {/* Guest Details */}
          <div className="space-y-4 mb-6">
            <div>
              <Label className="text-zinc-600 text-sm mb-2 block">Full Name *</Label>
              <Input
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Enter your name"
                className="h-12 border-zinc-200"
                required
                data-testid="guest-name-input"
              />
            </div>
            <div>
              <Label className="text-zinc-600 text-sm mb-2 block">Email *</Label>
              <Input
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="Enter your email"
                className="h-12 border-zinc-200"
                required
                data-testid="guest-email-input"
              />
            </div>
            <div>
              <Label className="text-zinc-600 text-sm mb-2 block">Phone *</Label>
              <Input
                type="tel"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="Enter your phone"
                className="h-12 border-zinc-200"
                required
                data-testid="guest-phone-input"
              />
            </div>
            <div>
              <Label className="text-zinc-600 text-sm mb-2 block">Special Requests</Label>
              <Input
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Any special requirements?"
                className="h-12 border-zinc-200"
                data-testid="special-requests-input"
              />
            </div>
          </div>

          {/* Summary */}
          <div className="bg-zinc-50 rounded-xl p-4 mb-6">
            <h4 className="font-medium text-zinc-900 mb-3">Booking Summary</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-600">Room</span>
                <span className="text-zinc-900">{selectedRoom?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-600">Dates</span>
                <span className="text-zinc-900">
                  {checkIn && checkOut && `${format(checkIn, 'MMM d')} - ${format(checkOut, 'MMM d')}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-600">Guests</span>
                <span className="text-zinc-900">{guests}</span>
              </div>
              <div className="flex justify-between font-semibold pt-2 border-t border-zinc-200">
                <span>Total</span>
                <span className="text-[#0055FF]">₹{totalPrice.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Payment Methods Info */}
          <div className="flex items-center gap-2 mb-4 text-sm text-zinc-500">
            <CreditCard className="w-4 h-4" />
            <span>Cards, UPI, Wallets, NetBanking accepted</span>
          </div>

          {/* Security Badge */}
          <div className="flex items-center gap-2 mb-6 text-sm text-green-600">
            <Shield className="w-4 h-4" />
            <span>100% secure payment with Razorpay</span>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setStep(1)}
              className="flex-1 h-14 rounded-xl"
            >
              Back
            </Button>
            <Button
              onClick={handleTestBooking}
              disabled={loading || !guestName || !guestEmail || !guestPhone}
              className="flex-1 h-14 bg-[#0055FF] hover:bg-[#0044CC] text-white rounded-xl"
              data-testid="confirm-booking-btn"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <CreditCard className="w-5 h-5 mr-2" />
                  Pay ₹{totalPrice.toLocaleString()}
                </>
              )}
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default BookingWidget;
