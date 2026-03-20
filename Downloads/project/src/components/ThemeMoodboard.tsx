import React from 'react';
    import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

    const ThemeMoodboard = () => {
  const { addItem } = useCart();
  const navigate = useNavigate();
      const themes = [
        {
          name: 'Japandi Zen',
          colors: ['#F5F5F0', '#D2B48C', '#4A4A4A'],
          img: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&q=80&w=400',
          desc: 'Calm, clutter-free spaces for the mindful homeowner. Popular in HSR Layout and Whitefield apartments. Uses Kajaria Artico tiles and Jaquar slate-finish fixtures.',
          galleryTag: 'Japandi',
        },
        {
          name: 'Midnight Luxe',
          colors: ['#1A1A1A', '#C5A059', '#E5E5E5'],
          img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=400',
          desc: 'Dark drama with gold accents — for homeowners who want a five-star hotel feel. Paired with Hindware obsidian vanities and Jaquar Brushed Gold fixtures.',
          galleryTag: 'Luxe',
        },
        {
          name: 'Coastal Breeze',
          colors: ['#E0F2F1', '#FFFFFF', '#B0BEC5'],
          img: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=400',
          desc: 'Light, airy, and spa-inspired. Perfect for compact 2BHK bathrooms in Koramangala. Somany aqua tiles with chrome Cera fittings make the space feel twice as large.',
          galleryTag: 'Coastal',
        },
      ];

  const themeProducts: Record<string, Array<{ id: string; name: string; brand: string; price: string; priceNum: number; img: string }>> = {
    'Japandi Zen': [
      { id: 'japandi-tile', name: 'Kajaria Artico Matt White Tile', brand: 'Kajaria', price: '₹42/sqft', priceNum: 5040, img: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&q=80&w=400' },
      { id: 'japandi-fixture', name: 'Jaquar Slate Matte Faucet', brand: 'Jaquar', price: '₹8,200', priceNum: 8200, img: 'https://images.unsplash.com/photo-1585128719715-46776b56a0d1?auto=format&fit=crop&q=80&w=400' },
    ],
    'Midnight Luxe': [
      { id: 'luxe-vanity', name: 'Hindware Obsidian Vanity', brand: 'Hindware', price: '₹52,000', priceNum: 52000, img: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&q=80&w=400' },
      { id: 'luxe-fixture', name: 'Jaquar Brushed Gold Faucet', brand: 'Jaquar', price: '₹12,500', priceNum: 12500, img: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=400' },
    ],
    'Coastal Breeze': [
      { id: 'coastal-tile', name: 'Somany Aqua Gloss Tile', brand: 'Somany', price: '₹38/sqft', priceNum: 4560, img: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&q=80&w=400' },
      { id: 'coastal-fixture', name: 'Cera Chrome Series Faucet', brand: 'Cera', price: '₹6,800', priceNum: 6800, img: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&q=80&w=400' },
    ],
  };

  const shopThisLook = (themeName: string) => {
    const products = themeProducts[themeName] || [];
    products.forEach(p => addItem(p));
    navigate('/cart');
  };

      return (
        <section className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-serif font-bold text-primary mb-4">Design Themes</h2>
              <p className="text-muted-foreground">Curated moodboards for every personality.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-12">
              {themes.map((theme) => (
                <div key={theme.name} className="space-y-6">
                  <div className="relative aspect-[3/4] rounded-[2rem] overflow-hidden shadow-2xl">
                    <img src={theme.img} alt={theme.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
                      <h4 className="text-2xl font-serif font-bold text-white">{theme.name}</h4>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    {theme.colors.map((c) => (
                      <div key={c} className="w-full h-12 rounded-xl shadow-inner" style={{ backgroundColor: c }} />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{theme.desc}</p>
                  <button
                    onClick={() => shopThisLook(theme.name)}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline mt-1"
                  >
                    Shop this look →
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    };

    export default ThemeMoodboard;