import React from 'react';
import '@radix-ui/themes/styles.css';
import { Theme } from '@radix-ui/themes';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Home from './src/pages/Home.tsx';
import Gallery from './src/pages/Gallery.tsx';
import NotFound from './src/pages/NotFound.tsx';
import { CartProvider } from './src/context/CartContext.tsx';
import CartPage from './src/pages/Cart.tsx';
import ProfilePage from './src/pages/Profile.tsx';

const App: React.FC = () => {
  return (
    <Theme appearance="light" radius="large" scaling="100%">
      <CartProvider>
      <Router>
        <main className="min-h-screen font-sans">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <ToastContainer
            position="bottom-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </main>
      </Router>
      </CartProvider>
    </Theme>
  );
}

export default App;