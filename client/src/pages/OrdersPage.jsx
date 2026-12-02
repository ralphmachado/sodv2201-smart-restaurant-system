import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const { user } = useAuth();

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders');
      setOrders(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load orders');
    }
  };

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      fetchOrders();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    }
  };

  if (!user) {
    return <p style={{ padding: '1rem' }}>Please log in to view orders.</p>;
  }

  return (
    <div style={{ padding: '1rem', maxWidth: '800px', margin: '0 auto' }}>
      <h2>{user.role === 'admin' ? 'All Orders' : 'My Orders'}</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        orders.map((order) => (
          <div
            key={order._id}
            style={{ border: '1px solid #ccc', padding: '0.75rem', marginBottom: '0.75rem' }}
          >
            {user.role === 'admin' && order.userId && (
              <p>Customer: {order.userId.name} ({order.userId.email})</p>
            )}
            <p>Type: {order.orderType} | Status: {order.status}</p>
            <ul>
              {order.items.map((item, idx) => (
                <li key={idx}>
                  {item.name} x {item.quantity} (${Number(item.price).toFixed(2)})
                </li>
              ))}
            </ul>
            <p>Total: ${Number(order.totalAmount).toFixed(2)}</p>
            {user.role === 'admin' && (
              <select
                value={order.status}
                onChange={(e) => updateStatus(order._id, e.target.value)}
              >
                <option value="pending">pending</option>
                <option value="preparing">preparing</option>
                <option value="ready">ready</option>
                <option value="delivered">delivered</option>
              </select>
            )}
          </div>
        ))
      )}
    </div>
  );
}