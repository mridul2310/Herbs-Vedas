const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const bcrypt = require('bcryptjs');

// VERY SIMPLE auth for demo - replace with proper JWT / users in production
const ADMKEY = process.env.ADMIN_PASSWORD_HASH || null; // store hashed password in .env

async function checkAdmin(req,res,next){
  const token = req.headers['x-admin-token'];
  if(!ADMKEY){ // if no hash set, allow when token equals "admin-demo"
    if(token === 'admin-demo') return next();
    return res.status(401).json({error:'admin auth required'});
  }
  const ok = await bcrypt.compare(token, ADMKEY);
  if(ok) return next();
  return res.status(401).json({error:'invalid admin token'});
}

router.use(checkAdmin);

router.get('/orders', async (req,res)=>{
  const orders = await Order.find().sort({createdAt:-1});
  res.json(orders);
});

router.get('/products', async (req,res)=>{
  const products = await Product.find().sort({createdAt:-1});
  res.json(products);
});

router.post('/products', async (req,res)=>{
  const p = new Product(req.body);
  await p.save();
  res.json(p);
});

router.put('/products/:id', async (req,res)=>{
  const p = await Product.findByIdAndUpdate(req.params.id, req.body, {new:true});
  res.json(p);
});

router.delete('/products/:id', async (req,res)=>{
  await Product.findByIdAndDelete(req.params.id);
  res.json({ok:true});
});

module.exports = router;
