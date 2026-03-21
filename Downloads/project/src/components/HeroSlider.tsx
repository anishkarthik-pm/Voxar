import React, { useState, useRef } from 'react';
    import { motion } from 'framer-motion';

    const HeroSlider = () => {
      const [sliderPos, setSliderPos] = useState(50);
      const containerRef = useRef<HTMLDivElement>(null);

      const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
        const position = ((x - rect.left) / rect.width) * 100;
        setSliderPos(Math.min(Math.max(position, 0), 100));
      };

      return (
        <section className="relative pt-32 pb-20 overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span className="inline-block px-4 py-1.5 bg-primary/5 text-primary text-sm font-bold rounded-full mb-6">
                REIMAGINE YOUR SANCTUARY
              </span>
              <h1 className="text-5xl md:text-7xl font-serif font-bold text-primary leading-[1.1] mb-8">
                Bathroom Renovation, <br />
                <span className="text-muted-foreground italic">Simplified.</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-10 max-w-lg leading-relaxed">
                Transform your outdated bathroom into a spa-like retreat in just 7 days. Serving Bangalore — starting from ₹10,000.
              </p>
              <div className="flex flex-wrap gap-4">
                <button className="px-8 py-4 bg-primary text-white rounded-full font-bold hover:scale-105 transition-transform shadow-xl shadow-primary/20">
                  Start Free Estimate
                </button>
                <button className="px-8 py-4 bg-white border border-primary/10 text-primary rounded-full font-bold hover:bg-primary/5 transition-colors">
                  View Portfolio
                </button>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative aspect-[4/5] md:aspect-square rounded-3xl overflow-hidden shadow-2xl cursor-ew-resize group"
              ref={containerRef}
              onMouseMove={handleMove}
              onTouchMove={handleMove}
            >
              {/* After Image */}
              <img 
                src="https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=1200" 
                alt="Modern Bathroom After"
                className="absolute inset-0 w-full h-full object-cover"
              />
              
              {/* Before Image (Clipped) */}
              <div 
                className="absolute inset-0 w-full h-full overflow-hidden border-r-2 border-white z-10"
                style={{ width: `${sliderPos}%` }}
              >
                <img
                  src="https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=1200"
                  alt="Old Bathroom Before"
                  className="absolute inset-0 w-[100vw] h-full object-cover grayscale brightness-75"
                  style={{ width: containerRef.current?.offsetWidth }}
                />
              </div>

              {/* Slider Handle */}
              <div 
                className="absolute top-0 bottom-0 w-1 bg-white z-20 pointer-events-none"
                style={{ left: `${sliderPos}%` }}
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-xl flex items-center justify-center">
                  <div className="flex gap-1">
                    <div className="w-1 h-4 bg-primary/20 rounded-full" />
                    <div className="w-1 h-4 bg-primary/20 rounded-full" />
                  </div>
                </div>
              </div>

              <div className="absolute bottom-6 left-6 z-30 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full text-white text-xs font-bold uppercase tracking-widest border border-white/30">
                Before
              </div>
              <div className="absolute bottom-6 right-6 z-30 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full text-white text-xs font-bold uppercase tracking-widest border border-white/30">
                After
              </div>
            </motion.div>
          </div>

          {/* Social proof strip */}
          <div className="max-w-7xl mx-auto px-6 mt-14">
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-4 sm:gap-8 py-6 border-t border-b border-primary/8">
              <div className="flex items-center gap-2">
                <span className="text-2xl sm:text-3xl font-serif font-bold text-primary">100+</span>
                <span className="text-xs sm:text-sm text-muted-foreground leading-tight">Bathrooms<br/>renovated</span>
              </div>
              <div className="w-px h-8 bg-primary/10 hidden sm:block" />
              <div className="flex items-center gap-2">
                <span className="text-2xl sm:text-3xl font-serif font-bold text-primary">4.8★</span>
                <span className="text-xs sm:text-sm text-muted-foreground leading-tight">Average<br/>rating</span>
              </div>
              <div className="w-px h-8 bg-primary/10 hidden sm:block" />
              <div className="flex items-center gap-2">
                <span className="text-2xl sm:text-3xl font-serif font-bold text-primary">5</span>
                <span className="text-xs sm:text-sm text-muted-foreground leading-tight">Day avg.<br/>delivery</span>
              </div>
              <div className="w-px h-8 bg-primary/10 hidden sm:block" />
              <div className="flex items-center gap-2">
                <span className="text-2xl sm:text-3xl font-serif font-bold text-primary">📍</span>
                <span className="text-xs sm:text-sm text-muted-foreground leading-tight">Serving<br/>Bangalore</span>
              </div>
            </div>
          </div>
        </section>
      );
    };

    export default HeroSlider;