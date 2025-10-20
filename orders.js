const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Razorpay = require('razorpay');

const razor = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// create a razorpay order (client will pass total in rupees)
router.post('/create', async (req,res)=>{
  try{
    const { total, receipt } = req.body; // total in rupees
    const amount = Math.round(total * 100); // paise
    const options = {
      amount,
      currency: 'INR',
      receipt: receipt || ('rcpt_' + Date.now())
    };
    const rOrder = await razor.orders.create(options);
    res.json({ rOrder });
  }catch(e){ console.error(e); res.status(500).json({error:'failed to create order'}); }
});

// verify payment (client posts payment details after checkout)
const crypto = require('crypto');
router.post('/verify', async (req,res)=>{
  try{
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, items, total, customer } = req.body;
    const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
    hmac.update(razorpay_order_id + '|' + razorpay_payment_id);
    const generated = hmac.digest('hex');
    if(generated === razorpay_signature){
      const order = new Order({ orderId: 'ORD' + Date.now(), razorpayOrderId: razorpay_order_id, razorpayPaymentId: razorpay_payment_id, razorpaySignature: razorpay_signature, items, total, customer, status: 'paid' });
      await order.save();
      return res.json({ ok:true, orderId: order.orderId });
    }
    return res.status(400).json({ error:'Invalid signature' });
  }catch(e){ console.error(e); res.status(500).json({error:'verification failed'}); }
});

module.exports = router;
