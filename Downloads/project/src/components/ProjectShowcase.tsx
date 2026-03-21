import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

const ProjectShowcase = () => {
  const projects = [
    { title: 'The Minimalist Suite', price: '₹55K', location: 'Koramangala · 5 days', img: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=600', tag: 'Modern' },
    { title: 'Classic Marble Haven', price: '₹1.8L', location: 'HSR Layout · 7 days', img: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&q=80&w=600', tag: 'Luxury' },
    { title: 'Urban Industrial Bath', price: '₹32K', location: 'Indiranagar · 4 days', img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600', tag: 'Industrial' },
  ];

  return (
    <section id="projects" className="py-24 bg-secondary/20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-wrap justify-between items-end mb-10 md:mb-16 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary mb-2 md:mb-4">Executed Projects</h2>
            <p className="text-muted-foreground">Real homes, real transformations.</p>
          </div>
          <Link to="/gallery" className="text-primary font-bold flex items-center gap-2 hover:underline group text-sm md:text-base">
            View All <ExternalLink size={16} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {projects.map((p, i) => (
            <motion.div 
              key={p.title}
              whileHover={{ y: -10 }}
              className="bg-white rounded-[2rem] overflow-hidden shadow-xl shadow-primary/5 group"
            >
              <div className="relative h-72 overflow-hidden">
                <img src={p.img} alt={p.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                  {p.tag}
                </div>
              </div>
              <div className="p-8">
                <h4 className="text-xl font-bold mb-1">{p.title}</h4>
                <p className="text-xs text-muted-foreground mb-3">📍 {p.location}</p>
                <div className="flex justify-between items-center">
                  <span className="text-primary font-serif font-bold text-lg">{p.price}</span>
                  <span className="text-xs text-muted-foreground">All inclusive</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectShowcase;