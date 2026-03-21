import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, Calendar } from 'lucide-react';
import { format, addDays, startOfToday, isSameDay } from 'date-fns';
import { useNavigate } from 'react-router-dom';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (date: Date, time: string) => void;
}

const TIME_SLOTS = [
  '9:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '1:00 PM', '2:00 PM',
  '3:00 PM', '4:00 PM', '5:00 PM',
  '6:00 PM', '7:00 PM',
];

// Simulate some unavailable slots
const UNAVAILABLE: Record<string, string[]> = {
  '0': ['9:00 AM', '2:00 PM'],
  '2': ['11:00 AM', '3:00 PM', '4:00 PM'],
  '4': ['10:00 AM', '1:00 PM'],
};

const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, onConfirm }) => {
  const navigate = useNavigate();
  const today = startOfToday();
  const dates = Array.from({ length: 14 }, (_, i) => addDays(today, i + 1));
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const dateKey = selectedDate ? String(dates.indexOf(selectedDate)) : '';
  const unavailable = UNAVAILABLE[dateKey] || [];

  const handleConfirm = () => {
    if (!selectedDate || !selectedTime) return;
    setConfirmed(true);
    setTimeout(() => {
      onConfirm(selectedDate, selectedTime);
      setConfirmed(false);
      setSelectedDate(null);
      setSelectedTime(null);
      onClose();
      navigate('/cart');
    }, 1500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg p-8 relative max-h-[90vh] overflow-y-auto"
          >
            <button onClick={onClose} className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center rounded-full bg-secondary hover:bg-primary/10 transition-colors">
              <X size={16} />
            </button>

            {confirmed ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 size={32} className="text-green-600" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Slot Booked!</h3>
                <p className="text-muted-foreground">
                  {selectedDate && format(selectedDate, 'EEE, MMM d')} at {selectedTime}
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-6">
                  <Calendar className="text-primary" />
                  <h3 className="text-xl font-bold">Book Site Visit</h3>
                </div>

                {/* Date strip */}
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Select Date</p>
                <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
                  {dates.map((date) => {
                    const isSelected = selectedDate && isSameDay(date, selectedDate);
                    return (
                      <button
                        key={date.toISOString()}
                        onClick={() => { setSelectedDate(date); setSelectedTime(null); }}
                        className={`flex-shrink-0 flex flex-col items-center px-3 py-2.5 rounded-xl transition-all min-w-[52px] ${isSelected ? 'bg-primary text-white shadow-lg' : 'bg-secondary hover:bg-primary/10'}`}
                      >
                        <span className="text-[10px] font-bold uppercase">{format(date, 'EEE')}</span>
                        <span className="text-lg font-bold">{format(date, 'd')}</span>
                        <span className="text-[10px]">{format(date, 'MMM')}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Time slots */}
                {selectedDate && (
                  <>
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Select Time</p>
                    <div className="grid grid-cols-3 gap-2 mb-6">
                      {TIME_SLOTS.map((slot) => {
                        const isUnavailable = unavailable.includes(slot);
                        const isSelected = selectedTime === slot;
                        return (
                          <button
                            key={slot}
                            disabled={isUnavailable}
                            onClick={() => setSelectedTime(slot)}
                            className={`py-2.5 rounded-xl text-sm font-medium transition-all ${
                              isUnavailable ? 'bg-secondary/50 text-muted-foreground/40 cursor-not-allowed' :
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

                {/* Fee callout */}
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm mb-6">
                  <p className="font-bold text-amber-900">₹500 site visit fee</p>
                  <p className="text-amber-700 text-xs mt-0.5">Fully redeemable if you proceed with your renovation — you don't lose a rupee.</p>
                </div>

                <button
                  onClick={handleConfirm}
                  disabled={!selectedDate || !selectedTime}
                  className="w-full bg-primary text-white py-4 rounded-2xl font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.01] transition-all shadow-xl shadow-primary/20"
                >
                  {selectedDate && selectedTime
                    ? `Confirm · ${format(selectedDate, 'MMM d')} at ${selectedTime} · ₹500`
                    : 'Select a date & time to continue'}
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default BookingModal;
