import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, ArrowLeft, ChevronRight, CheckCircle2, Clock, Star, Droplets } from 'lucide-react';
import { format, addDays, startOfToday, isSameDay } from 'date-fns';
import { useCart } from '../context/CartContext';
import Navbar from '../components/Navbar';

type Step = 'cart' | 'datetime' | 'payment' | 'confirmation' | 'tracking' | 'nps';

const TIME_SLOTS = [
  '9:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '1:00 PM', '2:00 PM',
  '3:00 PM', '4:00 PM', '5:00 PM',
  '6:00 PM', '7:00 PM',
];

const UNAVAILABLE: Record<string, string[]> = {
  '0': ['9:00 AM', '2:00 PM'],
  '2': ['11:00 AM', '3:00 PM'],
  '4': ['10:00 AM', '1:00 PM'],
};

const STEPS: { id: Step; label: string }[] = [
  { id: 'cart', label: 'Cart' },
  { id: 'datetime', label: 'Booking' },
  { id: 'payment', label: 'Payment' },
  { id: 'confirmation', label: 'Confirmed' },
  { id: 'tracking', label: 'Tracking' },
  { id: 'nps', label: 'Review' },
];

const formatINR = (n: number) => {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`;
  return `₹${n}`;
};

const CartPage: React.FC = () => {
  const { items, removeItem, clearCart, totalItems, totalPrice } = useCart();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>('cart');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [npsScore, setNpsScore] = useState<number | null>(null);
  const [npsText, setNpsText] = useState('');
  const [scopeStatus, setScopeStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [designStatus, setDesignStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const orderId = 'BTH-' + Math.random().toString(36).substring(2, 8).toUpperCase();

  const today = startOfToday();
  const dates = Array.from({ length: 14 }, (_, i) => addDays(today, i + 1));
  const dateKey = selectedDate ? String(dates.findIndex(d => isSameDay(d, selectedDate))) : '';
  const unavailable = UNAVAILABLE[dateKey] || [];

  const stepIdx = STEPS.findIndex(s => s.id === step);

  const StepBar = () => (
    <div className="flex items-center gap-1 mb-10 overflow-x-auto pb-1">
      {STEPS.map((s, i) => (
        <React.Fragment key={s.id}>
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${i === stepIdx ? 'bg-primary text-white' : i < stepIdx ? 'bg-primary/15 text-primary' : 'bg-secondary text-muted-foreground'}`}>
            {i < stepIdx && <CheckCircle2 size={12} />}
            {s.label}
          </div>
          {i < STEPS.length - 1 && <div className={`h-0.5 w-6 flex-shrink-0 rounded-full ${i < stepIdx ? 'bg-primary/40' : 'bg-border'}`} />}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="pt-28 pb-24">
        <div className="max-w-2xl mx-auto px-6">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-primary/60 hover:text-primary mb-8 group">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Home
          </Link>

          <StepBar />

          <AnimatePresence mode="wait">
            {/* STEP: CART */}
            {step === 'cart' && (
              <motion.div key="cart" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <h1 className="text-3xl font-serif font-bold text-primary mb-8">Your Cart</h1>
                {items.length === 0 ? (
                  <div className="text-center py-24">
                    <p className="text-muted-foreground mb-6">Your cart is empty.</p>
                    <Link to="/#catalogue" className="px-8 py-3 bg-primary text-white rounded-full font-bold">Browse Catalogue</Link>
                  </div>
                ) : (
                  <>
                    <div className="space-y-4 mb-8">
                      {items.map(item => (
                        <div key={item.id} className="flex gap-4 p-4 bg-secondary/30 rounded-2xl items-center">
                          <img src={item.img} alt={item.name} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-sm truncate">{item.name}</p>
                            {item.brand && <p className="text-xs text-muted-foreground">{item.brand}</p>}
                            <p className="text-primary font-bold mt-1">{item.price}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">×{item.quantity}</span>
                            <button onClick={() => removeItem(item.id)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-red-50 text-red-400 transition-colors">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-border pt-6 mb-8">
                      <div className="flex justify-between text-lg font-bold">
                        <span>Total ({totalItems} items)</span>
                        <span className="text-primary">{formatINR(totalPrice)}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => setStep('datetime')}
                      className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:scale-[1.01] transition-transform shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
                    >
                      Proceed to Booking <ChevronRight size={18} />
                    </button>
                  </>
                )}
              </motion.div>
            )}

            {/* STEP: DATE & TIME */}
            {step === 'datetime' && (
              <motion.div key="datetime" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <h1 className="text-3xl font-serif font-bold text-primary mb-2">Select Slot</h1>
                <p className="text-muted-foreground mb-8">Choose your preferred site visit date and time.</p>

                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Pick a Date</p>
                <div className="flex gap-2 overflow-x-auto pb-2 mb-8">
                  {dates.map((date) => {
                    const isSelected = selectedDate && isSameDay(date, selectedDate);
                    return (
                      <button
                        key={date.toISOString()}
                        onClick={() => { setSelectedDate(date); setSelectedTime(null); }}
                        className={`flex-shrink-0 flex flex-col items-center px-3 py-2.5 rounded-xl transition-all min-w-[54px] ${isSelected ? 'bg-primary text-white shadow-lg' : 'bg-secondary hover:bg-primary/10'}`}
                      >
                        <span className="text-[10px] font-bold uppercase">{format(date, 'EEE')}</span>
                        <span className="text-xl font-bold">{format(date, 'd')}</span>
                        <span className="text-[10px]">{format(date, 'MMM')}</span>
                      </button>
                    );
                  })}
                </div>

                {selectedDate && (
                  <>
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Pick a Time</p>
                    <div className="grid grid-cols-3 gap-2 mb-8">
                      {TIME_SLOTS.map((slot) => {
                        const isUnavailable = unavailable.includes(slot);
                        const isSelected = selectedTime === slot;
                        return (
                          <button
                            key={slot}
                            disabled={isUnavailable}
                            onClick={() => setSelectedTime(slot)}
                            className={`py-3 rounded-xl text-sm font-medium transition-all ${
                              isUnavailable ? 'bg-secondary/30 text-muted-foreground/40 cursor-not-allowed line-through' :
                              isSelected ? 'bg-primary text-white shadow-md' :
                              'bg-secondary hover:bg-primary/10'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                <button
                  onClick={() => selectedDate && selectedTime && setStep('payment')}
                  disabled={!selectedDate || !selectedTime}
                  className="w-full bg-primary text-white py-4 rounded-2xl font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.01] transition-all shadow-xl shadow-primary/20"
                >
                  {selectedDate && selectedTime ? `Continue — ${format(selectedDate, 'MMM d')} at ${selectedTime}` : 'Select a date & time'}
                </button>
              </motion.div>
            )}

            {/* STEP: PAYMENT */}
            {step === 'payment' && (
              <motion.div key="payment" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <h1 className="text-3xl font-serif font-bold text-primary mb-8">Order Summary</h1>

                <div className="bg-secondary/30 rounded-2xl p-6 mb-6 space-y-3">
                  {items.map(item => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{item.name} ×{item.quantity}</span>
                      <span className="font-bold">{item.price}</span>
                    </div>
                  ))}
                  <div className="border-t border-border pt-3 flex justify-between font-bold">
                    <span>Products subtotal</span>
                    <span>{formatINR(totalPrice)}</span>
                  </div>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-6">
                  <div className="flex justify-between items-center mb-1">
                    <p className="font-bold text-amber-900">Site Visit Fee</p>
                    <p className="font-bold text-amber-900">₹500</p>
                  </div>
                  <p className="text-xs text-amber-700">Fully redeemable when you proceed with renovation.</p>
                  <p className="text-xs text-amber-600 mt-1">
                    <Clock size={10} className="inline mr-1" />
                    {selectedDate && format(selectedDate, 'EEE, MMM d')} · {selectedTime}
                  </p>
                </div>

                <div className="flex justify-between text-xl font-bold mb-8">
                  <span>Due now</span>
                  <span className="text-primary">₹500</span>
                </div>

                <button
                  onClick={() => setStep('confirmation')}
                  className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:scale-[1.01] transition-transform shadow-xl shadow-primary/20"
                >
                  Pay ₹500 & Confirm Booking
                </button>
                <p className="text-center text-xs text-muted-foreground mt-3">Secure payment · Razorpay</p>
              </motion.div>
            )}

            {/* STEP: CONFIRMATION */}
            {step === 'confirmation' && (
              <motion.div key="confirmation" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <div className="text-center py-8">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 size={40} className="text-green-600" />
                  </div>
                  <h1 className="text-3xl font-serif font-bold text-primary mb-2">Booking Confirmed!</h1>
                  <p className="text-muted-foreground mb-1">Order ID: <span className="font-bold text-primary">{orderId}</span></p>
                  <p className="text-muted-foreground mb-8">
                    {selectedDate && format(selectedDate, 'EEEE, MMMM d')} · {selectedTime}
                  </p>

                  <div className="bg-secondary/40 rounded-2xl p-6 text-left mb-8">
                    <h3 className="font-bold mb-4">What happens next?</h3>
                    <div className="space-y-3 text-sm text-muted-foreground">
                      <p>✅ Confirmation WhatsApp sent to your number</p>
                      <p>📋 Our team will review your scope of work</p>
                      <p>🎨 Design finalization within 24 hours of site visit</p>
                      <p>🔨 Renovation starts Day 4 once design is approved</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setStep('tracking')}
                    className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:scale-[1.01] transition-transform shadow-xl shadow-primary/20"
                  >
                    Track Progress
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP: TRACKING */}
            {step === 'tracking' && (
              <motion.div key="tracking" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <h1 className="text-3xl font-serif font-bold text-primary mb-2">Project Tracker</h1>
                <p className="text-muted-foreground mb-8">Order <span className="font-bold text-primary">{orderId}</span></p>

                <div className="space-y-4 mb-8">
                  {[
                    { label: 'Order confirmed', sub: `${selectedDate ? format(selectedDate, 'MMM d') : ''} · ${selectedTime}`, done: true, auto: true },
                    { label: 'Scope of work review', sub: 'Our team is reviewing your requirements', status: scopeStatus, key: 'scope' },
                    { label: 'Design finalization', sub: '3 AI renders ready for your approval', status: designStatus, key: 'design' },
                    { label: 'Renovation (Day 4–6)', sub: 'Daily photo updates via WhatsApp', done: scopeStatus === 'approved' && designStatus === 'approved', auto: true },
                    { label: 'Handover (Day 7)', sub: 'Warranty cards + snag resolution', done: false, auto: true },
                  ].map((item, i) => {
                    const isDone = item.done || item.status === 'approved';
                    const isRejected = item.status === 'rejected';
                    const isPending = item.status === 'pending' && !item.done;
                    return (
                      <div key={i} className={`p-5 rounded-2xl border-2 transition-all ${isDone ? 'border-green-200 bg-green-50' : isRejected ? 'border-red-200 bg-red-50' : 'border-border bg-secondary/20'}`}>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${isDone ? 'bg-green-500' : isRejected ? 'bg-red-400' : 'bg-border'}`}>
                              {isDone && <CheckCircle2 size={14} className="text-white" />}
                              {isRejected && <span className="text-white text-xs font-bold">✕</span>}
                              {!isDone && !isRejected && <span className="text-muted-foreground text-xs font-bold">{i + 1}</span>}
                            </div>
                            <div>
                              <p className="font-bold text-sm">{item.label}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">{item.sub}</p>
                            </div>
                          </div>
                          {/* Approval buttons for scope and design */}
                          {item.key === 'scope' && scopeStatus === 'pending' && (
                            <div className="flex gap-2 flex-shrink-0">
                              <button onClick={() => setScopeStatus('approved')} className="px-3 py-1.5 bg-green-500 text-white text-xs font-bold rounded-lg hover:bg-green-600 transition-colors">Approve</button>
                              <button onClick={() => setScopeStatus('rejected')} className="px-3 py-1.5 bg-red-400 text-white text-xs font-bold rounded-lg hover:bg-red-500 transition-colors">Reject</button>
                            </div>
                          )}
                          {item.key === 'design' && scopeStatus === 'approved' && designStatus === 'pending' && (
                            <div className="flex gap-2 flex-shrink-0">
                              <button onClick={() => setDesignStatus('approved')} className="px-3 py-1.5 bg-green-500 text-white text-xs font-bold rounded-lg hover:bg-green-600 transition-colors">Approve</button>
                              <button onClick={() => setDesignStatus('rejected')} className="px-3 py-1.5 bg-red-400 text-white text-xs font-bold rounded-lg hover:bg-red-500 transition-colors">Reject</button>
                            </div>
                          )}
                          {item.key === 'scope' && scopeStatus !== 'pending' && (
                            <span className={`text-xs font-bold px-2 py-1 rounded-full ${scopeStatus === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                              {scopeStatus === 'approved' ? 'Approved' : 'Needs revision'}
                            </span>
                          )}
                          {item.key === 'design' && designStatus !== 'pending' && (
                            <span className={`text-xs font-bold px-2 py-1 rounded-full ${designStatus === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                              {designStatus === 'approved' ? 'Approved' : 'Needs revision'}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {scopeStatus === 'approved' && designStatus === 'approved' && (
                  <button
                    onClick={() => setStep('nps')}
                    className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:scale-[1.01] transition-transform shadow-xl shadow-primary/20"
                  >
                    Handover Complete — Rate Your Experience
                  </button>
                )}
              </motion.div>
            )}

            {/* STEP: NPS */}
            {step === 'nps' && (
              <motion.div key="nps" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <div className="text-center mb-10">
                  <div className="flex items-center justify-center gap-2 mb-6">
                    <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white">
                      <Droplets size={24} />
                    </div>
                  </div>
                  <h1 className="text-3xl font-serif font-bold text-primary mb-2">How did we do?</h1>
                  <p className="text-muted-foreground">Your honest feedback helps us improve for every Bangalore homeowner.</p>
                </div>

                <p className="text-sm font-bold text-center mb-4">How likely are you to recommend Bathscape to a friend?</p>
                <div className="flex gap-1.5 justify-center mb-2">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
                    <button
                      key={n}
                      onClick={() => setNpsScore(n)}
                      className={`w-9 h-9 rounded-xl text-sm font-bold transition-all ${npsScore === n ? 'bg-primary text-white scale-110' : 'bg-secondary hover:bg-primary/15'}`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-xs text-muted-foreground mb-8 px-1">
                  <span>Not likely</span>
                  <span>Extremely likely</span>
                </div>

                <textarea
                  value={npsText}
                  onChange={e => setNpsText(e.target.value)}
                  placeholder="Any specific feedback? (Optional)"
                  className="w-full p-4 bg-secondary rounded-2xl border-none outline-none focus:ring-2 focus:ring-primary/20 text-sm resize-none mb-6"
                  rows={3}
                />

                {npsScore !== null ? (
                  <button
                    onClick={() => { clearCart(); navigate('/'); }}
                    className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:scale-[1.01] transition-transform shadow-xl shadow-primary/20"
                  >
                    Submit & Go Home
                  </button>
                ) : (
                  <button
                    onClick={() => { clearCart(); navigate('/'); }}
                    className="w-full bg-secondary text-muted-foreground py-4 rounded-2xl font-medium"
                  >
                    Skip & Go Home
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default CartPage;
