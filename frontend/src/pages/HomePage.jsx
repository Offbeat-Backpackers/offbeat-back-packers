import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Shield, Users, Heart, MapPin, Star, ChevronRight } from 'lucide-react';
import { getDestinations, getTestimonials, seedDatabase } from '../lib/api';
import DestinationCard from '../components/DestinationCard';
import { Button } from '../components/ui/button';

const HomePage = () => {
  const [destinations, setDestinations] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeData = async () => {
      try {
        // Try to get destinations first
        const destRes = await getDestinations();
        
        // If no destinations, seed the database
        if (destRes.data.length === 0) {
          await seedDatabase();
          const newDestRes = await getDestinations();
          setDestinations(newDestRes.data);
        } else {
          setDestinations(destRes.data);
        }

        const testRes = await getTestimonials();
        setTestimonials(testRes.data);
      } catch (error) {
        console.error('Error loading data:', error);
        // Try seeding on error
        try {
          await seedDatabase();
          const destRes = await getDestinations();
          const testRes = await getTestimonials();
          setDestinations(destRes.data);
          setTestimonials(testRes.data);
        } catch (seedError) {
          console.error('Error seeding:', seedError);
        }
      } finally {
        setLoading(false);
      }
    };

    initializeData();
  }, []);

  const stats = [
    { value: '15+', label: 'Destinations' },
    { value: '50+', label: 'Hostels' },
    { value: '10k+', label: 'Happy Travelers' },
    { value: '4.9', label: 'Average Rating' },
  ];

  const features = [
    {
      icon: Shield,
      title: 'Safety First',
      description: 'Verified hosts, 24/7 support, and comprehensive safety standards at every location.'
    },
    {
      icon: Users,
      title: 'Community Driven',
      description: 'Join a global family of travelers. Make friends that last a lifetime.'
    },
    {
      icon: Heart,
      title: 'Authentic Experiences',
      description: 'Go beyond tourist spots. Discover hidden gems with local experts.'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center pt-20" data-testid="hero-section">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80"
            alt="Mountain adventure"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent" />
        </div>

        {/* Content */}
        <div className="container-main relative z-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/90 text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              Join 10,000+ travelers exploring with us
            </span>
            
            <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tighter leading-[1.1] mb-6">
              Find Your Tribe.
              <br />
              <span className="text-[#60A5FA]">Explore Together.</span>
            </h1>
            
            <p className="text-xl text-white/80 leading-relaxed mb-8 max-w-lg">
              We're not just a hostel network. We're a global community of adventurers, 
              dreamers, and storytellers. Find your place to belong.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/destinations">
                <Button 
                  className="h-14 px-8 bg-[#0055FF] hover:bg-[#0044CC] text-white rounded-full text-lg font-medium group"
                  data-testid="explore-destinations-btn"
                >
                  Explore Destinations
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link to="/stories">
                <Button 
                  variant="outline" 
                  className="h-14 px-8 bg-white/10 border-white/30 text-white hover:bg-white/20 rounded-full text-lg font-medium backdrop-blur-sm"
                  data-testid="read-stories-btn"
                >
                  Read Stories
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center text-white/60">
          <span className="text-sm mb-2">Scroll to explore</span>
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center">
            <div className="w-1.5 h-3 bg-white/60 rounded-full mt-2 animate-bounce" />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-zinc-50 border-y border-zinc-100">
        <div className="container-main">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <p className="text-4xl md:text-5xl font-bold text-[#0055FF] mb-2">{stat.value}</p>
                <p className="text-zinc-600 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Destinations Section */}
      <section className="section-padding" data-testid="destinations-section">
        <div className="container-main">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-sm font-medium uppercase tracking-widest text-[#0055FF] mb-4 block">
                Explore
              </span>
              <h2 className="text-3xl md:text-5xl font-bold text-zinc-900 tracking-tight">
                Popular Destinations
              </h2>
            </div>
            <Link 
              to="/destinations" 
              className="inline-flex items-center gap-2 text-[#0055FF] font-medium hover:gap-3 transition-all"
              data-testid="view-all-destinations"
            >
              View all destinations
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="aspect-[4/3] bg-zinc-100 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {destinations.slice(0, 3).map((destination, index) => (
                <Link to={`/destinations?id=${destination.id}`} key={destination.id}>
                  <DestinationCard 
                    destination={destination}
                    size={index === 0 ? 'large' : 'normal'}
                  />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="section-padding bg-zinc-50">
        <div className="container-main">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-sm font-medium uppercase tracking-widest text-[#0055FF] mb-4 block">
              Why Choose Us
            </span>
            <h2 className="text-3xl md:text-5xl font-bold text-zinc-900 tracking-tight mb-4">
              More Than Just a Stay
            </h2>
            <p className="text-lg text-zinc-600">
              We're building places to belong, not just places to stay.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div 
                  key={index}
                  className="bg-white p-8 rounded-2xl border border-zinc-100 hover:shadow-lg transition-all duration-300 group"
                >
                  <div className="w-14 h-14 bg-[#0055FF]/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-[#0055FF] transition-colors">
                    <Icon className="w-7 h-7 text-[#0055FF] group-hover:text-white transition-colors" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl font-semibold text-zinc-900 mb-3">{feature.title}</h3>
                  <p className="text-zinc-600 leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="section-padding" data-testid="testimonials-section">
        <div className="container-main">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-sm font-medium uppercase tracking-widest text-[#0055FF] mb-4 block">
              Testimonials
            </span>
            <h2 className="text-3xl md:text-5xl font-bold text-zinc-900 tracking-tight mb-4">
              Loved by Travelers
            </h2>
            <p className="text-lg text-zinc-600">
              Don't just take our word for it. Hear from our community.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.slice(0, 3).map((testimonial) => (
              <div 
                key={testimonial.id}
                className="bg-white p-8 rounded-2xl border border-zinc-100 hover:shadow-lg transition-all duration-300"
                data-testid={`testimonial-${testimonial.id}`}
              >
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-zinc-700 leading-relaxed mb-6 italic">
                  "{testimonial.quote}"
                </p>
                <div className="flex items-center gap-4">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-medium text-zinc-900">{testimonial.name}</p>
                    <p className="text-sm text-zinc-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {testimonial.location}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-[#0055FF]">
        <div className="container-main text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight mb-4">
            Ready to Start Your Journey?
          </h2>
          <p className="text-xl text-white/80 mb-8 max-w-lg mx-auto">
            Join thousands of travelers who've found their tribe with Offbeat Packers.
          </p>
          <Link to="/destinations">
            <Button 
              className="h-14 px-8 bg-white text-[#0055FF] hover:bg-zinc-100 rounded-full text-lg font-medium"
              data-testid="cta-explore-btn"
            >
              Explore Destinations
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
