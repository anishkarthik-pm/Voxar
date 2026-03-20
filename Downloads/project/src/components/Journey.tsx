import React from 'react';
import { motion } from 'framer-motion';
import { Search, Coffee, PenTool, Hammer, Key } from 'lucide-react';

const Journey = () => {
  const steps = [
    { title: 'Discovery', desc: 'AI estimate, site photos & initial brief.', timeline: 'Day 1', icon: <Search /> },
    { title: 'Consultation', desc: 'Online session with your designer (25 min).', timeline: 'Day 2', icon: <Coffee /> },
    { title: 'Design', desc: '3 AI renders, material selection & quote approval.', timeline: 'Day 3', icon: <PenTool /> },
    { title: 'Execution', desc: 'Professional renovation with daily photo updates.', timeline: 'Day 4–6', icon: <Hammer /> },
    { title: 'Handover', desc: 'Final inspection, warranty cards & snag resolution.', timeline: 'Day 7', icon: <Key /> },
  ];

  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-20">
          <h2 className="text-4xl font-serif font-bold text-primary mb-4">The Bathscape Journey</h2>
          <p className="text-muted-foreground">From first click to final reveal — in just 7 days.</p>
        </div>

        <div className="relative">
          <div className="hidden lg:block absolute top-10 left-0 w-full h-0.5 bg-primary/5 z-0" />
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-12">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="relative flex flex-col items-center text-center group"
              >
                <div className="w-20 h-20 bg-white border-2 border-primary/5 rounded-3xl flex items-center justify-center text-primary mb-4 group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-xl shadow-primary/5 z-10">
                  {React.cloneElement(step.icon as React.ReactElement, { size: 32 })}
                </div>
                <div className="mb-2 px-3 py-1 bg-primary/5 rounded-full text-xs font-bold text-primary">
                  {step.timeline}
                </div>
                <h4 className="font-bold text-lg mb-2">{step.title}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                <div className="mt-4 text-primary/20 font-serif italic text-4xl">0{i + 1}</div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="text-center mt-16">
          <a
            href="#estimate"
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-full font-bold hover:scale-105 transition-transform shadow-xl shadow-primary/20 text-base"
          >
            Ready? Get your free estimate in 2 minutes →
          </a>
        </div>
      </div>
    </section>
  );
};

export default Journey;
