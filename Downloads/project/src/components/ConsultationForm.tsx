import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, MessageSquare, Clock, Heart, Home, TrendingUp, CheckCircle2 } from 'lucide-react';
import { format, addDays, startOfToday, isSameDay } from 'date-fns';

const TIME_SLOTS = [
  '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
  '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM',
  '5:00 PM', '6:00 PM', '7:00 PM',
];

const UNAVAILABLE: Record<string, string[]> = {
  '0': ['9:00 AM', '11:00 AM'],
  '1': ['2:00 PM', '3:00 PM'],
  '3': ['10:00 AM'],
};

const ConsultationForm = () => {
  const types = [
    { id: 'makeover', label: 'Design Makeover', icon: <Heart size={20} />, desc: 'Aesthetic focus' },
    { id: 'elderly', label: 'Elderly Friendly', icon: <Home size={20} />, desc: 'Safety & Accessibility' },
    { id: 'resale', label: 'Pre-sale Boost', icon: <TrendingUp size={20} />, desc: 'Maximize property value' },
  ];

  const today = startOfToday();
  const dates = Array.from({ length: 14 }, (_, i) => addDays(today, i + 1));

  const [selectedType, setSelectedType] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const dateKey = selectedDate ? String(dates.findIndex(d => isSameDay(d, selectedDate))) : '';
  const unavailable = UNAVAILABLE[dateKey] || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <section id="consultation" className="py-24 bg-primary text-white overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} className="text-white" />
          </div>
          <h2 className="text-4xl font-serif font-bold mb-4">Consultation Booked!</h2>
          <p className="text-white/70 text-lg">
            {selectedDate && format(selectedDate, 'EEEE, MMMM d')} · {selectedTime} · 25 min online session
          </p>
          <p className="text-white/50 mt-2">A WhatsApp confirmation has been sent.</p>
        </div>
      </section>
    );
  }

  return (
    <section id="consultation" className="py-24 bg-primary text-white overflow-hidden relative">
      <div className="absolute top-0 right-0 w-1/2 h-full bg-white/5 -skew-x-12 translate-x-1/4" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-20 items-start">
          <div>
            <h2 className="text-4xl md:text-6xl font-serif font-bold mb-8">Expert <br />Consultation</h2>
            <p className="text-white/70 text-xl mb-12 leading-relaxed">
              25-minute online video session with our lead designers. Walk away with a clear plan and a confident budget.
            </p>

            <div className="space-y-8">
              <div className="flex items-start gap-6">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
                  <MessageSquare className="text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-1">Online only · 25 min</h4>
                  <p className="text-white/50">Video call from your home — no travel needed.</p>
                </div>
              </div>
              <div className="flex items-start gap-6">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
                  <Clock className="text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-1">Design brief in 24 hours</h4>
                  <p className="text-white/50">3 AI renders + quote ready by next day.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] p-8 md:p-10 text-primary shadow-2xl">
            <h3 className="text-2xl font-bold mb-6">Book Your Online Slot</h3>
            <form className="space-y-6" onSubmit={handleSubmit}>

              {/* Requirement type */}
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3 block">What do you need?</label>
                <div className="grid grid-cols-3 gap-2">
                  {types.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedType(t.id)}
                      className={`p-3 rounded-2xl border-2 transition-all text-left ${selectedType === t.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'}`}
                    >
                      <div className={`mb-1.5 transition-colors ${selectedType === t.id ? 'text-primary' : 'text-primary/40'}`}>{t.icon}</div>
                      <div className="font-bold text-xs leading-tight">{t.label}</div>
                      <div className="text-[10px] text-muted-foreground">{t.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                  <input
                    type="tel"
                    placeholder="+91 98XXX XXXXX"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 bg-secondary rounded-xl border-none focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                    required
                  />
                </div>
              </div>

              {/* Date picker */}
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3 block">Pick a Date</label>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {dates.map((date) => {
                    const isSelected = selectedDate && isSameDay(date, selectedDate);
                    return (
                      <button
                        key={date.toISOString()}
                        type="button"
                        onClick={() => { setSelectedDate(date); setSelectedTime(null); }}
                        className={`flex-shrink-0 flex flex-col items-center px-2.5 py-2 rounded-xl transition-all min-w-[44px] ${isSelected ? 'bg-primary text-white' : 'bg-secondary hover:bg-primary/10'}`}
                      >
                        <span className="text-[9px] font-bold uppercase">{format(date, 'EEE')}</span>
                        <span className="text-base font-bold">{format(date, 'd')}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time slots */}
              {selectedDate && (
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3 block">
                    Pick a Time <span className="normal-case font-normal">(9 AM – 7 PM)</span>
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {TIME_SLOTS.map((slot) => {
                      const isUnavailable = unavailable.includes(slot);
                      const isSelected = selectedTime === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isUnavailable}
                          onClick={() => setSelectedTime(slot)}
                          className={`py-2 rounded-lg text-xs font-medium transition-all ${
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
                </div>
              )}

              <button
                type="submit"
                disabled={!phone || !selectedDate || !selectedTime}
                className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:scale-[1.02] transition-transform shadow-xl shadow-primary/20 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {selectedDate && selectedTime
                  ? `Confirm · ${format(selectedDate, 'MMM d')} at ${selectedTime}`
                  : 'Select date & time to confirm'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ConsultationForm;
