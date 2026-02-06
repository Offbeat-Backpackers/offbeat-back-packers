import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, Shield, Users, Heart, MapPin, Star, ChevronRight,
  Sunrise, Utensils, Flame, Camera, Mountain, Tent, Globe, CheckCircle
} from 'lucide-react';
import { getDestinations, getTestimonials, getExperiences, seedDatabase, getStats } from '../lib/api';
import DestinationCard from '../components/DestinationCard';
import { Button } from '../components/ui/button';

const HomePage = () => {
  const [destinations, setDestinations] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [stats, setStats] = useState({ destinations: 50, travelers: '100K+', safe_stays: '100%', rating: 4.9 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeData = async () => {
      try {
        const destRes = await getDestinations();
        
        if (destRes.data.length === 0) {
          await seedDatabase();
          const newDestRes = await getDestinations();
          setDestinations(newDestRes.data);
        } else {
          setDestinations(destRes.data);
        }

        const [testRes, expRes, statsRes] = await Promise.all([
          getTestimonials(),
          getExperiences(),
          getStats()
        ]);
        
        setTestimonials(testRes.data);
        setExperiences(expRes.data);
        setStats(statsRes.data);
      } catch (error) {
        console.error('Error loading data:', error);
        try {
          await seedDatabase();
          const destRes = await getDestinations();
          const testRes = await getTestimonials();
          const expRes = await getExperiences();
          setDestinations(destRes.data);
          setTestimonials(testRes.data);
          setExperiences(expRes.data);
        } catch (seedError) {
          console.error('Error seeding:', seedError);
        }
      } finally {
        setLoading(false);
      }
    };

    initializeData();
  }, []);

  const experienceIcons = {
    sunrise: Sunrise,
    utensils: Utensils,
    flame: Flame,
    camera: Camera,
    mountain: Mountain,
    tent: Tent,
    waves: Mountain,
  };

  const safetyFeatures = [
    { title: 'Verified Hosts', description: 'Every host is personally vetted and trained in our community values.' },
    { title: 'Safety Standards', description: '24/7 emergency support and strict safety protocols at every location.' },
    { title: 'Secure Bookings', description: 'Your payments and personal data are protected with bank-level security.' },
    { title: 'Code of Conduct', description: 'A respectful, inclusive environment where everyone belongs.' },
    { title: 'Always Reachable', description: 'Real humans available around the clock, wherever you are in the world.' },
    { title: 'Global Standards', description: 'Consistent quality and experience across all our destinations.' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center pt-20" data-testid="hero-section">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80"
            alt="Mountain adventure"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent" />
        </div>

        <div className="container-main relative z-10">
          <div className="max-w-2xl">
            <p className="text-white/70 text-lg mb-4 tracking-wide">More than a stay. A way of life.</p>
            
            <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tighter leading-[1.1] mb-6">
              Find Your Tribe,
              <br />
              <span className="text-[#60A5FA]">Explore the World</span>
            </h1>
            
            <p className="text-xl text-white/80 leading-relaxed mb-8 max-w-lg">
              Join a global community of adventurers. Safe stays, authentic experiences, 
              and lifelong friendships await in every destination.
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
              <Link to="/about">
                <Button 
                  variant="outline" 
                  className="h-14 px-8 bg-white/10 border-white/30 text-white hover:bg-white/20 rounded-full text-lg font-medium backdrop-blur-sm"
                  data-testid="join-community-btn"
                >
                  Join Community
                </Button>
              </Link>
            </div>
          </div>
        </div>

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
            <div className="text-center">
              <p className="text-4xl md:text-5xl font-bold text-[#0055FF] mb-2">{stats.destinations}+</p>
              <p className="text-zinc-600 font-medium">Destinations</p>
            </div>
            <div className="text-center">
              <p className="text-4xl md:text-5xl font-bold text-[#0055FF] mb-2">{stats.travelers}</p>
              <p className="text-zinc-600 font-medium">Travelers</p>
            </div>
            <div className="text-center">
              <p className="text-4xl md:text-5xl font-bold text-[#0055FF] mb-2">{stats.safe_stays}</p>
              <p className="text-zinc-600 font-medium">Safe Stays</p>
            </div>
            <div className="text-center">
              <p className="text-4xl md:text-5xl font-bold text-[#0055FF] mb-2">{stats.rating}</p>
              <p className="text-zinc-600 font-medium">Rating</p>
            </div>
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
                Destinations That
                <br />
                <span className="text-[#0055FF]">Call Your Soul</span>
              </h2>
            </div>
            <Link 
              to="/destinations" 
              className="inline-flex items-center gap-2 text-[#0055FF] font-medium hover:gap-3 transition-all"
              data-testid="view-all-destinations"
            >
              View All Destinations
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>

          <p className="text-lg text-zinc-600 mb-10 max-w-2xl">
            From misty mountains to tropical beaches, discover places where adventure meets 
            community and every sunset feels like home.
          </p>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="aspect-[4/3] bg-zinc-100 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {destinations.slice(0, 3).map((destination) => (
                <Link to={`/destinations?id=${destination.id}`} key={destination.id}>
                  <div className="group relative overflow-hidden rounded-2xl aspect-[4/3]">
                    <img
                      src={destination.image_url}
                      alt={destination.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                    <div className="absolute inset-0 p-6 flex flex-col justify-end">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex items-center gap-1 bg-amber-400/90 px-2 py-0.5 rounded text-sm font-semibold text-black">
                          {destination.rating}
                        </div>
                      </div>
                      <p className="text-white/80 text-sm mb-1">{destination.country}</p>
                      <h3 className="text-2xl font-bold text-white mb-2">{destination.name}</h3>
                      <p className="text-white/70 text-sm line-clamp-2">{destination.short_description}</p>
                      <p className="text-white/60 text-sm mt-2">{destination.hostel_count} hostels</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Beyond the Hostel - Experiences Section */}
      <section className="section-padding bg-zinc-50" data-testid="experiences-section">
        <div className="container-main">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-sm font-medium uppercase tracking-widest text-[#0055FF] mb-4 block">
              Experiences
            </span>
            <h2 className="text-3xl md:text-5xl font-bold text-zinc-900 tracking-tight mb-4">
              Beyond the Hostel,
              <br />
              <span className="text-[#0055FF]">Into Adventure</span>
            </h2>
            <p className="text-lg text-zinc-600">
              We don't just give you a bed—we give you stories to tell. 
              Curated experiences led by locals and fellow travelers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {experiences.slice(0, 6).map((exp) => {
              const IconComponent = experienceIcons[exp.icon] || Sunrise;
              return (
                <Link to="/experiences" key={exp.id}>
                  <div className="group bg-white p-8 rounded-2xl border border-zinc-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                    <div className="w-14 h-14 bg-[#0055FF]/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-[#0055FF] transition-colors">
                      <IconComponent className="w-7 h-7 text-[#0055FF] group-hover:text-white transition-colors" strokeWidth={1.5} />
                    </div>
                    <h3 className="text-xl font-semibold text-zinc-900 mb-3">{exp.title}</h3>
                    <p className="text-zinc-600 leading-relaxed mb-4">{exp.short_description}</p>
                    <span className="text-[#0055FF] font-medium inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                      Discover more
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="text-center mt-12">
            <Link to="/experiences">
              <Button 
                variant="outline"
                className="h-14 px-8 rounded-full text-lg font-medium border-2"
              >
                Explore All Experiences
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Community Section */}
      <section className="section-padding" data-testid="community-section">
        <div className="container-main">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80"
                alt="Travelers sharing stories"
                className="rounded-2xl w-full aspect-square object-cover"
              />
              {/* Stats overlay */}
              <div className="absolute -bottom-6 -right-6 bg-white rounded-2xl p-6 shadow-xl">
                <div className="grid grid-cols-3 gap-6 text-center">
                  <div>
                    <p className="text-2xl font-bold text-[#0055FF]">156</p>
                    <p className="text-xs text-zinc-500">Countries</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-[#0055FF]">12K+</p>
                    <p className="text-xs text-zinc-500">Members</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-[#0055FF]">89%</p>
                    <p className="text-xs text-zinc-500">Return</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <span className="text-sm font-medium uppercase tracking-widest text-[#0055FF] mb-4 block">
                Community
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 tracking-tight mb-6">
                Where Strangers
                <br />
                <span className="text-[#0055FF]">Become Family</span>
              </h2>
              <p className="text-lg text-zinc-600 leading-relaxed mb-8">
                Travel is beautiful. But the people you meet along the way? That's what makes it 
                unforgettable. Join a global tribe of adventurers who believe in authentic connections, 
                shared stories, and the magic that happens when strangers become lifelong friends.
              </p>
              
              {/* Testimonial Cards */}
              <div className="space-y-4">
                {testimonials.slice(0, 3).map((testimonial) => (
                  <div 
                    key={testimonial.id}
                    className="flex items-start gap-4 p-4 bg-zinc-50 rounded-xl"
                  >
                    <div className="w-10 h-10 bg-[#0055FF] rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-semibold">{testimonial.initial || testimonial.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="text-zinc-700 italic mb-2">"{testimonial.quote}"</p>
                      <p className="text-sm text-zinc-500">{testimonial.name} • {testimonial.location}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stories Section */}
      <section className="section-padding bg-zinc-50" data-testid="stories-section">
        <div className="container-main">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-sm font-medium uppercase tracking-widest text-[#0055FF] mb-4 block">
              Stories
            </span>
            <h2 className="text-3xl md:text-5xl font-bold text-zinc-900 tracking-tight mb-4">
              Real Stories,
              <br />
              <span className="text-[#0055FF]">Real Connections</span>
            </h2>
            <p className="text-lg text-zinc-600">
              The best travel tales aren't about places—they're about people. 
              Hear from travelers who found more than they were looking for.
            </p>
          </div>

          <div className="text-center">
            <Link to="/stories">
              <Button className="h-14 px-8 bg-[#0055FF] hover:bg-[#0044CC] text-white rounded-full text-lg font-medium">
                Read All Stories
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Safety Section */}
      <section className="section-padding" data-testid="safety-section">
        <div className="container-main">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-sm font-medium uppercase tracking-widest text-[#0055FF] mb-4 block">
              Your Safety Matters
            </span>
            <h2 className="text-3xl md:text-5xl font-bold text-zinc-900 tracking-tight mb-4">
              Travel with
              <br />
              <span className="text-[#0055FF]">Peace of Mind</span>
            </h2>
            <p className="text-lg text-zinc-600">
              We've built trust into every layer of the Offbeat experience. 
              Your safety isn't a feature—it's our foundation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {safetyFeatures.map((feature, index) => (
              <div 
                key={index}
                className="bg-white p-6 rounded-2xl border border-zinc-100 hover:shadow-lg transition-all duration-300"
              >
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
                  <CheckCircle className="w-6 h-6 text-green-600" strokeWidth={1.5} />
                </div>
                <h3 className="text-lg font-semibold text-zinc-900 mb-2">{feature.title}</h3>
                <p className="text-zinc-600 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 bg-[#0055FF]/5 rounded-2xl p-8 border border-[#0055FF]/10">
            <p className="text-center text-zinc-700 italic text-lg">
              "We don't just promise safety—we build it into the culture. 
              Every traveler deserves to explore without fear."
            </p>
            <p className="text-center text-zinc-500 mt-4">— The Offbeat Packers Team</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-[#0055FF]">
        <div className="container-main text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight mb-4">
            Ready to Find
            <br />
            Your Next Adventure?
          </h2>
          <p className="text-xl text-white/80 mb-8 max-w-lg mx-auto">
            Join thousands of travelers who've discovered that the best journeys 
            are the ones where you belong.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/destinations">
              <Button 
                className="h-14 px-8 bg-white text-[#0055FF] hover:bg-zinc-100 rounded-full text-lg font-medium"
                data-testid="cta-explore-btn"
              >
                Get Started
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link to="/destinations">
              <Button 
                variant="outline"
                className="h-14 px-8 bg-transparent border-2 border-white text-white hover:bg-white/10 rounded-full text-lg font-medium"
              >
                Explore destinations now
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
