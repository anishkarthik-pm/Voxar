import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, Palette, Box, Layers } from 'lucide-react';
import BookingModal from './BookingModal';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

const Visualizer = () => {
  const [activeLayer, setActiveLayer] = useState('tiles');
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [booked, setBooked] = useState<{ date: Date; time: string } | null>(null);

  const { addItem, clearCart } = useCart();
  const navigate = useNavigate();

  const [selections, setSelections] = useState({
    tiles: 'Artimos White',
    vanity: 'Oak Float',
    fixtures: 'Matte Black',
  });

  const brands = {
    tiles: 'Kajaria',
    vanity: 'Hindware',
    fixtures: 'Jaquar',
  };

  const options = {
    tiles: ['Artimos White', 'Slate Grey', 'Artimos Emerald'],
    vanity: ['Oak Float', 'Navy Gloss', 'White Minimal'],
    fixtures: ['Matte Black', 'Brushed Gold', 'Chrome Series'],
  };

  const calculatePrice = () => {
    let base = 185000;
    if (selections.tiles === 'Artimos Emerald') base += 22000;
    if (selections.fixtures === 'Brushed Gold') base += 18000;
    return (base / 100000).toFixed(2) + 'L';
  };

  const handleBookingConfirm = (date: Date, time: string) => {
    const tileImgs: Record<string, string> = {
      'Artimos White': 'https://images.unsplash.com/photo-1560185007-5f0bb1866cab?auto=format&fit=crop&q=80&w=400',
      'Slate Grey': 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=400',
      'Artimos Emerald': 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&q=80&w=400',
    };
    const vanityImgs: Record<string, string> = {
      'Oak Float': 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&q=80&w=400',
      'Navy Gloss': 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=400',
      'White Minimal': 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=400',
    };
    const fixtureImgs: Record<string, string> = {
      'Matte Black': 'https://images.unsplash.com/photo-1585128719715-46776b56a0d1?auto=format&fit=crop&q=80&w=400',
      'Brushed Gold': 'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&q=80&w=400',
      'Chrome Series': 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&q=80&w=400',
    };
    const tilePrices: Record<string, number> = { 'Artimos White': 18000, 'Slate Grey': 16000, 'Artimos Emerald': 40000 };
    const vanityPrices: Record<string, number> = { 'Oak Float': 41000, 'Navy Gloss': 38000, 'White Minimal': 35000 };
    const fixturePrices: Record<string, number> = { 'Matte Black': 22000, 'Brushed Gold': 40000, 'Chrome Series': 18000 };

    clearCart();
    addItem({ id: 'viz-tiles', name: `${brands.tiles} ${selections.tiles} Tiles`, brand: brands.tiles, price: `₹${tilePrices[selections.tiles].toLocaleString('en-IN')}`, priceNum: tilePrices[selections.tiles], img: tileImgs[selections.tiles] });
    addItem({ id: 'viz-vanity', name: `${brands.vanity} ${selections.vanity} Vanity`, brand: brands.vanity, price: `₹${vanityPrices[selections.vanity].toLocaleString('en-IN')}`, priceNum: vanityPrices[selections.vanity], img: vanityImgs[selections.vanity] });
    addItem({ id: 'viz-fixtures', name: `${brands.fixtures} ${selections.fixtures} Fixtures`, brand: brands.fixtures, price: `₹${fixturePrices[selections.fixtures].toLocaleString('en-IN')}`, priceNum: fixturePrices[selections.fixtures], img: fixtureImgs[selections.fixtures] });
    setBooked({ date, time });
    setIsBookingOpen(false);
    navigate('/cart');
  };

  return (
    <section id="visualizer" className="py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <span className="text-primary font-bold tracking-widest text-xs uppercase mb-3 block">Interactive Experience</span>
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-primary">3D Design Studio</h2>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Visualizer image */}
          <div className="lg:col-span-8 relative rounded-[2.5rem] overflow-hidden shadow-2xl bg-slate-100" style={{ minHeight: '480px' }}>
            <img
              src="https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&q=80&w=1200"
              alt="Bathroom Visualizer"
              className="w-full h-full object-cover transition-all duration-700"
              style={{ filter: selections.tiles === 'Slate Grey' ? 'grayscale(0.5) contrast(1.1)' : 'none', position: 'absolute', inset: 0 }}
            />

            {/* Hotspots */}
            <motion.button
              whileHover={{ scale: 1.2 }}
              className="absolute top-1/3 left-1/2 w-8 h-8 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center shadow-lg border border-white z-10"
              onClick={() => setActiveLayer('tiles')}
            >
              <div className="w-2 h-2 bg-primary rounded-full animate-ping" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.2 }}
              className="absolute bottom-1/4 left-1/3 w-8 h-8 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center shadow-lg border border-white z-10"
              onClick={() => setActiveLayer('vanity')}
            >
              <div className="w-2 h-2 bg-primary rounded-full animate-ping" />
            </motion.button>

            <div className="absolute bottom-8 left-8 right-8 flex justify-between items-center z-10">
              <div className="bg-black/40 backdrop-blur-md px-4 py-2 rounded-full text-white text-xs flex items-center gap-2">
                <Eye size={14} /> Real-time Render Active
              </div>
              <button className="bg-white text-primary px-6 py-2 rounded-full text-sm font-bold shadow-xl hover:scale-105 transition-transform flex items-center gap-2">
                <Box size={16} /> View in AR
              </button>
            </div>
          </div>

          {/* Right: Controls — same height as left via flex */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            {/* Estimated cost */}
            <div className="bg-primary/5 px-6 py-4 rounded-2xl border border-primary/10">
              <span className="text-sm text-muted-foreground block">Estimated Cost</span>
              <span className="text-3xl font-bold text-primary">₹{calculatePrice()}</span>
            </div>

            {/* Customisation */}
            <div className="bg-white border border-border rounded-3xl p-6 shadow-sm flex-1">
              <h3 className="font-bold mb-1 flex items-center gap-2"><Palette size={18} className="text-primary" /> Customisation</h3>

              <div className="space-y-5">
                {Object.entries(options).map(([key, vals]) => (
                  <div key={key}>
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1 block">
                      {key} <span className="normal-case font-normal text-primary/50">· {brands[key as keyof typeof brands]}</span>
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {vals.map((v) => (
                        <button
                          key={v}
                          onClick={() => setSelections(prev => ({ ...prev, [key]: v }))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selections[key as keyof typeof selections] === v ? 'bg-primary text-white shadow-md' : 'bg-secondary text-primary hover:bg-primary/10'}`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Book Site Visit */}
            {booked ? (
              <div className="bg-green-50 border border-green-200 rounded-2xl px-5 py-4 text-center">
                <p className="font-bold text-green-700 text-sm">Slot Booked!</p>
                <p className="text-xs text-green-600 mt-0.5">
                  {booked.date.toDateString()} · {booked.time}
                </p>
              </div>
            ) : (
              <button
                onClick={() => setIsBookingOpen(true)}
                className="w-full bg-primary text-white py-4 rounded-2xl font-bold shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform"
              >
                Book Site Visit
              </button>
            )}
          </div>
        </div>
      </div>

      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        onConfirm={handleBookingConfirm}
      />
    </section>
  );
};

export default Visualizer;
