import React, { useState } from 'react';
    import { motion } from 'framer-motion';
    import { ShoppingCart, Star, Filter } from 'lucide-react';
    import { toast } from 'react-toastify';
import { useCart } from '../context/CartContext';

    const Catalogue = () => {
  const { addItem } = useCart();
  const [activeCategory, setActiveCategory] = useState('Fixtures');
  const [activeStyle, setActiveStyle] = useState('');
  const [activeBudget, setActiveBudget] = useState('');
  const items = [
        { name: 'Jaquar Maze Rain Shower', brand: 'Jaquar', price: '₹14,500', priceNum: 14500, img: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&q=80&w=400', rating: 4.9 },
        { name: 'Hindware Floating Oak Vanity', brand: 'Hindware', price: '₹41,000', priceNum: 41000, img: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&q=80&w=400', rating: 4.8 },
        { name: 'Cera Smart LED Mirror', brand: 'Cera', price: '₹20,500', priceNum: 20500, img: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=400', rating: 5.0 },
        { name: 'Jaquar Matte Black Faucet', brand: 'Jaquar', price: '₹8,900', priceNum: 8900, img: 'https://images.unsplash.com/photo-1585128719715-46776b56a0d1?auto=format&fit=crop&q=80&w=400', rating: 4.7 },
      ];

  const addToCart = (item: typeof items[0]) => {
    addItem({
      id: item.name.replace(/\s+/g, '-').toLowerCase(),
      name: item.name,
      brand: item.brand,
      price: item.price,
      priceNum: item.priceNum,
      img: item.img,
    });
    toast.success(`${item.name} added to cart!`);
  };

      return (
        <section id="catalogue" className="py-24">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 md:mb-16 gap-4">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary">Product Catalogue</h2>
          <div className="flex gap-2 overflow-x-auto pb-1 w-full md:w-auto md:flex-wrap md:gap-3 scrollbar-hide">
            <div className="flex bg-secondary rounded-full p-1 flex-shrink-0">
              {['Fixtures', 'Tiles', 'Vanities'].map(cat => (
                <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-3 md:px-4 py-1.5 rounded-full text-xs md:text-sm font-bold transition-all whitespace-nowrap ${activeCategory === cat ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground hover:text-primary'}`}>{cat}</button>
              ))}
            </div>
            <div className="flex bg-secondary rounded-full p-1 flex-shrink-0">
              {['Minimal', 'Natural', 'Bold'].map(s => (
                <button key={s} onClick={() => setActiveStyle(activeStyle === s ? '' : s)} className={`px-3 md:px-4 py-1.5 rounded-full text-xs md:text-sm font-bold transition-all whitespace-nowrap ${activeStyle === s ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground hover:text-primary'}`}>{s}</button>
              ))}
            </div>
            <div className="flex bg-secondary rounded-full p-1 flex-shrink-0">
              {['Under ₹10K', '₹10K–₹50K', 'Above ₹50K'].map(b => (
                <button key={b} onClick={() => setActiveBudget(activeBudget === b ? '' : b)} className={`px-3 md:px-4 py-1.5 rounded-full text-xs md:text-sm font-bold transition-all whitespace-nowrap ${activeBudget === b ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground hover:text-primary'}`}>{b}</button>
              ))}
            </div>
          </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {items.map((item) => (
                <motion.div
                  key={item.name}
                  whileHover={{ y: -5 }}
                  className="group"
                >
                  <div className="relative aspect-square rounded-3xl overflow-hidden mb-4 bg-secondary">
                    <img src={item.img} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <button
                      onClick={() => addToCart(item)}
                      className="absolute bottom-4 right-4 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-xl opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all"
                    >
                      <ShoppingCart size={20} className="text-primary" />
                    </button>
                  </div>
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-bold text-primary text-sm">{item.name}</h4>
                    <div className="flex items-center gap-1 text-xs font-bold">
                      <Star size={12} className="fill-yellow-400 text-yellow-400" /> {item.rating}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-primary font-serif font-bold">{item.price}</p>
                    <span className="text-[10px] px-2 py-0.5 bg-primary/5 text-primary/60 rounded-full font-bold">{item.brand}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      );
    };

    export default Catalogue;
