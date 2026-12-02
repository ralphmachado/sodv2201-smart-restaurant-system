import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';

export default function AdminPage() {
  const { user } = useAuth();
  const [menuItems, setMenuItems] = useState([]);
  const [users, setUsers] = useState([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('main');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [menuRes, usersRes] = await Promise.all([
        api.get('/menu'),
        api.get('/auth/users')
      ]);
      setMenuItems(menuRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin data');
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadData();
    }
  }, [user]);

  const handleAddItem = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/menu', {
        name,
        category,
        description,
        price: Number(price)
      });
      setName('');
      setDescription('');
      setPrice('');
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add menu item');
    }
  };

  const toggleAvailability = async (item) => {
    try {
      await api.put(`/menu/${item._id}`, { available: !item.available });
      loadData();
    } catch (err) {
      setError('Failed to update item');
    }
  };

  const deleteMenuItem = async (id) => {
    try {
      await api.delete(`/menu/${id}`);
      loadData();
    } catch (err) {
      setError('Failed to delete item');
    }
  };

  const deleteUser = async (id) => {
    try {
      await api.delete(`/auth/users/${id}`);
      loadData();
    } catch (err) {
      setError('Failed to delete user');
    }
  };

  if (user?.role !== 'admin') {
    return <p style={{ padding: '1rem' }}>Admin access only.</p>;
  }

  return (
    <div style={{ padding: '1rem', maxWidth: '850px', margin: '0 auto' }}>
      <h2>Admin Dashboard</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <h3>Add Menu Item</h3>
      <form
        onSubmit={handleAddItem}
        style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxWidth: '400px', marginBottom: '2rem' }}
      >
        <input
          type="text"
          placeholder="Dish name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="appetizer">Appetizer</option>
          <option value="main">Main</option>
          <option value="dessert">Dessert</option>
          <option value="drink">Drink</option>
        </select>
        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
        <input
          type="number"
          step="0.01"
          min="0.01"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />
        <button type="submit">Add Dish</button>
      </form>

      <h3>Manage Menu</h3>
      {menuItems.map((item) => (
        <div
          key={item._id}
          style={{ border: '1px solid #ccc', padding: '0.5rem', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between' }}
        >
          <span>
            {item.name} (${Number(item.price).toFixed(2)}) — {item.available ? 'Available' : 'Sold Out'}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={() => toggleAvailability(item)}>Toggle Status</button>
            <button onClick={() => deleteMenuItem(item._id)}>Delete</button>
          </div>
        </div>
      ))}

      <h3 style={{ marginTop: '2rem' }}>Manage Users</h3>
      {users.map((u) => (
        <div
          key={u._id}
          style={{ border: '1px solid #ccc', padding: '0.5rem', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between' }}
        >
          <span>{u.name} ({u.email}) — {u.role}</span>
          {u._id !== user.id && (
            <button onClick={() => deleteUser(u._id)}>Delete User</button>
          )}
        </div>
      ))}
    </div>
  );
}