import { Link } from 'react-router-dom';
import { 
  Shield, Heart, Users, Globe, Compass, 
  CheckCircle, ArrowRight, Mail, Phone, MapPin 
} from 'lucide-react';
import { Button } from '../components/ui/button';

const AboutPage = () => {
  const values = [
    {
      icon: Shield,
      title: 'Safety First',
      description: 'Every hostel meets strict safety standards. Verified hosts, 24/7 support, and transparent policies.'
    },
    {
      icon: Heart,
      title: 'Authentic Experiences',
      description: 'We go beyond tourist traps. Our local experts help you discover hidden gems and real culture.'
    },
    {
      icon: Users,
      title: 'Community Driven',
      description: "We're not a booking platform - we're a global family of travelers who look out for each other."
    },
    {
      icon: Globe,
      title: 'Responsible Travel',
      description: 'We believe in travel that gives back. Supporting local economies and sustainable practices.'
    }
  ];

  const safetyFeatures = [
    'Verified host backgrounds',
    '24/7 emergency support line',
    'Secure booking & payments',
    'Regular safety audits',
    'Clear cancellation policies',
    'Community reviews & ratings',
    'CCTV in common areas',
    'Fire safety equipment',
    'First aid trained staff',
    'Female-only dorm options'
  ];

  const team = [
    {
      name: 'Arjun Mehta',
      role: 'Founder & CEO',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
      bio: 'Former backpacker who stayed in 100+ hostels across 30 countries. Built Offbeat Packers to create the hostel experience he always wished existed.'
    },
    {
      name: 'Priya Singh',
      role: 'Head of Community',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80',
      bio: 'Anthropologist turned community builder. Believes that the best travel memories are made with strangers who become friends.'
    },
    {
      name: 'Raj Kumar',
      role: 'Head of Operations',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80',
      bio: 'Hospitality veteran with 15 years experience. Obsessed with creating consistent, quality experiences at every location.'
    }
  ];

  return (
    <div className="min-h-screen pt-20" data-testid="about-page">
      {/* Hero */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1522199710521-72d69614c702?w=1920&q=80"
            alt="Travelers"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-black/50" />
        </div>
        
        <div className="container-main relative z-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/90 text-sm font-medium mb-6">
              <Compass className="w-4 h-4" />
              Our Story
            </span>
            <h1 className="text-4xl md:text-6xl font-bold text-white tracking-tight leading-tight mb-6">
              Building Places to Belong
            </h1>
            <p className="text-xl text-white/80 leading-relaxed">
              We started as travelers who were tired of impersonal bookings and lonely stays. 
              So we built something different - a global community where every traveler finds their tribe.
            </p>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section id="mission" className="section-padding bg-zinc-50">
        <div className="container-main">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-sm font-medium uppercase tracking-widest text-[#0055FF] mb-4 block">
                Our Mission
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 tracking-tight mb-6">
                We're Not Building a Hostel Network
              </h2>
              <p className="text-lg text-zinc-600 leading-relaxed mb-6">
                We're building a movement. A global community of adventurers, dreamers, and storytellers 
                who believe that the best experiences come from human connections.
              </p>
              <p className="text-lg text-zinc-600 leading-relaxed mb-8">
                Every hostel in our network is more than a bed - it's a gateway to authentic experiences, 
                lifelong friendships, and memories that last forever.
              </p>
              <div className="flex items-center gap-8">
                <div>
                  <p className="text-4xl font-bold text-[#0055FF]">15+</p>
                  <p className="text-zinc-600">Destinations</p>
                </div>
                <div>
                  <p className="text-4xl font-bold text-[#0055FF]">50+</p>
                  <p className="text-zinc-600">Hostels</p>
                </div>
                <div>
                  <p className="text-4xl font-bold text-[#0055FF]">10k+</p>
                  <p className="text-zinc-600">Travelers</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <img
                src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=80"
                alt="Community"
                className="rounded-2xl aspect-square object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1539635278303-d4002c07eae3?w=400&q=80"
                alt="Adventure"
                className="rounded-2xl aspect-square object-cover mt-8"
              />
              <img
                src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80"
                alt="Nature"
                className="rounded-2xl aspect-square object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=400&q=80"
                alt="Culture"
                className="rounded-2xl aspect-square object-cover mt-8"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-padding">
        <div className="container-main">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-sm font-medium uppercase tracking-widest text-[#0055FF] mb-4 block">
              What We Stand For
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 tracking-tight">
              Our Core Values
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <div 
                  key={index}
                  className="bg-white p-8 rounded-2xl border border-zinc-100 hover:shadow-lg transition-all duration-300 group"
                >
                  <div className="w-14 h-14 bg-[#0055FF]/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-[#0055FF] transition-colors">
                    <Icon className="w-7 h-7 text-[#0055FF] group-hover:text-white transition-colors" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl font-semibold text-zinc-900 mb-3">{value.title}</h3>
                  <p className="text-zinc-600 leading-relaxed">{value.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Safety */}
      <section id="safety" className="section-padding bg-zinc-50">
        <div className="container-main">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-sm font-medium uppercase tracking-widest text-[#0055FF] mb-4 block">
                Your Safety Matters
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 tracking-tight mb-6">
                Travel with Confidence
              </h2>
              <p className="text-lg text-zinc-600 leading-relaxed mb-8">
                Safety isn't an afterthought - it's built into everything we do. From verified hosts 
                to 24/7 support, we've got your back so you can focus on making memories.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {safetyFeatures.map((feature, index) => (
                  <div key={index} className="flex items-center gap-3 text-zinc-700">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" strokeWidth={1.5} />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white p-8 rounded-2xl border border-zinc-100">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center">
                  <Shield className="w-8 h-8 text-green-600" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-zinc-900">24/7 Support</h3>
                  <p className="text-zinc-600">Always here when you need us</p>
                </div>
              </div>
              <div className="space-y-4">
                <a 
                  href="tel:+919876543210"
                  className="flex items-center gap-3 p-4 bg-zinc-50 rounded-xl hover:bg-zinc-100 transition-colors"
                >
                  <Phone className="w-5 h-5 text-[#0055FF]" strokeWidth={1.5} />
                  <span className="text-zinc-700">+91 98765 43210</span>
                </a>
                <a 
                  href="mailto:safety@offbeatpackers.com"
                  className="flex items-center gap-3 p-4 bg-zinc-50 rounded-xl hover:bg-zinc-100 transition-colors"
                >
                  <Mail className="w-5 h-5 text-[#0055FF]" strokeWidth={1.5} />
                  <span className="text-zinc-700">safety@offbeatpackers.com</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="section-padding">
        <div className="container-main">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-sm font-medium uppercase tracking-widest text-[#0055FF] mb-4 block">
              The Humans Behind It
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 tracking-tight">
              Meet Our Team
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <div 
                key={index}
                className="text-center"
              >
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-32 h-32 rounded-full object-cover mx-auto mb-4"
                />
                <h3 className="text-xl font-semibold text-zinc-900">{member.name}</h3>
                <p className="text-[#0055FF] font-medium mb-3">{member.role}</p>
                <p className="text-zinc-600 text-sm leading-relaxed">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding bg-[#0055FF]">
        <div className="container-main text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-4">
            Ready to Join the Community?
          </h2>
          <p className="text-xl text-white/80 mb-8 max-w-lg mx-auto">
            Start your journey with Offbeat Packers today. Find your tribe, explore with purpose.
          </p>
          <Link to="/destinations">
            <Button className="h-14 px-8 bg-white text-[#0055FF] hover:bg-zinc-100 rounded-full text-lg font-medium">
              Explore Destinations
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
