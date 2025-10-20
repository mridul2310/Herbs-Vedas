const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// GET /api/products - list + optional query
router.get('/', async (req,res)=>{
  const { q, category } = req.query;
  let filter = {};
  if(category && category !== 'all') filter.category = category;
  if(q) filter.$or = [{title: new RegExp(q,'i')},{desc: new RegExp(q,'i')}];
  const products = await Product.find(filter).sort({createdAt:-1});
  res.json(products);
});

// GET single
router.get('/:id', async (req,res)=>{
  const p = await Product.findById(req.params.id);
  if(!p) return res.status(404).json({error:'Not found'});
  res.json(p);
});

// Admin-only: create/update/delete (protected via simple token or JWT in admin router)
router.post('/', async (req,res)=>{
  const p = new Product(req.body);
  await p.save();
  res.json(p);
});

router.put('/:id', async (req,res)=>{
  const p = await Product.findByIdAndUpdate(req.params.id, req.body, {new:true});
  res.json(p);
});

router.delete('/:id', async (req,res)=>{
  await Product.findByIdAndDelete(req.params.id);
  res.json({ok:true});
});

module.exports = router;
