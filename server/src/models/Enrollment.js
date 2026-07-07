const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    paymentId: { type: String, default: 'manual' }, // 'manual' for now, Stripe session id later
    amountPaid: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Prevent duplicate enrollment in the same course
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Enrollment', enrollmentSchema);