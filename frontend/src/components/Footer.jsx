import { Link } from 'react-router-dom';
import { Compass, Mail, Instagram, Twitter, Youtube, MapPin, Phone } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    explore: [
      { name: 'Destinations', path: '/destinations' },
      { name: 'Experiences', path: '/experiences' },
      { name: 'Stories', path: '/stories' },
      { name: 'Community', path: '/community' },
    ],
    company: [
      { name: 'About Us', path: '/about' },
      { name: 'Our Mission', path: '/about#mission' },
      { name: 'Safety', path: '/about#safety' },
      { name: 'Careers', path: '/careers' },
    ],
    support: [
      { name: 'Help Center', path: '/help' },
      { name: 'Contact Us', path: '/contact' },
      { name: 'Privacy Policy', path: '/privacy' },
      { name: 'Terms of Service', path: '/terms' },
    ],
  };

  return (
    <footer className="bg-zinc-50 border-t border-zinc-100">
      <div className="container-main section-padding">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[#0055FF] rounded-xl flex items-center justify-center">
                <Compass className="w-6 h-6 text-white" strokeWidth={1.5} />
              </div>
              <span className="font-bold text-xl tracking-tight text-zinc-900">
                Offbeat<span className="text-[#0055FF]">Packers</span>
              </span>
            </Link>
            <p className="text-zinc-600 leading-relaxed mb-6 max-w-sm">
              Building places to belong, not just places to stay. Join our global community of travelers, 
              explorers, and dreamers.
            </p>
            <div className="flex items-center gap-4">
              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white border border-zinc-200 rounded-xl flex items-center justify-center hover:border-[#0055FF] hover:text-[#0055FF] transition-colors"
                data-testid="social-instagram"
              >
                <Instagram className="w-5 h-5" strokeWidth={1.5} />
              </a>
              <a 
                href="https://twitter.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white border border-zinc-200 rounded-xl flex items-center justify-center hover:border-[#0055FF] hover:text-[#0055FF] transition-colors"
                data-testid="social-twitter"
              >
                <Twitter className="w-5 h-5" strokeWidth={1.5} />
              </a>
              <a 
                href="https://youtube.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white border border-zinc-200 rounded-xl flex items-center justify-center hover:border-[#0055FF] hover:text-[#0055FF] transition-colors"
                data-testid="social-youtube"
              >
                <Youtube className="w-5 h-5" strokeWidth={1.5} />
              </a>
            </div>
          </div>

          {/* Links Columns */}
          <div>
            <h4 className="font-semibold text-zinc-900 mb-4">Explore</h4>
            <ul className="space-y-3">
              {footerLinks.explore.map((link) => (
                <li key={link.path}>
                  <Link 
                    to={link.path}
                    className="text-zinc-600 hover:text-[#0055FF] transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-zinc-900 mb-4">Company</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.path}>
                  <Link 
                    to={link.path}
                    className="text-zinc-600 hover:text-[#0055FF] transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-zinc-900 mb-4">Support</h4>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.path}>
                  <Link 
                    to={link.path}
                    className="text-zinc-600 hover:text-[#0055FF] transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Contact Info */}
        <div className="mt-12 pt-8 border-t border-zinc-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row gap-6">
              <a 
                href="mailto:hello@offbeatpackers.com"
                className="flex items-center gap-2 text-zinc-600 hover:text-[#0055FF] transition-colors"
              >
                <Mail className="w-5 h-5" strokeWidth={1.5} />
                hello@offbeatpackers.com
              </a>
              <span className="flex items-center gap-2 text-zinc-600">
                <MapPin className="w-5 h-5" strokeWidth={1.5} />
                Multiple locations across India
              </span>
            </div>
            <a 
              href="tel:+919876543210"
              className="flex items-center gap-2 text-zinc-600 hover:text-[#0055FF] transition-colors"
            >
              <Phone className="w-5 h-5" strokeWidth={1.5} />
              +91 98765 43210
            </a>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-8 border-t border-zinc-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <p className="text-zinc-500 text-sm">
            © {currentYear} Offbeat Packers. All rights reserved.
          </p>
          <p className="text-zinc-500 text-sm">
            Built with love for travelers, by travelers.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
