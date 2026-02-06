import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Create axios instance
const api = axios.create({
  baseURL: API,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// API functions
export const seedDatabase = () => api.post('/seed');

// Stats
export const getStats = () => api.get('/stats');

// Destinations
export const getDestinations = (params) => api.get('/destinations', { params });
export const getDestination = (id) => api.get(`/destinations/${id}`);

// Hostels
export const getHostels = (params) => api.get('/hostels', { params });
export const getHostel = (id) => api.get(`/hostels/${id}`);
export const getFeaturedHostels = () => api.get('/hostels/featured/list');

// Bookings
export const createBooking = (data) => api.post('/bookings', data);
export const getBooking = (id) => api.get(`/bookings/${id}`);
export const getMyBookings = () => api.get('/bookings/my');

// Payments
export const createPaymentOrder = (data) => api.post('/payments/create-order', data);
export const verifyPayment = (data) => api.post('/payments/verify', data);
export const getPaymentConfig = () => api.get('/payments/config');

// Experiences
export const getExperiences = (params) => api.get('/experiences', { params });
export const getExperience = (id) => api.get(`/experiences/${id}`);

// Stories
export const getStories = (params) => api.get('/stories', { params });
export const getStory = (id) => api.get(`/stories/${id}`);

// Reviews
export const createReview = (data) => api.post('/reviews', data);
export const getHostelReviews = (hostelId) => api.get(`/reviews/${hostelId}`);

// Testimonials
export const getTestimonials = () => api.get('/testimonials');

// Contact & Newsletter
export const submitContact = (data) => api.post('/contact', data);
export const subscribeNewsletter = (email) => api.post('/newsletter/subscribe', { email });

export default api;
