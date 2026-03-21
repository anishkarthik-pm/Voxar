import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, User, Phone, MapPin, CreditCard, Star, Wallet,
  HelpCircle, Settings, ChevronRight, Edit2, Check, X,
  Bell, Shield, LogOut, Plus, Trash2, Package, Calendar
} from 'lucide-react';
import Navbar from '../components/Navbar';

interface Address {
  id: string;
  label: string;
  line1: string;
  area: string;
  city: string;
  pincode: string;
  landmark?: string;
  isDefault: boolean;
}

interface Booking {
  id: string;
  date: string;
  time: string;
  type: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  amount: string;
}

const MOCK_BOOKINGS: Booking[] = [
  { id: 'BTH-A3K2F1', date: 'Mar 25, 2026', time: '10:00 AM', type: 'Standard Renovation', status: 'upcoming', amount: '₹500 paid' },
  { id: 'BTH-Z9Q4T8', date: 'Feb 14, 2026', time: '2:00 PM', type: 'Essential Renovation', status: 'completed', amount: '₹72K' },
  { id: 'BTH-M7R2L5', date: 'Jan 3, 2026', time: '11:00 AM', type: 'Consultation', status: 'cancelled', amount: '₹500 refunded' },
];

const MOCK_ADDRESSES: Address[] = [
  { id: '1', label: 'Home', line1: 'Flat 304, Prestige Elgin', area: 'Koramangala 5th Block', city: 'Bangalore', pincode: '560095', isDefault: true },
  { id: '2', label: 'Office', line1: '12th Floor, Prestige Tech Park', area: 'Marathahalli', city: 'Bangalore', pincode: '560037', isDefault: false },
];

type Section = 'main' | 'bookings' | 'addresses' | 'payments' | 'ratings' | 'wallet' | 'help' | 'settings';

const ProfilePage: React.FC = () => {
  const [section, setSection] = useState<Section>('main');
  const [name, setName] = useState('Anish Karthik');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [editingName, setEditingName] = useState(false);
  const [editingPhone, setEditingPhone] = useState(false);
  const [tempName, setTempName] = useState(name);
  const [tempPhone, setTempPhone] = useState(phone);
  const [addresses, setAddresses] = useState<Address[]>(MOCK_ADDRESSES);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [walletBalance] = useState(500);
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const menuItems = [
    { id: 'bookings' as Section, label: 'My Bookings', icon: Package, badge: '1 upcoming' },
    { id: 'addresses' as Section, label: 'Manage Addresses', icon: MapPin },
    { id: 'payments' as Section, label: 'Payment Methods', icon: CreditCard },
    { id: 'wallet' as Section, label: 'Wallet', icon: Wallet, badge: `₹${walletBalance}` },
    { id: 'ratings' as Section, label: 'My Ratings', icon: Star },
    { id: 'help' as Section, label: 'Help & Support', icon: HelpCircle },
    { id: 'settings' as Section, label: 'Settings', icon: Settings },
  ];

  const Header = ({ title }: { title: string }) => (
    <div className="flex items-center gap-3 mb-8">
      <button onClick={() => setSection('main')} className="w-9 h-9 flex items-center justify-center rounded-full bg-secondary hover:bg-primary/10 transition-colors">
        <ArrowLeft size={16} />
      </button>
      <h1 className="text-2xl font-serif font-bold text-primary">{title}</h1>
    </div>
  );

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="pt-28 pb-24">
        <div className="max-w-2xl mx-auto px-6">

          <AnimatePresence mode="wait">

            {/* MAIN PROFILE */}
            {section === 'main' && (
              <motion.div key="main" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-primary/60 hover:text-primary mb-8 group">
                  <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Home
                </Link>

                {/* Profile card */}
                <div className="bg-primary/5 rounded-[2rem] p-6 mb-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-white flex-shrink-0">
                      <User size={28} />
                    </div>
                    <div className="flex-1 min-w-0">
                      {/* Name field */}
                      <div className="flex items-center gap-2 mb-1">
                        {editingName ? (
                          <div className="flex items-center gap-2 w-full">
                            <input
                              value={tempName}
                              onChange={e => setTempName(e.target.value)}
                              className="flex-1 px-3 py-1.5 bg-white rounded-xl border border-primary/20 text-sm font-bold outline-none focus:ring-2 focus:ring-primary/20"
                              autoFocus
                            />
                            <button onClick={() => { setName(tempName); setEditingName(false); }} className="w-7 h-7 bg-green-500 rounded-full flex items-center justify-center text-white">
                              <Check size={12} />
                            </button>
                            <button onClick={() => { setTempName(name); setEditingName(false); }} className="w-7 h-7 bg-secondary rounded-full flex items-center justify-center">
                              <X size={12} />
                            </button>
                          </div>
                        ) : (
                          <>
                            <p className="font-bold text-lg">{name}</p>
                            <button onClick={() => { setTempName(name); setEditingName(true); }} className="text-primary/40 hover:text-primary transition-colors">
                              <Edit2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                      {/* Phone field */}
                      <div className="flex items-center gap-2">
                        <Phone size={12} className="text-muted-foreground" />
                        {editingPhone ? (
                          <div className="flex items-center gap-2 flex-1">
                            <input
                              value={tempPhone}
                              onChange={e => setTempPhone(e.target.value)}
                              className="flex-1 px-3 py-1 bg-white rounded-xl border border-primary/20 text-xs font-bold outline-none focus:ring-2 focus:ring-primary/20"
                              autoFocus
                            />
                            <button onClick={() => { setPhone(tempPhone); setEditingPhone(false); }} className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white">
                              <Check size={10} />
                            </button>
                            <button onClick={() => { setTempPhone(phone); setEditingPhone(false); }} className="w-6 h-6 bg-secondary rounded-full flex items-center justify-center">
                              <X size={10} />
                            </button>
                          </div>
                        ) : (
                          <>
                            <p className="text-sm text-muted-foreground">{phone}</p>
                            <button onClick={() => { setTempPhone(phone); setEditingPhone(true); }} className="text-primary/40 hover:text-primary transition-colors">
                              <Edit2 size={12} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Wallet balance strip */}
                  <div className="flex items-center justify-between bg-white rounded-2xl px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Wallet size={16} className="text-primary" />
                      <span className="text-sm font-bold">Wallet Balance</span>
                    </div>
                    <span className="text-primary font-bold">₹{walletBalance}</span>
                  </div>
                </div>

                {/* Menu list */}
                <div className="space-y-2">
                  {menuItems.map(item => (
                    <button
                      key={item.id}
                      onClick={() => setSection(item.id)}
                      className="w-full flex items-center justify-between p-4 bg-secondary/30 hover:bg-secondary/60 rounded-2xl transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                          <item.icon size={18} />
                        </div>
                        <span className="font-medium text-sm">{item.label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.badge && <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">{item.badge}</span>}
                        <ChevronRight size={16} className="text-muted-foreground" />
                      </div>
                    </button>
                  ))}
                </div>

                <button className="w-full mt-6 flex items-center justify-center gap-2 py-3.5 rounded-2xl text-red-500 bg-red-50 hover:bg-red-100 transition-colors font-bold text-sm">
                  <LogOut size={16} /> Log Out
                </button>
              </motion.div>
            )}

            {/* MY BOOKINGS */}
            {section === 'bookings' && (
              <motion.div key="bookings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <Header title="My Bookings" />
                <div className="space-y-4">
                  {MOCK_BOOKINGS.map(b => (
                    <div key={b.id} className={`p-5 rounded-2xl border-2 ${b.status === 'upcoming' ? 'border-primary/20 bg-primary/5' : b.status === 'completed' ? 'border-green-200 bg-green-50' : 'border-border bg-secondary/20'}`}>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-bold text-sm">{b.type}</p>
                          <p className="text-xs text-muted-foreground font-mono">{b.id}</p>
                        </div>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${b.status === 'upcoming' ? 'bg-primary text-white' : b.status === 'completed' ? 'bg-green-500 text-white' : 'bg-secondary text-muted-foreground'}`}>
                          {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Calendar size={11} /> {b.date}</span>
                        <span>{b.time}</span>
                        <span className="font-bold text-primary ml-auto">{b.amount}</span>
                      </div>
                      {b.status === 'upcoming' && (
                        <div className="flex gap-2 mt-3">
                          <button className="flex-1 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/80 transition-colors">Reschedule</button>
                          <button className="flex-1 py-2 rounded-xl bg-red-50 text-red-500 text-xs font-bold hover:bg-red-100 transition-colors">Cancel</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* MANAGE ADDRESSES */}
            {section === 'addresses' && (
              <motion.div key="addresses" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <Header title="Manage Addresses" />
                <div className="space-y-3 mb-4">
                  {addresses.map(addr => (
                    <div key={addr.id} className={`p-5 rounded-2xl border-2 ${addr.isDefault ? 'border-primary bg-primary/5' : 'border-border'}`}>
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-sm">{addr.label}</span>
                            {addr.isDefault && <span className="text-[10px] font-bold bg-primary text-white px-2 py-0.5 rounded-full">Default</span>}
                          </div>
                          <p className="text-xs text-muted-foreground">{addr.line1}</p>
                          <p className="text-xs text-muted-foreground">{addr.area}, {addr.city} – {addr.pincode}</p>
                        </div>
                        <button onClick={() => setAddresses(prev => prev.filter(a => a.id !== addr.id))} className="text-red-400 hover:text-red-600 transition-colors">
                          <Trash2 size={15} />
                        </button>
                      </div>
                      {!addr.isDefault && (
                        <button
                          onClick={() => setAddresses(prev => prev.map(a => ({ ...a, isDefault: a.id === addr.id })))}
                          className="mt-3 text-xs font-bold text-primary hover:underline"
                        >
                          Set as default
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {showAddressForm ? (
                  <AddressForm onSave={(addr) => { setAddresses(prev => [...prev, addr]); setShowAddressForm(false); }} onCancel={() => setShowAddressForm(false)} />
                ) : (
                  <button onClick={() => setShowAddressForm(true)} className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-dashed border-primary/30 text-primary font-bold hover:bg-primary/5 transition-colors">
                    <Plus size={18} /> Add New Address
                  </button>
                )}
              </motion.div>
            )}

            {/* PAYMENT METHODS */}
            {section === 'payments' && (
              <motion.div key="payments" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <Header title="Payment Methods" />
                <div className="space-y-3 mb-4">
                  {[
                    { type: 'UPI', detail: 'anish@okicici', icon: '📱', default: true },
                    { type: 'Card', detail: 'HDFC •••• 4567', icon: '💳', default: false },
                  ].map((pm, i) => (
                    <div key={i} className={`p-5 rounded-2xl border-2 flex items-center justify-between ${pm.default ? 'border-primary bg-primary/5' : 'border-border'}`}>
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{pm.icon}</span>
                        <div>
                          <p className="font-bold text-sm">{pm.type}</p>
                          <p className="text-xs text-muted-foreground">{pm.detail}</p>
                        </div>
                      </div>
                      {pm.default && <span className="text-[10px] font-bold bg-primary text-white px-2 py-0.5 rounded-full">Default</span>}
                    </div>
                  ))}
                </div>
                <button className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-dashed border-primary/30 text-primary font-bold hover:bg-primary/5 transition-colors">
                  <Plus size={18} /> Add Payment Method
                </button>
              </motion.div>
            )}

            {/* WALLET */}
            {section === 'wallet' && (
              <motion.div key="wallet" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <Header title="Wallet" />
                <div className="bg-primary rounded-[2rem] p-8 text-white text-center mb-6">
                  <p className="text-white/70 text-sm mb-1">Available Balance</p>
                  <p className="text-5xl font-serif font-bold">₹{walletBalance}</p>
                  <p className="text-white/60 text-xs mt-2">Earned from redeemable site visit fee</p>
                </div>
                <div className="space-y-3">
                  {[
                    { desc: 'Site visit fee — BTH-Z9Q4T8', amount: '+₹500', date: 'Feb 14, 2026', type: 'credit' },
                    { desc: 'Applied to renovation — BTH-Z9Q4T8', amount: '-₹500', date: 'Feb 16, 2026', type: 'debit' },
                    { desc: 'Site visit fee — BTH-A3K2F1', amount: '+₹500', date: 'Mar 25, 2026 (pending)', type: 'credit' },
                  ].map((tx, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-secondary/30 rounded-2xl">
                      <div>
                        <p className="text-sm font-medium">{tx.desc}</p>
                        <p className="text-xs text-muted-foreground">{tx.date}</p>
                      </div>
                      <span className={`font-bold text-sm ${tx.type === 'credit' ? 'text-green-600' : 'text-red-500'}`}>{tx.amount}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* MY RATINGS */}
            {section === 'ratings' && (
              <motion.div key="ratings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <Header title="My Ratings" />
                <div className="space-y-4">
                  {[
                    { project: 'Essential Renovation', id: 'BTH-Z9Q4T8', score: 9, comment: 'Excellent work! The team was punctual and the quality is outstanding.', date: 'Feb 16, 2026' },
                  ].map((r, i) => (
                    <div key={i} className="p-5 rounded-2xl border-2 border-border">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="font-bold text-sm">{r.project}</p>
                          <p className="text-xs text-muted-foreground font-mono">{r.id}</p>
                        </div>
                        <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-full">
                          <Star size={12} className="text-amber-400 fill-amber-400" />
                          <span className="text-xs font-bold text-amber-700">{r.score}/10</span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground italic">"{r.comment}"</p>
                      <p className="text-xs text-muted-foreground mt-2">{r.date}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* HELP & SUPPORT */}
            {section === 'help' && (
              <motion.div key="help" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <Header title="Help & Support" />
                <div className="space-y-3">
                  {[
                    { q: 'How do I reschedule my site visit?', a: 'You can reschedule up to 24 hours before your slot from My Bookings. ₹500 fee is retained.' },
                    { q: 'Is the ₹500 site visit fee refundable?', a: 'Yes, it is fully redeemable when you proceed with renovation. If you cancel 2+ hours before, it is refunded.' },
                    { q: 'How long does a standard renovation take?', a: 'Our standard renovation takes 5–7 days. Premium projects may take up to 7 days.' },
                    { q: 'What warranty do you provide?', a: 'We provide a 1-year workmanship warranty and pass through manufacturer warranties on all fittings.' },
                    { q: 'Do you serve all areas in Bangalore?', a: 'We currently serve HSR Layout, Koramangala, Indiranagar, Whitefield, and surrounding areas.' },
                  ].map((faq, i) => (
                    <details key={i} className="group p-4 rounded-2xl border-2 border-border cursor-pointer hover:border-primary/30 transition-colors">
                      <summary className="font-bold text-sm list-none flex items-center justify-between">
                        {faq.q}
                        <ChevronRight size={16} className="text-muted-foreground group-open:rotate-90 transition-transform" />
                      </summary>
                      <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{faq.a}</p>
                    </details>
                  ))}
                </div>
                <div className="mt-6 p-5 bg-primary/5 rounded-2xl text-center">
                  <p className="font-bold mb-1">Still need help?</p>
                  <a href="https://wa.me/918000000000" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#25D366] text-white rounded-full text-sm font-bold">
                    Chat on WhatsApp
                  </a>
                </div>
              </motion.div>
            )}

            {/* SETTINGS */}
            {section === 'settings' && (
              <motion.div key="settings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <Header title="Settings" />
                <div className="space-y-3">
                  {[
                    { label: 'Push Notifications', icon: Bell, value: notifications, toggle: () => setNotifications(p => !p) },
                    { label: 'Dark Mode', icon: Settings, value: darkMode, toggle: () => setDarkMode(p => !p) },
                  ].map((s, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-secondary/30 rounded-2xl">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center text-primary">
                          <s.icon size={18} />
                        </div>
                        <span className="font-medium text-sm">{s.label}</span>
                      </div>
                      <button
                        onClick={s.toggle}
                        className={`w-12 h-6 rounded-full transition-colors relative ${s.value ? 'bg-primary' : 'bg-secondary'}`}
                      >
                        <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${s.value ? 'translate-x-6' : ''}`} />
                      </button>
                    </div>
                  ))}
                  <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center text-primary">
                        <Shield size={18} />
                      </div>
                      <span className="font-medium text-sm">Privacy Policy</span>
                    </div>
                    <ChevronRight size={16} className="text-muted-foreground" />
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

// AddressForm sub-component
const AddressForm: React.FC<{ onSave: (addr: Address) => void; onCancel: () => void }> = ({ onSave, onCancel }) => {
  const [form, setForm] = useState({ label: 'Home', line1: '', area: '', pincode: '', landmark: '' });
  const handleSave = () => {
    if (!form.line1 || !form.area || !form.pincode) return;
    onSave({ id: Date.now().toString(), label: form.label, line1: form.line1, area: form.area, city: 'Bangalore', pincode: form.pincode, landmark: form.landmark, isDefault: false });
  };
  return (
    <div className="bg-primary/5 rounded-2xl p-5 space-y-3">
      <p className="font-bold text-sm mb-2">New Address</p>
      <div className="flex gap-2 mb-2">
        {['Home', 'Office', 'Other'].map(l => (
          <button key={l} onClick={() => setForm(f => ({ ...f, label: l }))} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${form.label === l ? 'bg-primary text-white' : 'bg-white border border-primary/20'}`}>{l}</button>
        ))}
      </div>
      {[
        { placeholder: 'Flat / House / Building', field: 'line1' as const },
        { placeholder: 'Area / Colony', field: 'area' as const },
        { placeholder: 'Pincode', field: 'pincode' as const },
        { placeholder: 'Landmark (optional)', field: 'landmark' as const },
      ].map(({ placeholder, field }) => (
        <input key={field} value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} placeholder={placeholder}
          className="w-full px-4 py-3 bg-white rounded-xl border border-primary/10 text-sm outline-none focus:ring-2 focus:ring-primary/20" />
      ))}
      <div className="flex gap-3">
        <button onClick={handleSave} className="flex-1 bg-primary text-white py-3 rounded-xl font-bold text-sm">Save</button>
        <button onClick={onCancel} className="flex-1 bg-white border border-border py-3 rounded-xl font-bold text-sm">Cancel</button>
      </div>
    </div>
  );
};

export default ProfilePage;
