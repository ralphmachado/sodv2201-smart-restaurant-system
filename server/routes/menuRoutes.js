const express = require('express');
const MenuItem = require('../models/MenuItem');
const { verifyToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { category, dietary, search, maxPrice } = req.query;
    const filter = {};

    if (category) {
      filter.category = category;
    }
    if (dietary) {
      filter.dietary = { $in: [dietary] };
    }
    if (maxPrice) {
      filter.price = { $lte: Number(maxPrice) };
    }
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    const items = await MenuItem.find(filter).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const { name, category, description, ingredients, price, dietary, isSpecial, available } = req.body;
    if (!name || !category || !description || price === undefined || Number(price) <= 0) {
      return res.status(400).json({ message: 'Valid name, category, description, and positive price are required' });
    }

    const item = await MenuItem.create({
      name,
      category,
      description,
      ingredients: Array.isArray(ingredients) ? ingredients : [],
      price: Number(price),
      dietary: Array.isArray(dietary) ? dietary : [],
      isSpecial: Boolean(isSpecial),
      available: available !== undefined ? Boolean(available) : true
    });

    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    if (req.body.price !== undefined && Number(req.body.price) <= 0) {
      return res.status(400).json({ message: 'Price must be greater than 0' });
    }

    const updated = await MenuItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!updated) {
      return res.status(404).json({ message: 'Menu item not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const deleted = await MenuItem.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Menu item not found' });
    }
    res.json({ message: 'Menu item deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;