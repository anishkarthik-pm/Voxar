import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, ArrowRight, Ruler, Upload, ListChecks, MessageCircle } from 'lucide-react';

const EstimateWizard = () => {
  const [step, setStep] = useState(1);
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [sizeCategory, setSizeCategory] = useState('');
  const [scope, setScope] = useState<string[]>(['tiles', 'fixtures', 'waterproofing']);
  const [selectedTier, setSelectedTier] = useState('');

  const nextStep = () => setStep(s => s + 1);

  const sqft = length && width ? parseFloat(length) * parseFloat(width) : 0;
  const autoSize = sqft < 40 ? 'small' : sqft <= 65 ? 'medium' : 'large';
  const effectiveSize = sizeCategory || (sqft > 0 ? autoSize : '');

  const sizes = [
    { id: 'small', label: 'Small (<40 sqft)', example: 'e.g., 5×7', icon: '🚿' },
    { id: 'medium', label: 'Medium (40–65 sqft)', example: 'e.g., 7×8', icon: '🛁' },
    { id: 'large', label: 'Large (65+ sqft)', example: 'e.g., 9×8', icon: '✨' },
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
    `Hi! I'm interested in the ${tier} package for my ${effectiveSize || 'bathroom'} (${sqft > 0 ? sqft + ' sqft' : ''}) in Bangalore. Please send me the full quote.`
  );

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
            {/* STEP 1: Size + sqft */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
                <div className="flex items-center gap-3">
                  <Ruler className="text-primary" />
                  <h3 className="text-2xl font-bold">Bathroom Size</h3>
                </div>

                {/* sqft input */}
                <div className="bg-primary/5 rounded-2xl p-6">
                  <p className="text-sm font-bold text-primary mb-4">Enter dimensions (in feet)</p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <label className="text-xs text-muted-foreground mb-1 block">Length</label>
                      <input
                        type="number"
                        placeholder="e.g. 7"
                        value={length}
                        onChange={e => setLength(e.target.value)}
                        className="w-full px-4 py-3 bg-white rounded-xl border border-primary/10 focus:ring-2 focus:ring-primary/20 outline-none text-lg font-bold"
                      />
                    </div>
                    <span className="text-2xl text-muted-foreground mt-4">×</span>
                    <div className="flex-1">
                      <label className="text-xs text-muted-foreground mb-1 block">Width</label>
                      <input
                        type="number"
                        placeholder="e.g. 5"
                        value={width}
                        onChange={e => setWidth(e.target.value)}
                        className="w-full px-4 py-3 bg-white rounded-xl border border-primary/10 focus:ring-2 focus:ring-primary/20 outline-none text-lg font-bold"
                      />
                    </div>
                    <div className="flex-1 mt-4">
                      <label className="text-xs text-muted-foreground mb-1 block">Area</label>
                      <div className="px-4 py-3 bg-white rounded-xl border border-primary/10 text-lg font-bold text-primary">
                        {sqft > 0 ? `${sqft} sqft` : '— sqft'}
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground text-center -mt-2">Or select a size category below</p>

                <div className="grid md:grid-cols-3 gap-4">
                  {sizes.map((s) => {
                    const isAuto = sqft > 0 && s.id === autoSize && !sizeCategory;
                    const isSelected = sizeCategory === s.id || isAuto;
                    return (
                      <button
                        key={s.id}
                        onClick={() => setSizeCategory(s.id)}
                        className={`p-6 rounded-2xl border-2 text-left transition-all hover:shadow-lg ${isSelected ? 'border-primary bg-primary/5' : 'border-primary/5 bg-white hover:border-primary/20'}`}
                      >
                        <span className="text-3xl mb-3 block">{s.icon}</span>
                        <h4 className="font-bold text-base mb-0.5">{s.label}</h4>
                        <p className="text-xs text-muted-foreground">{s.example}</p>
                        {isAuto && !sizeCategory && <span className="text-[10px] text-primary font-bold mt-1 block">← auto-detected</span>}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={nextStep}
                  disabled={!effectiveSize}
                  className="w-full bg-primary text-white py-4 rounded-2xl font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.01] transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
                >
                  Next: Scope of Work <ArrowRight size={18} />
                </button>
              </motion.div>
            )}

            {/* STEP 2: Scope (optional photo + manual) */}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                <div className="flex items-center gap-3">
                  <ListChecks className="text-primary" />
                  <h3 className="text-2xl font-bold">Scope of Work</h3>
                </div>

                {/* Optional photo upload */}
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

            {/* STEP 3: 3 renovation tiers with images */}
            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold mb-1">Choose Your Package</h3>
                  <p className="text-muted-foreground text-sm">
                    For a {effectiveSize} bathroom · {scope.length} scope items · 5–7 day delivery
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
                  <a
                    href="#visualizer"
                    className="flex items-center justify-center gap-2 py-4 rounded-2xl font-bold bg-primary text-white hover:scale-[1.01] transition-transform shadow-xl shadow-primary/20"
                  >
                    Book Execution Slot <ArrowRight size={18} />
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default EstimateWizard;
