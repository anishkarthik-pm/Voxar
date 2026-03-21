import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, ArrowRight, Upload, ListChecks, MessageCircle, Minus, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BookingModal from './BookingModal';
import { useCart } from '../context/CartContext';

const TIER_SKUS = {
  essential: [
    { id: 'ess-tiles', name: 'Kajaria Floor Tiles (Standard)', brand: 'Kajaria', price: '₹8,000', priceNum: 8000, img: 'https://images.unsplash.com/photo-1560185007-5f0bb1866cab?auto=format&fit=crop&q=80&w=400' },
    { id: 'ess-waterproof', name: 'Wall Waterproofing Treatment', brand: 'Asian Paints', price: '₹6,000', priceNum: 6000, img: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&q=80&w=400' },
    { id: 'ess-fixtures', name: 'Cera Basic Fixtures Set', brand: 'Cera', price: '₹12,000', priceNum: 12000, img: 'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&q=80&w=400' },
    { id: 'ess-exhaust', name: 'Premium Exhaust Fan', brand: 'Crompton', price: '₹2,500', priceNum: 2500, img: 'https://images.unsplash.com/photo-1585128719715-46776b56a0d1?auto=format&fit=crop&q=80&w=400' },
  ],
  standard: [
    { id: 'std-tiles', name: 'Somany Premium Wall Tiles', brand: 'Somany', price: '₹18,000', priceNum: 18000, img: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&q=80&w=400' },
    { id: 'std-shower', name: 'Jaquar Maze Shower Set', brand: 'Jaquar', price: '₹14,500', priceNum: 14500, img: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&q=80&w=400' },
    { id: 'std-vanity', name: 'Hindware Floating Oak Vanity', brand: 'Hindware', price: '₹41,000', priceNum: 41000, img: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&q=80&w=400' },
    { id: 'std-mirror', name: 'Cera Smart LED Mirror', brand: 'Cera', price: '₹15,000', priceNum: 15000, img: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=400' },
  ],
  premium: [
    { id: 'prm-tiles', name: 'Italian Marble Tiles (Morbi)', brand: 'Italian Import', price: '₹55,000', priceNum: 55000, img: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=400' },
    { id: 'prm-shower', name: 'Jaquar Rain Shower System', brand: 'Jaquar', price: '₹35,000', priceNum: 35000, img: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&q=80&w=400' },
    { id: 'prm-vanity', name: 'Designer Floating Vanity', brand: 'Hindware', price: '₹65,000', priceNum: 65000, img: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&q=80&w=400' },
    { id: 'prm-mirror', name: 'Cera Smart LED Mirror', brand: 'Cera', price: '₹20,500', priceNum: 20500, img: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=400' },
    { id: 'prm-lighting', name: 'Smart Lighting Kit', brand: 'Philips Hue', price: '₹18,000', priceNum: 18000, img: 'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&q=80&w=400' },
  ],
};

const EstimateWizard = () => {
  const navigate = useNavigate();
  const { addItem, clearCart } = useCart();
  const [step, setStep] = useState(1);
  const [sizeCounts, setSizeCounts] = useState({ small: 0, medium: 0, large: 0 });
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [scope, setScope] = useState<string[]>(['tiles', 'fixtures', 'waterproofing']);
  const [selectedTier, setSelectedTier] = useState('');
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [booked, setBooked] = useState<{ date: Date; time: string } | null>(null);

  const nextStep = () => setStep(s => s + 1);
  const sqft = length && width ? parseFloat(length) * parseFloat(width) : 0;
  const totalSizeCount = sizeCounts.small + sizeCounts.medium + sizeCounts.large;
  const bathroomCount = totalSizeCount;
  const sizeComplete = totalSizeCount > 0;

  const adjustSize = (size: keyof typeof sizeCounts, delta: number) => {
    setSizeCounts(prev => ({ ...prev, [size]: Math.max(0, prev[size] + delta) }));
  };

  // Add detected size from manual L×W input
  const handleAddDimension = () => {
    const l = parseFloat(length);
    const w = parseFloat(width);
    if (l > 0 && w > 0) {
      const area = l * w;
      const detected = area < 40 ? 'small' : area <= 65 ? 'medium' : 'large';
      setSizeCounts(prev => ({ ...prev, [detected]: prev[detected] + 1 }));
      setLength('');
      setWidth('');
    }
  };

  const sizes = [
    { id: 'small' as const, label: 'Small', sub: '<40 sqft', example: 'e.g., 5×7', icon: '🚿' },
    { id: 'medium' as const, label: 'Medium', sub: '40–65 sqft', example: 'e.g., 7×8', icon: '🛁' },
    { id: 'large' as const, label: 'Large', sub: '65+ sqft', example: 'e.g., 9×8', icon: '✨' },
  ];

  const scopeOptions = [
    { id: 'gut', label: 'Full gut renovation', icon: '🔨' },
    { id: 'tiles', label: 'Tile replacement', icon: '🪨' },
    { id: 'plumbing', label: 'Plumbing work', icon: '🔧' },
    { id: 'fixtures', label: 'Fixtures & fittings', icon: '🚿' },
    { id: 'waterproofing', label: 'Waterproofing', icon: '💧' },
    { id: 'accessibility', label: 'Accessibility upgrades', icon: '♿' },
  ];

  const tiers = [
    {
      id: 'essential',
      name: 'Essential',
      range: '₹10K – ₹60K',
      img: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=600',
      features: ['Standard Kajaria tiles', 'Basic Cera fixtures', 'Fresh waterproofing', '5–7 day delivery'],
      color: 'border-primary/10',
    },
    {
      id: 'standard',
      name: 'Standard',
      range: '₹60K – ₹1.2L',
      img: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&q=80&w=600',
      features: ['Premium Somany tiles', 'Jaquar branded fixtures', 'New Hindware vanity', '5–7 day delivery'],
      color: 'border-primary',
      popular: true,
    },
    {
      id: 'premium',
      name: 'Premium',
      range: '₹1.2L – ₹2L',
      img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600',
      features: ['Italian marble / Morbi tiles', 'Jaquar smart fixtures', 'Rain shower + smart lighting', '5–7 day delivery'],
      color: 'border-primary/10',
    },
  ];

  const toggleScope = (id: string) => {
    setScope(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  const whatsappMsg = (tier: string) => encodeURIComponent(
    `Hi! I'm interested in the ${tier} package for ${bathroomCount} bathroom(s) in Bangalore. Please send me the full quote.`
  );

  const SizeCounter = ({ size }: { size: typeof sizes[0] }) => {
    const count = sizeCounts[size.id];
    return (
      <div className={`p-3 md:p-5 rounded-2xl border-2 transition-all ${count > 0 ? 'border-primary bg-primary/5' : 'border-primary/5 bg-white'}`}>
        <div className="flex items-start justify-between mb-1">
          <div>
            <span className="text-xl block mb-0.5">{size.icon}</span>
            <h4 className="font-bold text-sm">{size.label}</h4>
            <p className="text-xs text-muted-foreground">{size.sub}</p>
            <p className="text-xs text-muted-foreground">{size.example}</p>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <button
              onClick={() => adjustSize(size.id, -1)}
              disabled={count === 0}
              className="w-7 h-7 rounded-full bg-white border border-primary/20 flex items-center justify-center hover:bg-primary/10 disabled:opacity-30 transition-all"
            >
              <Minus size={12} />
            </button>
            <span className={`w-6 text-center font-bold text-sm ${count > 0 ? 'text-primary' : 'text-muted-foreground'}`}>{count}</span>
            <button
              onClick={() => adjustSize(size.id, 1)}
              className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/80 transition-all"
            >
              <Plus size={12} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section id="estimate" className="py-24 bg-secondary/30">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-serif font-bold text-primary mb-4">Get Your Free AI Estimate</h2>
          <p className="text-muted-foreground">Renovations starting from ₹10,000 · Done in 7 days</p>
        </div>

        <div className="bg-white/60 backdrop-blur-xl border border-white/40 rounded-[2rem] p-8 md:p-12 shadow-2xl shadow-primary/5">
          {/* Progress Bar */}
          <div className="flex justify-between mb-12 relative">
            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-primary/10 -translate-y-1/2 z-0" />
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`w-10 h-10 rounded-full flex items-center justify-center z-10 transition-colors duration-500 ${step >= i ? 'bg-primary text-white' : 'bg-white border-2 border-primary/10 text-primary/30'}`}
              >
                {step > i ? <CheckCircle2 size={20} /> : i}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {/* STEP 1: Bathroom count + size distribution */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
                <div>
                  <h3 className="text-2xl font-bold mb-1">Bathrooms to Renovate</h3>
                  <p className="text-sm text-muted-foreground">Select size for each bathroom — add as many as needed</p>
                </div>

                {/* Size distribution */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-bold text-muted-foreground">Select bathroom sizes</p>
                    {totalSizeCount > 0 && (
                      <p className="text-xs font-bold text-primary">
                        {totalSizeCount} {totalSizeCount === 1 ? 'bathroom' : 'bathrooms'} selected ✓
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2 md:gap-4">
                    {sizes.map(s => <SizeCounter key={s.id} size={s} />)}
                  </div>
                </div>

                {/* Manual dimension input — auto-adds to detected size category */}
                <div className="bg-primary/5 rounded-2xl p-5">
                  <p className="text-sm font-bold text-primary mb-3">Add bathroom by dimensions (auto-detects size)</p>
                  {/* Mobile: 2 rows | md+: single row */}
                  <div className="space-y-2 md:space-y-0 md:flex md:items-end md:gap-2">
                    {/* Row 1: Length × Width */}
                    <div className="flex items-end gap-2 flex-1">
                      <div className="flex-1">
                        <label className="text-xs text-muted-foreground mb-1 block">Length (ft)</label>
                        <input
                          type="number" placeholder="e.g. 7" value={length}
                          onChange={e => setLength(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && handleAddDimension()}
                          className="w-full px-3 py-3 bg-white rounded-xl border border-primary/10 focus:ring-2 focus:ring-primary/20 outline-none font-bold"
                        />
                      </div>
                      <span className="text-lg text-muted-foreground pb-3">×</span>
                      <div className="flex-1">
                        <label className="text-xs text-muted-foreground mb-1 block">Width (ft)</label>
                        <input
                          type="number" placeholder="e.g. 5" value={width}
                          onChange={e => setWidth(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && handleAddDimension()}
                          className="w-full px-3 py-3 bg-white rounded-xl border border-primary/10 focus:ring-2 focus:ring-primary/20 outline-none font-bold"
                        />
                      </div>
                    </div>
                    {/* Row 2: = Area → */}
                    <div className="flex items-end gap-2">
                      <span className="text-lg text-muted-foreground pb-3 hidden md:block">=</span>
                      <div className="flex-1 md:w-28">
                        <label className="text-xs text-muted-foreground mb-1 block">= Area</label>
                        <div className="px-3 py-3 bg-white rounded-xl border border-primary/10 font-bold text-primary text-sm whitespace-nowrap">
                          {sqft > 0 ? `${sqft} sqft` : '— sqft'}
                        </div>
                      </div>
                      <button
                        onClick={handleAddDimension}
                        disabled={!(parseFloat(length) > 0 && parseFloat(width) > 0)}
                        className="w-11 h-11 bg-primary text-white rounded-xl flex items-center justify-center hover:bg-primary/80 disabled:opacity-30 transition-all flex-shrink-0"
                      >
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  onClick={nextStep}
                  disabled={!sizeComplete}
                  className="w-full bg-primary text-white py-4 rounded-2xl font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.01] transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
                >
                  Next: Scope of Work <ArrowRight size={18} />
                </button>
              </motion.div>
            )}

            {/* STEP 2: Scope */}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                <div className="flex items-center gap-3">
                  <ListChecks className="text-primary" />
                  <h3 className="text-2xl font-bold">Scope of Work</h3>
                </div>

                <div className="border-2 border-dashed border-primary/20 rounded-2xl p-6 text-center cursor-pointer hover:bg-primary/5 transition-colors group">
                  <Upload size={32} className="mx-auto mb-3 text-primary/30 group-hover:text-primary/50 transition-colors" />
                  <p className="font-bold text-sm text-primary/60">Upload bathroom photo (optional)</p>
                  <p className="text-xs text-muted-foreground mt-1">AI will auto-recommend scope of work</p>
                  <span className="inline-block mt-2 px-3 py-1 bg-primary/5 rounded-full text-xs text-primary font-bold">Optional — or select manually below</span>
                </div>

                <p className="text-sm font-bold text-muted-foreground">Or select manually:</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {scopeOptions.map((opt) => {
                    const selected = scope.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        onClick={() => toggleScope(opt.id)}
                        className={`p-4 rounded-2xl border-2 text-left transition-all flex items-start gap-3 ${selected ? 'border-primary bg-primary/5' : 'border-primary/5 bg-white hover:border-primary/20'}`}
                      >
                        <span className="text-xl">{opt.icon}</span>
                        <div>
                          <span className="font-medium text-sm leading-tight">{opt.label}</span>
                          {selected && <CheckCircle2 size={12} className="text-primary mt-1" />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={nextStep}
                  className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:scale-[1.01] transition-transform flex items-center justify-center gap-2 shadow-xl shadow-primary/20"
                >
                  See Price Packages <ArrowRight size={18} />
                </button>
              </motion.div>
            )}

            {/* STEP 3: 3 renovation tiers + booking */}
            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold mb-1">Choose Your Package</h3>
                  <p className="text-muted-foreground text-sm">
                    {bathroomCount} bathroom{bathroomCount > 1 ? 's' : ''} · {scope.length} scope items · 5–7 day delivery
                  </p>
                </div>

                <div className="grid md:grid-cols-3 gap-5 mb-8">
                  {tiers.map((tier) => (
                    <div
                      key={tier.id}
                      onClick={() => setSelectedTier(tier.id)}
                      className={`relative rounded-2xl border-2 overflow-hidden cursor-pointer transition-all hover:-translate-y-1 ${selectedTier === tier.id ? 'border-primary shadow-xl' : tier.color} ${tier.popular && selectedTier !== tier.id ? 'border-primary/40' : ''}`}
                    >
                      {tier.popular && (
                        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 bg-primary text-white px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest">
                          Most Popular
                        </div>
                      )}
                      <div className="relative h-36 overflow-hidden">
                        <img src={tier.img} alt={tier.name} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                        <div className="absolute bottom-3 left-3 text-white">
                          <p className="text-xs font-bold opacity-80">{tier.name}</p>
                          <p className="text-lg font-serif font-bold">{tier.range}</p>
                        </div>
                        {selectedTier === tier.id && (
                          <div className="absolute top-3 right-3 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                            <CheckCircle2 size={14} className="text-white" />
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <ul className="space-y-1.5">
                          {tier.features.map(f => (
                            <li key={f} className="text-xs text-muted-foreground flex items-start gap-2">
                              <CheckCircle2 size={12} className="text-primary mt-0.5 flex-shrink-0" /> {f}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <a
                    href={`https://wa.me/918000000000?text=${whatsappMsg(selectedTier || 'Standard')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 py-4 rounded-2xl font-bold bg-[#25D366] text-white hover:scale-[1.01] transition-transform"
                  >
                    <MessageCircle size={20} /> Send Quote via WhatsApp
                  </a>
                  {booked ? (
                    <div className="flex items-center justify-center gap-2 py-4 rounded-2xl font-bold bg-green-50 text-green-700 border-2 border-green-200">
                      <CheckCircle2 size={20} />
                      Slot Booked · {booked.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} at {booked.time}
                    </div>
                  ) : (
                    <button
                      onClick={() => setIsBookingOpen(true)}
                      className="flex items-center justify-center gap-2 py-4 rounded-2xl font-bold bg-primary text-white hover:scale-[1.01] transition-transform shadow-xl shadow-primary/20"
                    >
                      Book Site Visit <ArrowRight size={18} />
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        onConfirm={(date, time) => {
          const tier = (selectedTier as keyof typeof TIER_SKUS) || 'standard';
          const skus = TIER_SKUS[tier] || TIER_SKUS.standard;
          clearCart();
          skus.forEach(sku => addItem(sku));
          setBooked({ date, time });
          setIsBookingOpen(false);
          navigate('/cart');
        }}
      />
    </section>
  );
};

export default EstimateWizard;
