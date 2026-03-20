import React from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import { ArrowLeft, Droplets, Instagram, Twitter, Facebook, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';

const projects = [
  {
    title: 'The Minimalist Suite',
    price: '₹55K · 5 days',
    before: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&q=60&w=800',
    after: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=800',
    tag: 'Modern'
  },
  {
    title: 'Classic Marble Haven',
    price: '₹1.8L · 7 days',
    before: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&q=60&w=800',
    after: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&q=80&w=800',
    tag: 'Luxury'
  },
  {
    title: 'Urban Industrial Bath',
    price: '₹32K · 4 days',
    before: 'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&q=60&w=800',
    after: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=800',
    tag: 'Industrial'
  },
  {
    title: 'Scandinavian Spa',
    price: '₹78K · 6 days',
    before: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=60&w=800',
    after: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=800',
    tag: 'Nordic'
  },
  {
    title: 'Vintage Charm',
    price: '₹42K · 5 days',
    before: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?auto=format&fit=crop&q=60&w=800',
    after: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=800',
    tag: 'Classic'
  },
  {
    title: 'Modern Loft Bath',
    price: '₹1.1L · 7 days',
    before: 'https://images.unsplash.com/photo-1585128719715-46776b56a0d1?auto=format&fit=crop&q=60&w=800',
    after: 'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&q=80&w=800',
    tag: 'Contemporary'
  },
];

const Gallery = () => {
  return (
    <div className="bg-white min-h-screen">
      <Navbar />
      
      <main className="pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-16">
            <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-primary/60 hover:text-primary transition-colors mb-8 group">
              <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Home
            </Link>
            <h1 className="text-5xl md:text-6xl font-serif font-bold text-primary mb-6">Project Gallery</h1>
            <p className="text-xl text-muted-foreground max-w-2xl leading-relaxed">
              Explore our portfolio of successful transformations. Use the interactive sliders to see the dramatic difference our craftsmanship makes.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
            {projects.map((project, index) => (
              <motion.div
                key={project.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <BeforeAfterSlider 
                  beforeImage={project.before}
                  afterImage={project.after}
                  title={project.title}
                  price={project.price}
                  tag={project.tag}
                />
              </motion.div>
            ))}
          </div>

          <div className="mt-24 p-12 rounded-[3rem] bg-primary text-white text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">Ready for your own transformation?</h2>
              <p className="text-white/70 mb-10 max-w-xl mx-auto">
                Join hundreds of satisfied homeowners who upgraded their lifestyle with Bathscape.
              </p>
              <Link to="/#estimate" className="inline-block px-10 py-4 bg-white text-primary rounded-full font-bold hover:scale-105 transition-transform shadow-xl">
                Get Your Free Estimate
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-secondary/50 pt-24 pb-12 border-t border-border">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white">
                  <Droplets size={24} />
                </div>
                <span className="text-2xl font-serif font-bold tracking-tight text-primary">Bathscape</span>
              </div>
              <p className="text-muted-foreground max-w-sm mb-8 leading-relaxed">
                The future of bathroom renovation. We combine AI technology with master craftsmanship to deliver luxury spaces in record time.
              </p>
              <div className="flex gap-4">
                {[Instagram, Twitter, Facebook, Linkedin].map((Icon, i) => (
                  <a key={i} href="#" className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all shadow-sm">
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-6">Product</h4>
              <ul className="space-y-4 text-sm text-muted-foreground">
                <li><Link to="/#estimate" className="hover:text-primary transition-colors">AI Estimate</Link></li>
                <li><Link to="/#visualizer" className="hover:text-primary transition-colors">3D Visualizer</Link></li>
                <li><Link to="/#catalogue" className="hover:text-primary transition-colors">Catalogue</Link></li>
                <li><Link to="/gallery" className="hover:text-primary transition-colors">Portfolio</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6">Company</h4>
              <ul className="space-y-4 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
            <p>© 2026 Bathscape Renovation Inc. All rights reserved.</p>
            <p>Designed for the modern home.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Gallery;