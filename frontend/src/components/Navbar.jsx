import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, User, LogOut, Compass, MapPin, BookOpen, Heart, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Button } from './ui/button';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const { user, logout } = useAuth();
  const location = useLocation();

  const isHome = location.pathname === '/';

  const navLinks = [
    { name: 'Destinations', path: '/destinations', icon: MapPin },
    { name: 'Experiences', path: '/experiences', icon: Compass },
    { name: 'Stories', path: '/stories', icon: BookOpen },
    { name: 'About', path: '/about', icon: Info },
  ];

  const openAuth = (mode) => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isHome ? 'bg-white/90 nav-blur' : 'bg-white shadow-sm'
      }`}>
        <div className="container-main">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link 
              to="/" 
              className="flex items-center gap-3 group"
              data-testid="logo-link"
            >
              <div className="w-10 h-10 bg-[#0055FF] rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
                <Compass className="w-6 h-6 text-white" strokeWidth={1.5} />
              </div>
              <span className="font-bold text-xl tracking-tight text-zinc-900">
                Offbeat<span className="text-[#0055FF]">Packers</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  data-testid={`nav-${link.name.toLowerCase()}`}
                  className={`text-base font-medium transition-colors hover:text-[#0055FF] ${
                    location.pathname === link.path ? 'text-[#0055FF]' : 'text-zinc-600'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            {/* Auth Buttons */}
            <div className="hidden md:flex items-center gap-4">
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      className="flex items-center gap-2 hover:bg-zinc-100 rounded-full px-4"
                      data-testid="user-menu-trigger"
                    >
                      <div className="w-8 h-8 bg-[#0055FF] rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-medium">
                          {user.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <span className="text-zinc-900 font-medium">{user.name.split(' ')[0]}</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem className="cursor-pointer">
                      <User className="w-4 h-4 mr-2" />
                      My Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer">
                      <Heart className="w-4 h-4 mr-2" />
                      My Bookings
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={logout} 
                      className="cursor-pointer text-red-600"
                      data-testid="logout-btn"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    onClick={() => openAuth('login')}
                    className="text-zinc-900 font-medium hover:bg-zinc-100 rounded-full px-6"
                    data-testid="login-btn"
                  >
                    Sign In
                  </Button>
                  <Button
                    onClick={() => openAuth('register')}
                    className="bg-[#0055FF] hover:bg-[#0044CC] text-white rounded-full px-6"
                    data-testid="register-btn"
                  >
                    Join Now
                  </Button>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 hover:bg-zinc-100 rounded-xl transition-colors"
              data-testid="mobile-menu-btn"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden bg-white border-t border-zinc-100 animate-fade-in">
            <div className="container-main py-4 space-y-2">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
                      location.pathname === link.path 
                        ? 'bg-[#0055FF]/10 text-[#0055FF]' 
                        : 'text-zinc-600 hover:bg-zinc-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" strokeWidth={1.5} />
                    <span className="font-medium">{link.name}</span>
                  </Link>
                );
              })}
              
              <div className="pt-4 border-t border-zinc-100 space-y-2">
                {user ? (
                  <>
                    <div className="flex items-center gap-3 p-3">
                      <div className="w-10 h-10 bg-[#0055FF] rounded-full flex items-center justify-center">
                        <span className="text-white font-medium">
                          {user.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-zinc-900">{user.name}</p>
                        <p className="text-sm text-zinc-500">{user.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        logout();
                        setIsOpen(false);
                      }}
                      className="w-full flex items-center gap-3 p-3 rounded-xl text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-5 h-5" />
                      <span className="font-medium">Sign Out</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        openAuth('login');
                        setIsOpen(false);
                      }}
                      className="w-full p-3 text-center font-medium text-zinc-900 hover:bg-zinc-100 rounded-xl"
                    >
                      Sign In
                    </button>
                    <button
                      onClick={() => {
                        openAuth('register');
                        setIsOpen(false);
                      }}
                      className="w-full p-3 text-center font-medium bg-[#0055FF] text-white hover:bg-[#0044CC] rounded-xl"
                    >
                      Join Now
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)}
        mode={authMode}
        setMode={setAuthMode}
      />
    </>
  );
};

export default Navbar;
