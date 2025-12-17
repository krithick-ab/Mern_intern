import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from './CartContext'; // Import useCart

function Header({ isHomePage }) {
  const { cartItems } = useCart();
  const cartItemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <header>
      <h1>Groc</h1>
      <nav>
        <ul>
          <li><Link to="/">Home</Link></li>
          <li><Link to="/products">Products</Link></li>
          <li><Link to="/about">About Us</Link></li>
          <li><Link to="/contact">Contact Us</Link></li>
          <li><Link to="/cart">Cart ({cartItemCount})</Link></li> {/* Cart link */}
          {isHomePage && <li><Link to="/login">Login</Link></li>}
        </ul>
      </nav>
    </header>
  );
}

export default Header;