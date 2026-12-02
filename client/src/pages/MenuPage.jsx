import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';

export default function MenuPage() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [orderType, setOrderType] = useState('pickup');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchMenu = async () => {
    try {
      const params = {};
      if (category) params.category = category;
      if (search) params.search = search;
      const res = await api.get('/menu', { params });
      setItems(res.data);
    } catch (err) {
      setError('Failed to load menu');
    }
  };

  useEffect(() => {
    fetchMenu();
  }, [category, search]);

  const addToCart = (item) => {
    setCart((prev) => {
      const found = prev.find((c) => c.menuItemId === item._id);
      if (found) {
        return prev.map((c) =>
          c.menuItemId === item._id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { menuItemId: item._id, name: item.name, price: item.price, quantity: 1 }];
    });
  };

  const placeOrder = async () => {
    setError('');
    setMessage('');
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await api.post('/orders', {
        items: cart.map((c) => ({ menuItemId: c.menuItemId, quantity: c.quantity })),
        orderType
      });
      setCart([]);
      setMessage('Order placed');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order');
    }
  };

  const total = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);

  return (
    <div style={{ padding: '1rem', maxWidth: '900px', margin: '0 auto' }}>
      <h2>Menu</h2>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <input
          type="text"
          placeholder="Search dish"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          <option value="appetizer">Appetizer</option>
          <option value="main">Main</option>
          <option value="dessert">Dessert</option>
          <option value="drink">Drink</option>
        </select>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {message && <p style={{ color: 'green' }}>{message}</p>}

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        <div>
          {items.map((item) => (
            <div
              key={item._id}
              style={{ border: '1px solid #ccc', padding: '0.75rem', marginBottom: '0.75rem' }}
            >
              <h3>{item.name} — ${Number(item.price).toFixed(2)}</h3>
              <p>{item.description}</p>
              <p>Category: {item.category} | {item.available ? 'Available' : 'Unavailable'}</p>
              <button disabled={!item.available} onClick={() => addToCart(item)}>
                Add to Order
              </button>
            </div>
          ))}
        </div>

        <div style={{ border: '1px solid #ccc', padding: '0.75rem', height: 'fit-content' }}>
          <h3>Current Order</h3>
          {cart.length === 0 ? (
            <p>No items selected</p>
          ) : (
            <>
              {cart.map((c) => (
                <div key={c.menuItemId}>
                  {c.name} x {c.quantity} (${(c.price * c.quantity).toFixed(2)})
                </div>
              ))}
              <p>Total: ${total.toFixed(2)}</p>
              <select value={orderType} onChange={(e) => setOrderType(e.target.value)}>
                <option value="pickup">Pickup</option>
                <option value="delivery">Delivery</option>
              </select>
              <button onClick={placeOrder} style={{ marginTop: '0.5rem', display: 'block' }}>
                Place Order
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}