import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trash2, ArrowLeft, ChevronRight, CheckCircle2, Clock, Droplets,
  Minus, Plus, Phone, Edit2, MapPin, Tag, ChevronDown, ChevronUp,
  Send, Star, Camera, X, Check
} from 'lucide-react';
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

interface Comment { author: 'team' | 'you'; text: string; time: string; }
interface Address { line1: string; area: string; city: string; pincode: string; }

const CartPage: React.FC = () => {
  const { items, removeItem, updateQuantity, clearCart, totalItems, totalPrice } = useCart();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>('cart');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [npsScore, setNpsScore] = useState<number | null>(null);
  const [npsText, setNpsText] = useState('');

  // Cart step state
  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; type: 'percent' | 'flat'; value: number } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [editingPhone, setEditingPhone] = useState(false);
  const [tempPhone, setTempPhone] = useState(phone);
  const [address, setAddress] = useState<Address | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState({ line1: '', area: '', pincode: '', landmark: '' });
  const [showConsultInfo, setShowConsultInfo] = useState(false);
  const [showCancelPolicy, setShowCancelPolicy] = useState(false);

  // Tracking state
  const [scopeStatus, setScopeStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [designStatus, setDesignStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [renovationDone, setRenovationDone] = useState(false);
  const [qcDone, setQcDone] = useState(false);

  // Comments per stage
  const [comments, setComments] = useState<Record<string, Comment[]>>({
    scope: [{ author: 'team', text: 'Site visit confirmed. Priya will arrive between 10–11 AM.', time: '8:30 AM' }],
    design: [{ author: 'team', text: '3 render options shared on WhatsApp. Let us know your preference!', time: 'Day 3 · 9:00 AM' }],
    renovation: [
      { author: 'team', text: 'Day 4: Waterproofing and tile prep complete. Photos sent on WhatsApp.', time: 'Day 4 · 7:00 PM' },
      { author: 'team', text: 'Day 5: Tiles laid 80%. Fixtures installation starts tomorrow.', time: 'Day 5 · 6:30 PM' },
    ],
  });
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  const orderId = useRef('BTH-' + Math.random().toString(36).substring(2, 8).toUpperCase()).current;

  const today = startOfToday();
  const dates = Array.from({ length: 14 }, (_, i) => addDays(today, i + 1));
  const dateKey = selectedDate ? String(dates.findIndex(d => isSameDay(d, selectedDate))) : '';
  const unavailable = UNAVAILABLE[dateKey] || [];
  const stepIdx = STEPS.findIndex(s => s.id === step);

  // Coupon logic
  const COUPONS: Record<string, { type: 'percent' | 'flat'; value: number }> = {
    'BATH10': { type: 'percent', value: 10 },
    'FIRST500': { type: 'flat', value: 500 },
  };
  const applyCoupon = () => {
    const c = COUPONS[coupon.toUpperCase()];
    if (c) { setAppliedCoupon({ code: coupon.toUpperCase(), ...c }); setCouponError(''); }
    else setCouponError('Invalid coupon code.');
  };
  const discountAmount = appliedCoupon
    ? appliedCoupon.type === 'percent' ? Math.round(totalPrice * appliedCoupon.value / 100) : appliedCoupon.value
    : 0;
  const siteVisitFee = 500;
  const gst = Math.round(siteVisitFee * 0.18);
  const dueNow = siteVisitFee + gst;

  const addComment = (stageKey: string) => {
    const text = commentInputs[stageKey]?.trim();
    if (!text) return;
    const now = new Date();
    setComments(prev => ({
      ...prev,
      [stageKey]: [...(prev[stageKey] || []), { author: 'you', text, time: format(now, 'h:mm a') }],
    }));
    setCommentInputs(prev => ({ ...prev, [stageKey]: '' }));
  };

  const CommentThread = ({ stageKey }: { stageKey: string }) => (
    <div className="mt-3 border-t border-border/50 pt-3">
      <div className="space-y-2 mb-2 max-h-32 overflow-y-auto">
        {(comments[stageKey] || []).map((c, i) => (
          <div key={i} className={`text-xs px-3 py-2 rounded-xl max-w-[85%] ${c.author === 'team' ? 'bg-secondary text-muted-foreground' : 'bg-primary/10 text-primary ml-auto text-right'}`}>
            <p>{c.text}</p>
            <p className="opacity-60 mt-0.5">{c.time}</p>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={commentInputs[stageKey] || ''}
          onChange={e => setCommentInputs(prev => ({ ...prev, [stageKey]: e.target.value }))}
          onKeyDown={e => e.key === 'Enter' && addComment(stageKey)}
          placeholder="Add a comment..."
          className="flex-1 px-3 py-2 bg-white rounded-xl border border-border text-xs outline-none focus:ring-2 focus:ring-primary/20"
        />
        <button onClick={() => addComment(stageKey)} className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center text-white hover:bg-primary/80 transition-colors">
          <Send size={13} />
        </button>
      </div>
    </div>
  );

  const ProfileCard = ({ name, role, rating, jobs, img }: { name: string; role: string; rating: number; jobs: number; img: string }) => (
    <div className="flex items-center gap-3 mt-3 p-3 bg-white rounded-2xl border border-border">
      <img src={img} alt={name} className="w-12 h-12 rounded-2xl object-cover flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="font-bold text-sm">{name}</p>
        <p className="text-xs text-muted-foreground">{role}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <div className="flex items-center gap-0.5">
            {[1,2,3,4,5].map(s => <Star key={s} size={10} className={s <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/30'} />)}
          </div>
          <span className="text-[10px] text-muted-foreground">{rating} · {jobs} projects</span>
        </div>
      </div>
      <span className="text-xs text-primary font-bold bg-primary/10 px-2 py-1 rounded-full">Assigned</span>
    </div>
  );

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
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-primary/60 hover:text-primary mb-8 group">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Home
          </Link>
          <StepBar />

          <AnimatePresence mode="wait">

            {/* ─── CART ─── */}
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
                    {/* Cart items with quantity steppers */}
                    <div className="space-y-3 mb-6">
                      {items.map(item => (
                        <div key={item.id} className="flex gap-4 p-4 bg-secondary/30 rounded-2xl items-center">
                          <img src={item.img} alt={item.name} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-sm truncate">{item.name}</p>
                            {item.brand && <p className="text-xs text-muted-foreground">{item.brand}</p>}
                            <p className="text-primary font-bold mt-1">{item.price}</p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-7 h-7 rounded-full bg-white border border-primary/20 flex items-center justify-center hover:bg-primary/10 transition-all">
                              {item.quantity === 1 ? <Trash2 size={12} className="text-red-400" /> : <Minus size={12} />}
                            </button>
                            <span className="w-6 text-center font-bold text-sm">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/80 transition-all">
                              <Plus size={12} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Coupon */}
                    <div className="mb-4">
                      <div className="flex gap-2">
                        <div className="flex-1 relative">
                          <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                          <input
                            value={coupon}
                            onChange={e => { setCoupon(e.target.value); setCouponError(''); }}
                            placeholder="Enter coupon code"
                            className="w-full pl-9 pr-4 py-3 bg-secondary rounded-2xl text-sm outline-none focus:ring-2 focus:ring-primary/20 font-mono uppercase"
                          />
                        </div>
                        <button onClick={applyCoupon} className="px-5 py-3 bg-primary text-white rounded-2xl text-sm font-bold hover:bg-primary/80 transition-colors">Apply</button>
                      </div>
                      {couponError && <p className="text-red-500 text-xs mt-1.5 ml-1">{couponError}</p>}
                      {appliedCoupon && (
                        <div className="flex items-center justify-between mt-2 px-3 py-2 bg-green-50 border border-green-200 rounded-xl text-xs">
                          <span className="text-green-700 font-bold">"{appliedCoupon.code}" applied — {appliedCoupon.type === 'percent' ? `${appliedCoupon.value}% off` : `₹${appliedCoupon.value} off`}</span>
                          <button onClick={() => { setAppliedCoupon(null); setCoupon(''); }} className="text-green-600 hover:text-green-800"><X size={12} /></button>
                        </div>
                      )}
                    </div>

                    {/* What happens during consultation */}
                    <button
                      onClick={() => setShowConsultInfo(p => !p)}
                      className="w-full flex items-center justify-between p-4 bg-primary/5 rounded-2xl mb-4 text-sm font-bold text-primary"
                    >
                      <span>What happens during your site visit?</span>
                      {showConsultInfo ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    <AnimatePresence>
                      {showConsultInfo && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-4">
                          <div className="bg-primary/5 rounded-2xl px-5 pb-5 -mt-4 pt-5 space-y-3">
                            {[
                              ['📐', 'Our designer arrives at your home (Day 2, 25 min)'],
                              ['📸', 'Measures & photographs the bathroom space'],
                              ['💬', 'Discusses your vision, style preferences & budget'],
                              ['✏️', 'Provides on-spot material and layout recommendations'],
                              ['🎨', 'You receive 3 AI design renders within 24 hours'],
                              ['✅', 'Approve renders → Renovation begins Day 4'],
                            ].map(([icon, text], i) => (
                              <div key={i} className="flex items-start gap-3 text-sm">
                                <span>{icon}</span>
                                <span className="text-muted-foreground">{text}</span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Phone number */}
                    <div className="p-4 bg-secondary/30 rounded-2xl mb-4">
                      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Contact Number</p>
                      <div className="flex items-center gap-2">
                        <Phone size={14} className="text-primary" />
                        {editingPhone ? (
                          <div className="flex items-center gap-2 flex-1">
                            <input
                              value={tempPhone}
                              onChange={e => setTempPhone(e.target.value)}
                              className="flex-1 px-3 py-1.5 bg-white rounded-xl border border-primary/20 text-sm font-bold outline-none focus:ring-2 focus:ring-primary/20"
                              autoFocus
                            />
                            <button onClick={() => { setPhone(tempPhone); setEditingPhone(false); }} className="w-7 h-7 bg-green-500 rounded-full flex items-center justify-center text-white"><Check size={12} /></button>
                            <button onClick={() => { setTempPhone(phone); setEditingPhone(false); }} className="w-7 h-7 bg-secondary rounded-full flex items-center justify-center"><X size={12} /></button>
                          </div>
                        ) : (
                          <>
                            <span className="flex-1 text-sm font-bold">{phone}</span>
                            <button onClick={() => { setTempPhone(phone); setEditingPhone(true); }} className="text-primary/40 hover:text-primary"><Edit2 size={14} /></button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Address */}
                    <div className="p-4 bg-secondary/30 rounded-2xl mb-6">
                      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Site Address</p>
                      {address ? (
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-2">
                            <MapPin size={14} className="text-primary mt-0.5" />
                            <div className="text-sm">
                              <p className="font-bold">{address.line1}</p>
                              <p className="text-muted-foreground">{address.area}, {address.city} – {address.pincode}</p>
                            </div>
                          </div>
                          <button onClick={() => setShowAddressForm(true)} className="text-primary/50 hover:text-primary"><Edit2 size={14} /></button>
                        </div>
                      ) : showAddressForm ? (
                        <div className="space-y-2">
                          {[
                            { placeholder: 'Flat / House / Building', field: 'line1' as const },
                            { placeholder: 'Area / Colony', field: 'area' as const },
                            { placeholder: 'Pincode', field: 'pincode' as const },
                          ].map(({ placeholder, field }) => (
                            <input key={field} value={addressForm[field]} onChange={e => setAddressForm(f => ({ ...f, [field]: e.target.value }))} placeholder={placeholder}
                              className="w-full px-3 py-2.5 bg-white rounded-xl border border-primary/10 text-sm outline-none focus:ring-2 focus:ring-primary/20" />
                          ))}
                          <div className="flex gap-2">
                            <button onClick={() => { if (addressForm.line1 && addressForm.area && addressForm.pincode) { setAddress({ ...addressForm, city: 'Bangalore' }); setShowAddressForm(false); } }} className="flex-1 bg-primary text-white py-2.5 rounded-xl text-sm font-bold">Save</button>
                            <button onClick={() => setShowAddressForm(false)} className="flex-1 bg-white border border-border py-2.5 rounded-xl text-sm">Cancel</button>
                          </div>
                        </div>
                      ) : (
                        <button onClick={() => setShowAddressForm(true)} className="flex items-center gap-2 text-primary text-sm font-bold hover:underline">
                          <Plus size={14} /> Add site address
                        </button>
                      )}
                    </div>

                    {/* Cart total */}
                    <div className="border-t border-border pt-4 mb-6 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Subtotal ({totalItems} items)</span>
                        <span className="font-bold">{formatINR(totalPrice)}</span>
                      </div>
                      {appliedCoupon && (
                        <div className="flex justify-between text-sm text-green-600">
                          <span>Coupon ({appliedCoupon.code})</span>
                          <span className="font-bold">−{formatINR(discountAmount)}</span>
                        </div>
                      )}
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

            {/* ─── DATE & TIME ─── */}
            {step === 'datetime' && (
              <motion.div key="datetime" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <h1 className="text-3xl font-serif font-bold text-primary mb-2">Select Slot</h1>
                <p className="text-muted-foreground mb-8">Choose your preferred site visit date and time.</p>

                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Pick a Date</p>
                <div className="flex gap-2 overflow-x-auto pb-2 mb-8">
                  {dates.map((date) => {
                    const isSelected = selectedDate && isSameDay(date, selectedDate);
                    return (
                      <button key={date.toISOString()} onClick={() => { setSelectedDate(date); setSelectedTime(null); }}
                        className={`flex-shrink-0 flex flex-col items-center px-3 py-2.5 rounded-xl transition-all min-w-[54px] ${isSelected ? 'bg-primary text-white shadow-lg' : 'bg-secondary hover:bg-primary/10'}`}>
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
                          <button key={slot} disabled={isUnavailable} onClick={() => setSelectedTime(slot)}
                            className={`py-3 rounded-xl text-sm font-medium transition-all ${isUnavailable ? 'bg-secondary/30 text-muted-foreground/40 cursor-not-allowed line-through' : isSelected ? 'bg-primary text-white shadow-md' : 'bg-secondary hover:bg-primary/10'}`}>
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                <button onClick={() => selectedDate && selectedTime && setStep('payment')} disabled={!selectedDate || !selectedTime}
                  className="w-full bg-primary text-white py-4 rounded-2xl font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.01] transition-all shadow-xl shadow-primary/20">
                  {selectedDate && selectedTime ? `Continue — ${format(selectedDate, 'MMM d')} at ${selectedTime}` : 'Select a date & time'}
                </button>
              </motion.div>
            )}

            {/* ─── PAYMENT ─── */}
            {step === 'payment' && (
              <motion.div key="payment" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <h1 className="text-3xl font-serif font-bold text-primary mb-8">Payment Summary</h1>

                {/* Order breakdown */}
                <div className="bg-secondary/30 rounded-2xl p-5 mb-4 space-y-2.5">
                  {items.map(item => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{item.name} ×{item.quantity}</span>
                      <span className="font-bold">{formatINR((item as any).priceNum * item.quantity)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-sm pt-1.5 border-t border-border">
                    <span className="text-muted-foreground">Products subtotal</span>
                    <span className="font-bold">{formatINR(totalPrice)}</span>
                  </div>
                  {appliedCoupon && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Coupon ({appliedCoupon.code})</span>
                      <span className="font-bold">−{formatINR(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm pt-1.5 border-t border-border">
                    <span className="text-muted-foreground">Site visit fee <span className="text-[10px] text-primary">(Redeemable)</span></span>
                    <span className="font-bold">₹{siteVisitFee}</span>
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>GST on visit fee (18%)</span>
                    <span>₹{gst}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold pt-2 border-t border-border">
                    <span>Due Now</span>
                    <span className="text-primary">₹{dueNow}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">Full renovation quote finalised after site visit. Site visit fee fully redeemable.</p>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5">
                  <p className="text-xs text-amber-700 font-medium">
                    <Clock size={11} className="inline mr-1" />
                    {selectedDate && format(selectedDate, 'EEE, MMM d')} · {selectedTime} · {phone}
                  </p>
                </div>

                {/* Cancellation policy */}
                <button onClick={() => setShowCancelPolicy(p => !p)} className="w-full flex items-center justify-between p-4 bg-secondary/30 rounded-2xl mb-2 text-sm font-bold">
                  <span>Cancellation & Reschedule Policy</span>
                  {showCancelPolicy ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                <AnimatePresence>
                  {showCancelPolicy && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-5">
                      <div className="bg-secondary/30 rounded-2xl px-5 pb-5 -mt-2 pt-4 space-y-2 text-xs text-muted-foreground">
                        <p>✅ <span className="font-bold text-primary">Free cancellation</span> if cancelled 2+ hours before your slot</p>
                        <p>⚠️ ₹500 site visit fee is <span className="font-bold">non-refundable</span> if cancelled within 2 hours</p>
                        <p>🔄 <span className="font-bold text-primary">Free reschedule</span> up to 24 hours before your slot</p>
                        <p>📞 Call or WhatsApp us to cancel or reschedule anytime</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button onClick={() => setStep('confirmation')}
                  className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:scale-[1.01] transition-transform shadow-xl shadow-primary/20">
                  Pay ₹{dueNow} & Confirm Booking
                </button>
                <p className="text-center text-xs text-muted-foreground mt-3">Secure payment · Razorpay · SSL encrypted</p>
              </motion.div>
            )}

            {/* ─── CONFIRMATION ─── */}
            {step === 'confirmation' && (
              <motion.div key="confirmation" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <div className="text-center py-8">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 size={40} className="text-green-600" />
                  </div>
                  <h1 className="text-3xl font-serif font-bold text-primary mb-2">Booking Confirmed!</h1>
                  <p className="text-muted-foreground mb-1">Order ID: <span className="font-bold text-primary font-mono">{orderId}</span></p>
                  <p className="text-muted-foreground mb-8">{selectedDate && format(selectedDate, 'EEEE, MMMM d')} · {selectedTime}</p>
                  <div className="bg-secondary/40 rounded-2xl p-6 text-left mb-8 space-y-3 text-sm text-muted-foreground">
                    <h3 className="font-bold text-primary mb-2">What happens next?</h3>
                    <p>✅ Booking confirmation sent to {phone}</p>
                    <p>👩‍🎨 Designer assigned within 2 hours</p>
                    <p>📋 Scope review & AI renders ready by Day 3</p>
                    <p>🔨 Renovation begins Day 4 post approval</p>
                    <p>🏠 Handover on Day 7 with warranty cards</p>
                  </div>
                  <button onClick={() => setStep('tracking')} className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:scale-[1.01] transition-transform shadow-xl shadow-primary/20">
                    Track Progress
                  </button>
                </div>
              </motion.div>
            )}

            {/* ─── TRACKING ─── */}
            {step === 'tracking' && (
              <motion.div key="tracking" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <h1 className="text-3xl font-serif font-bold text-primary mb-1">Project Tracker</h1>
                <p className="text-muted-foreground text-sm mb-8 font-mono">{orderId}</p>

                <div className="space-y-4 mb-8">

                  {/* Stage 1: Booking Confirmed */}
                  <TrackStage
                    label="Booking Confirmed" day={`${selectedDate ? format(selectedDate, 'MMM d') : ''} · ${selectedTime}`}
                    done img="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=400"
                    detail="Your slot is locked. Confirmation sent to your WhatsApp." />

                  {/* Stage 2: Designer Assigned */}
                  <TrackStage label="Designer Assigned" day="Day 1 · Afternoon" done
                    img="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=400"
                    detail="Your lead designer has reviewed your brief.">
                    <ProfileCard name="Priya Sharma" role="Lead Interior Designer" rating={4.9} jobs={87}
                      img="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=100" />
                  </TrackStage>

                  {/* Stage 3: Site Visit */}
                  <TrackStage label="Site Visit & Scope Approval" day="Day 2"
                    img="https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&q=80&w=400"
                    done={scopeStatus === 'approved'} rejected={scopeStatus === 'rejected'}
                    detail="Designer visits, measures the space, and recommends materials.">
                    {scopeStatus === 'pending' && (
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => setScopeStatus('approved')} className="flex-1 py-2 bg-green-500 text-white text-xs font-bold rounded-xl hover:bg-green-600 transition-colors">Approve Scope</button>
                        <button onClick={() => setScopeStatus('rejected')} className="flex-1 py-2 bg-red-400 text-white text-xs font-bold rounded-xl hover:bg-red-500 transition-colors">Request Changes</button>
                      </div>
                    )}
                    {scopeStatus !== 'pending' && (
                      <span className={`inline-block mt-2 text-xs font-bold px-2.5 py-1 rounded-full ${scopeStatus === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                        {scopeStatus === 'approved' ? 'Scope Approved ✓' : 'Changes Requested'}
                      </span>
                    )}
                    <CommentThread stageKey="scope" />
                  </TrackStage>

                  {/* Stage 4: Design Renders */}
                  <TrackStage label="Design Renders Ready" day="Day 3"
                    img="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=400"
                    done={designStatus === 'approved'} rejected={designStatus === 'rejected'}
                    locked={scopeStatus !== 'approved'}
                    detail="3 AI renders prepared. Review on WhatsApp and approve to proceed.">
                    {scopeStatus === 'approved' && designStatus === 'pending' && (
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => setDesignStatus('approved')} className="flex-1 py-2 bg-green-500 text-white text-xs font-bold rounded-xl hover:bg-green-600 transition-colors">Approve Design</button>
                        <button onClick={() => setDesignStatus('rejected')} className="flex-1 py-2 bg-red-400 text-white text-xs font-bold rounded-xl hover:bg-red-500 transition-colors">Request Changes</button>
                      </div>
                    )}
                    {designStatus !== 'pending' && (
                      <span className={`inline-block mt-2 text-xs font-bold px-2.5 py-1 rounded-full ${designStatus === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                        {designStatus === 'approved' ? 'Design Approved ✓' : 'Changes Requested'}
                      </span>
                    )}
                    {scopeStatus === 'approved' && <CommentThread stageKey="design" />}
                  </TrackStage>

                  {/* Stage 5: Installer Assigned */}
                  <TrackStage label="Installation Team Assigned" day="Day 4 · Morning"
                    img="https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=400"
                    done={designStatus === 'approved'} locked={designStatus !== 'approved'}
                    detail="Your installation team has been briefed and mobilised.">
                    {designStatus === 'approved' && (
                      <ProfileCard name="Rajan Kumar" role="Senior Installation Lead" rating={4.8} jobs={134}
                        img="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100" />
                    )}
                  </TrackStage>

                  {/* Stage 6: Renovation in Progress */}
                  <TrackStage label="Renovation in Progress" day="Day 4–6"
                    img="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&q=80&w=400"
                    locked={designStatus !== 'approved'} done={renovationDone}
                    detail="Daily photo updates via WhatsApp. Work proceeding as per approved design.">
                    {designStatus === 'approved' && !renovationDone && (
                      <button onClick={() => setRenovationDone(true)} className="mt-3 w-full py-2 bg-primary text-white text-xs font-bold rounded-xl hover:bg-primary/80 transition-colors">
                        Mark Renovation Complete
                      </button>
                    )}
                    {designStatus === 'approved' && <CommentThread stageKey="renovation" />}
                  </TrackStage>

                  {/* Stage 7: Quality Check */}
                  <TrackStage label="Quality Check" day="Day 6 · Evening"
                    img="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=400"
                    locked={!renovationDone} done={qcDone}
                    detail="Final walkthrough by senior QC team. Snag list prepared.">
                    {renovationDone && !qcDone && (
                      <button onClick={() => setQcDone(true)} className="mt-3 w-full py-2 bg-green-500 text-white text-xs font-bold rounded-xl hover:bg-green-600 transition-colors">
                        Approve Quality Check
                      </button>
                    )}
                  </TrackStage>

                  {/* Stage 8: Handover */}
                  <TrackStage label="Handover & Warranty" day="Day 7"
                    img="https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=400"
                    locked={!qcDone} done={qcDone}
                    detail="Warranty cards issued. Final photos shared. Enjoy your new bathroom!" />

                </div>

                {qcDone && (
                  <button onClick={() => setStep('nps')} className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:scale-[1.01] transition-transform shadow-xl shadow-primary/20">
                    Handover Complete — Rate Your Experience
                  </button>
                )}
              </motion.div>
            )}

            {/* ─── NPS ─── */}
            {step === 'nps' && (
              <motion.div key="nps" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <div className="text-center mb-10">
                  <div className="w-14 h-14 bg-primary rounded-xl flex items-center justify-center text-white mx-auto mb-6">
                    <Droplets size={26} />
                  </div>
                  <h1 className="text-3xl font-serif font-bold text-primary mb-2">How did we do?</h1>
                  <p className="text-muted-foreground">Your feedback helps us improve for every Bangalore homeowner.</p>
                </div>
                <p className="text-sm font-bold text-center mb-4">How likely are you to recommend Bathscape to a friend?</p>
                <div className="flex gap-1.5 justify-center mb-2">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
                    <button key={n} onClick={() => setNpsScore(n)}
                      className={`w-9 h-9 rounded-xl text-sm font-bold transition-all ${npsScore === n ? 'bg-primary text-white scale-110' : 'bg-secondary hover:bg-primary/15'}`}>{n}</button>
                  ))}
                </div>
                <div className="flex justify-between text-xs text-muted-foreground mb-8 px-1">
                  <span>Not likely</span><span>Extremely likely</span>
                </div>
                <textarea value={npsText} onChange={e => setNpsText(e.target.value)} placeholder="Any specific feedback? (Optional)"
                  className="w-full p-4 bg-secondary rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 text-sm resize-none mb-6" rows={3} />
                <button onClick={() => { clearCart(); navigate('/'); }}
                  className={`w-full py-4 rounded-2xl font-bold hover:scale-[1.01] transition-transform ${npsScore ? 'bg-primary text-white shadow-xl shadow-primary/20' : 'bg-secondary text-muted-foreground'}`}>
                  {npsScore ? 'Submit & Go Home' : 'Skip & Go Home'}
                </button>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

// TrackStage helper component
const TrackStage: React.FC<{
  label: string; day: string; img: string; detail: string;
  done?: boolean; rejected?: boolean; locked?: boolean; children?: React.ReactNode;
}> = ({ label, day, img, detail, done, rejected, locked, children }) => (
  <div className={`rounded-2xl border-2 overflow-hidden transition-all ${done ? 'border-green-200' : rejected ? 'border-red-200' : locked ? 'border-border opacity-50' : 'border-primary/20'}`}>
    <div className="flex gap-0">
      <img src={img} alt={label} className="w-24 h-24 object-cover flex-shrink-0" />
      <div className="flex-1 p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <div>
            <p className="font-bold text-sm leading-tight">{label}</p>
            <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest mt-0.5">{day}</p>
          </div>
          <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${done ? 'bg-green-500' : rejected ? 'bg-red-400' : locked ? 'bg-border' : 'bg-primary/20'}`}>
            {done && <CheckCircle2 size={14} className="text-white" />}
            {rejected && <X size={12} className="text-white" />}
            {locked && <span className="text-muted-foreground text-[10px]">🔒</span>}
            {!done && !rejected && !locked && <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />}
          </div>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">{detail}</p>
        {children && <div className="mt-1">{children}</div>}
      </div>
    </div>
  </div>
);

export default CartPage;
