import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  title?: string;
  price?: string;
  tag?: string;
  aspectRatio?: string;
}

const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({ 
  beforeImage, 
  afterImage, 
  title, 
  price, 
  tag,
  aspectRatio = "aspect-[4/5]"
}) => {
  const [sliderPos, setSliderPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const position = ((x - rect.left) / rect.width) * 100;
    setSliderPos(Math.min(Math.max(position, 0), 100));
  };

  return (
    <div className="group flex flex-col gap-4">
      <div 
        className={`relative ${aspectRatio} rounded-3xl overflow-hidden shadow-xl cursor-ew-resize bg-secondary`}
        ref={containerRef}
        onMouseMove={handleMove}
        onTouchMove={handleMove}
      >
        {/* After Image */}
        <img 
          src={afterImage} 
          alt={`${title} After`}
          className="absolute inset-0 w-full h-full object-cover"
        />
        
        {/* Before Image (Clipped) */}
        <div 
          className="absolute inset-0 w-full h-full overflow-hidden border-r-2 border-white/50 z-10"
          style={{ width: `${sliderPos}%` }}
        >
          <img 
            src={beforeImage} 
            alt={`${title} Before`}
            className="absolute inset-0 h-full object-cover grayscale brightness-75"
            style={{ width: containerRef.current?.offsetWidth, maxWidth: 'none' }}
          />
        </div>

        {/* Slider Handle */}
        <div 
          className="absolute top-0 bottom-0 w-0.5 bg-white z-20 pointer-events-none"
          style={{ left: `${sliderPos}%` }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 backdrop-blur-md rounded-full shadow-lg flex items-center justify-center">
            <div className="flex gap-0.5">
              <div className="w-0.5 h-3 bg-primary/30 rounded-full" />
              <div className="w-0.5 h-3 bg-primary/30 rounded-full" />
            </div>
          </div>
        </div>

        {tag && (
          <div className="absolute top-4 left-4 z-30 bg-white/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest text-primary border border-white/20">
            {tag}
          </div>
        )}

        <div className="absolute bottom-4 left-4 z-30 bg-black/20 backdrop-blur-md px-3 py-1 rounded-full text-white text-[10px] font-bold uppercase tracking-widest border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
          Before
        </div>
        <div className="absolute bottom-4 right-4 z-30 bg-black/20 backdrop-blur-md px-3 py-1 rounded-full text-white text-[10px] font-bold uppercase tracking-widest border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
          After
        </div>
      </div>

      {title && (
        <div className="px-2">
          <h4 className="text-lg font-bold text-primary mb-1">{title}</h4>
          <div className="flex justify-between items-center">
            <span className="text-primary/60 font-serif font-bold">{price}</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Transformation</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default BeforeAfterSlider;