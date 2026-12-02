const express = require('express');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const { verifyToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/', verifyToken, async (req, res) => {
  try {
    const { items, orderType } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order must contain at least one item' });
    }
    if (!['delivery', 'pickup'].includes(orderType)) {
      return res.status(400).json({ message: 'Order type must be delivery or pickup' });
    }

    let totalAmount = 0;
    const verifiedItems = [];

    for (const entry of items) {
      const qty = Number(entry.quantity);
      if (!entry.menuItemId || !qty || qty < 1) {
        return res.status(400).json({ message: 'Each item requires a valid menuItemId and quantity >= 1' });
      }

      const menuItem = await MenuItem.findById(entry.menuItemId);
      if (!menuItem || !menuItem.available) {
        return res.status(400).json({ message: 'One or more menu items are unavailable' });
      }

      totalAmount += menuItem.price * qty;
      verifiedItems.push({
        menuItemId: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: qty
      });
    }

    const order = await Order.create({
      userId: req.user.id,
      items: verifiedItems,
      totalAmount: Number(totalAmount.toFixed(2)),
      orderType,
      status: 'pending'
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/', verifyToken, async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      const allOrders = await Order.find()
        .populate('userId', 'name email')
        .sort({ createdAt: -1 });
      return res.json(allOrders);
    }

    const myOrders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(myOrders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/status', verifyToken, isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'preparing', 'ready', 'delivered'].includes(status)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const updated = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;