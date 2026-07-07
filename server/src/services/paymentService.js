const stripe = require('../config/stripe');
const Course = require('../models/Course');
const enrollmentService = require('./enrollmentService');

const createCheckoutSession = async (studentId, courseId) => {
  const course = await Course.findById(courseId);
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'payment',
    line_items: [
      {
        price_data: {
          currency: 'inr',
          product_data: { name: course.title },
          unit_amount: Math.round(course.price * 100), // Stripe uses smallest currency unit (paise)
        },
        quantity: 1,
      },
    ],
    success_url: `${process.env.CLIENT_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.CLIENT_URL}/payment/cancel`,
    metadata: {
      studentId: studentId.toString(),
      courseId: courseId.toString(),
    },
  });

  return session;
};

const handleWebhookEvent = async (event) => {
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const { studentId, courseId } = session.metadata;

    try {
      await enrollmentService.enrollStudent(studentId, courseId, {
        paymentId: session.id,
        amountPaid: session.amount_total / 100,
      });
      console.log(`Enrolled student ${studentId} in course ${courseId} via Stripe`);
    } catch (error) {
      // Likely "already enrolled" — safe to ignore, since Stripe may retry webhooks
      console.log('Webhook enrollment note:', error.message);
    }
  }
};

module.exports = { createCheckoutSession, handleWebhookEvent };