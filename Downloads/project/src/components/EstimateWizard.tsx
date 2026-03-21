import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, ArrowRight, Ruler, Upload, ListChecks, MessageCircle, Minus, Plus, Bath } from 'lucide-react';
import BookingModal from './BookingModal';

const EstimateWizard = () => {
  const [step, setStep] = useState(1);
  const [bathroomCount, setBathroomCount] = useState(1);
  const [sizeCounts, setSizeCounts] = useState({ small: 0, medium: 1, large: 0 });
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [scope, setScope] = useState<string[]>(['tiles', 'fixtures', 'waterproofing']);
  const [selectedTier, setSelectedTier] = useState('');
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [booked, setBooked] = useState<{ date: Date; time: string } | null>(null);

  const nextStep = () => setStep(s => s + 1);
  const sqft = length && width ? parseFloat(length) * parseFloat(width) : 0;
  const autoSize = sqft < 40 ? 'small' : sqft <= 65 ? 'medium' : 'large';
  const totalSizeCount = sizeCounts.small + sizeCounts.medium + sizeCounts.large;
  const sizeComplete = totalSizeCount === bathroomCount;

  const adjustBathroomCount = (delta: number) => {
    const next = Math.min(5, Math.max(1, bathroomCount + delta));
    setBathroomCount(next);
    // Reset size counts when bathroom count changes
    setSizeCounts({ small: 0, medium: next, large: 0 });
  };

  const adjustSize = (size: keyof typeof sizeCounts, delta: number) => {
    setSizeCounts(prev => {
      const newVal = Math.max(0, prev[size] + delta);
      const othersTotal = Object.entries(prev)
        .filter(([k]) => k !== size)
        .reduce((s, [, v]) => s + (v as number), 0);
      if (newVal + othersTotal > bathroomCount) return prev;
      return { ...prev, [size]: newVal };
    });
  };

  // Auto-update size when single bathroom and manual input
  const handleDimInput = (field: 'length' | 'width', val: string) => {
    if (field === 'length') setLength(val);
    else setWidth(val);
    if (bathroomCount === 1) {
      const l = field === 'length' ? parseFloat(val) : parseFloat(length);
      const w = field === 'width' ? parseFloat(val) : parseFloat(width);
      if (l && w) {
        const area = l * w;
        const detected = area < 40 ? 'small' : area <= 65 ? 'medium' : 'large';
        setSizeCounts({ small: detected === 'small' ? 1 : 0, medium: detected === 'medium' ? 1 : 0, large: detected === 'large' ? 1 : 0 });
      }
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
    const isAutoDetected = bathroomCount === 1 && sqft > 0 && autoSize === size.id;
    return (
      <div className={`p-5 rounded-2xl border-2 transition-all ${count > 0 ? 'border-primary bg-primary/5' : 'border-primary/5 bg-white'}`}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <span className="text-2xl block mb-1">{size.icon}</span>
            <h4 className="font-bold text-sm">{size.label}</h4>
            <p className="text-xs text-muted-foreground">{size.sub}</p>
            <p className="text-xs text-muted-foreground">{size.example}</p>
            {isAutoDetected && <span className="text-[10px] text-primary font-bold mt-1 block">← auto-detected</span>}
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
              disabled={totalSizeCount >= bathroomCount}
              className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/80 disabled:opacity-30 transition-all"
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
                <div className="flex items-center gap-3">
                  <Bath className="text-primary" />
                  <h3 className="text-2xl font-bold">Bathrooms to Renovate</h3>
                </div>

                {/* Bathroom count stepper */}
                <div className="bg-primary/5 rounded-2xl p-6">
                  <p className="text-sm font-bold text-primary mb-4">How many bathrooms?</p>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => adjustBathroomCount(-1)}
                      disabled={bathroomCount <= 1}
                      className="w-12 h-12 rounded-2xl bg-white border-2 border-primary/20 flex items-center justify-center hover:border-primary disabled:opacity-30 transition-all"
                    >
                      <Minus size={18} />
                    </button>
                    <div className="flex-1 text-center">
                      <span className="text-5xl font-serif font-bold text-primary">{bathroomCount}</span>
                      <p className="text-xs text-muted-foreground mt-1">{bathroomCount === 1 ? 'bathroom' : 'bathrooms'}</p>
                    </div>
                    <button
                      onClick={() => adjustBathroomCount(1)}
                      disabled={bathroomCount >= 5}
                      className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center hover:bg-primary/80 disabled:opacity-30 transition-all"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                </div>

                {/* Size distribution */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-bold text-muted-foreground">Size breakdown</p>
                    <p className={`text-xs font-bold ${sizeComplete ? 'text-green-600' : 'text-amber-600'}`}>
                      {totalSizeCount}/{bathroomCount} assigned {sizeComplete ? '✓' : ''}
                    </p>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    {sizes.map(s => <SizeCounter key={s.id} size={s} />)}
                  </div>
                </div>

                {/* Optional manual dimension input */}
                <div className="bg-primary/5 rounded-2xl p-5">
                  <p className="text-sm font-bold text-primary mb-3">
                    {bathroomCount === 1 ? 'Enter dimensions for auto-detection (optional)' : 'Reference dimensions (optional)'}
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <label className="text-xs text-muted-foreground mb-1 block">Length (ft)</label>
                      <input
                        type="number"
                        placeholder="e.g. 7"
                        value={length}
                        onChange={e => handleDimInput('length', e.target.value)}
                        className="w-full px-4 py-3 bg-white rounded-xl border border-primary/10 focus:ring-2 focus:ring-primary/20 outline-none font-bold"
                      />
                    </div>
                    <span className="text-xl text-muted-foreground mt-4">×</span>
                    <div className="flex-1">
                      <label className="text-xs text-muted-foreground mb-1 block">Width (ft)</label>
                      <input
                        type="number"
                        placeholder="e.g. 5"
                        value={width}
                        onChange={e => handleDimInput('width', e.target.value)}
                        className="w-full px-4 py-3 bg-white rounded-xl border border-primary/10 focus:ring-2 focus:ring-primary/20 outline-none font-bold"
                      />
                    </div>
                    <div className="flex-1 mt-4">
                      <label className="text-xs text-muted-foreground mb-1 block">Area</label>
                      <div className="px-4 py-3 bg-white rounded-xl border border-primary/10 font-bold text-primary">
                        {sqft > 0 ? `${sqft} sqft` : '— sqft'}
                      </div>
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
                      Book Execution Slot <ArrowRight size={18} />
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
        onConfirm={(date, time) => { setBooked({ date, time }); setIsBookingOpen(false); }}
      />
    </section>
  );
};

export default EstimateWizard;
