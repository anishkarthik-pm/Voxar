import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Menu, X, Droplets, ShoppingCart, UserCircle2 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { totalItems } = useCart();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Estimate', href: '/#estimate' },
    { name: 'Visualizer', href: '/#visualizer' },
    { name: 'Consultation', href: '/#consultation' },
    { name: 'Gallery', href: '/#projects' },
    { name: 'Catalogue', href: '/#catalogue' },
  ];

  const handleLinkClick = (href: string) => {
    setIsMobileMenuOpen(false);
    if (href.startsWith('/#') && location.pathname === '/') {
      const id = href.split('#')[1];
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white/70 backdrop-blur-lg border-b border-white/20 py-3' : 'bg-transparent py-6'}`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white group-hover:rotate-12 transition-transform">
            <Droplets size={24} />
          </div>
          <span className="text-2xl font-serif font-bold tracking-tight text-primary">Bathscape</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              to={link.href} 
              onClick={() => handleLinkClick(link.href)}
              className={`text-sm font-medium transition-colors relative group ${location.pathname === link.href ? 'text-primary' : 'text-primary/80 hover:text-primary'}`}
            >
              {link.name}
              <span className={`absolute -bottom-1 left-0 h-0.5 bg-primary transition-all ${location.pathname === link.href ? 'w-full' : 'w-0 group-hover:w-full'}`} />
            </Link>
          ))}
          <Link to="/profile" className="p-2 hover:bg-primary/5 rounded-full transition-colors">
            <UserCircle2 size={20} />
          </Link>
          <Link to="/cart" className="p-2 hover:bg-primary/5 rounded-full transition-colors relative">
            <ShoppingCart size={20} />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>
          <Link to="/#estimate" onClick={() => handleLinkClick('/#estimate')} className="bg-primary text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:scale-105 transition-transform shadow-lg shadow-primary/20">
            Get Started
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden text-primary" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-full left-0 right-0 bg-white border-b border-border p-6 flex flex-col gap-4 md:hidden shadow-xl"
        >
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              className="text-base font-medium text-primary py-1"
              onClick={() => handleLinkClick(link.href)}
            >
              {link.name}
            </Link>
          ))}
          <div className="flex gap-3 pt-1 border-t border-border">
            <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)} className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-primary/20 text-primary font-bold text-sm">
              <UserCircle2 size={16} /> Profile
            </Link>
            <Link to="/cart" onClick={() => setIsMobileMenuOpen(false)} className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-primary/20 text-primary font-bold text-sm relative">
              <ShoppingCart size={16} />
              Cart
              {totalItems > 0 && <span className="absolute top-2 right-2 w-4 h-4 bg-destructive text-white text-[9px] font-bold rounded-full flex items-center justify-center">{totalItems}</span>}
            </Link>
          </div>
          <Link
            to="/#estimate"
            onClick={() => handleLinkClick('/#estimate')}
            className="w-full bg-primary text-white py-3.5 rounded-xl font-bold text-center text-sm"
          >
            Get Free Estimate
          </Link>
        </motion.div>
      )}
    </nav>
  );
};

export default Navbar;