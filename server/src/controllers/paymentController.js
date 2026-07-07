const paymentService = require('../services/paymentService');
const stripe = require('../config/stripe');

const createCheckout = async (req, res, next) => {
  try {
    const session = await paymentService.createCheckoutSession(req.user._id, req.body.courseId);
    res.status(200).json({ success: true, data: { url: session.url } });
  } catch (error) {
    next(error);
  }
};

// Stripe webhook — NOTE: needs raw body, not JSON-parsed (configured in app.js)
const webhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.log('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  await paymentService.handleWebhookEvent(event);
  res.status(200).json({ received: true });
};

module.exports = { createCheckout, webhook };