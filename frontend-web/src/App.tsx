import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Layout from './components/Layout';
import ShopSetup from './pages/ShopSetup';
import ProductManagement from './pages/ProductManagement';
import Orders from './pages/Orders';
import Marketplace from './pages/Marketplace';
import ProductDetails from './pages/ProductDetails';
import SellerProfile from './pages/SellerProfile';
import Cart from './pages/Cart';
import Chat from './pages/Chat';
import Dashboard from './pages/Dashboard';
import Shops from './pages/Shops';
import EmailVerification from './pages/EmailVerification';
import Auctions from './pages/Auctions';
import AuctionDetails from './pages/AuctionDetails';
import AiAssistantPage from './pages/AiAssistantPage';



const PrivateRoute = ({ children }: { children: React.ReactElement }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify-email" element={<EmailVerification />} />

            {/* Public/Protected Hybrid Layout */}
            <Route path="/" element={<Layout />}>
              <Route index element={<Marketplace />} />
              <Route path="products/:id" element={<ProductDetails />} />
              <Route path="shop/:id" element={<SellerProfile />} />
              <Route path="shops" element={<Shops />} />
              <Route path="auctions" element={<Auctions />} />
              <Route path="auctions/:id" element={<AuctionDetails />} />
              <Route path="cart" element={<Cart />} />
              <Route path="ai-assistant" element={<AiAssistantPage />} />

              {/* Seller Protected Routes */}
              <Route path="dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
              <Route path="products" element={<PrivateRoute><ProductManagement /></PrivateRoute>} />
              <Route path="orders" element={<PrivateRoute><Orders /></PrivateRoute>} />
              <Route path="shop" element={<PrivateRoute><ShopSetup /></PrivateRoute>} />
              <Route path="chat" element={<PrivateRoute><Chat /></PrivateRoute>} />
            </Route>
          </Routes>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
