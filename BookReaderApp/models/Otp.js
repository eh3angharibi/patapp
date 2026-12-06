import mongoose from "mongoose";

const OtpSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: [true, "phone is required"],
      index: true, // برای جستجوی سریع‌تر
    },
    code: {
      type: String,
      required: [true, "code is required"],
    },
    kind: {
      type: Number,
      required: [true, "kind is required"],
      default: 1,
      comment: "1 for register, 2 for login",
    },
    expiresAt: {
      type: Date,
      required: [true, "expiresAt is required"],
      index: { expireAfterSeconds: 0 }, // TTL index برای حذف خودکار
    },
    attempts: {
      type: Number,
      default: 0,
      max: 3, // حداکثر 3 تلاش ناموفق
    },
    ipAddress: {
      type: String,
      required: false,
    },
    timeToken: {
      type: String,
      required: false,
      index: true, // برای جستجوی سریع‌تر
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true, // برای جستجوی سریع‌تر
    },
    lastSent: {
      type: Number,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Index برای جستجوی سریع‌تر
OtpSchema.index({ phone: 1, code: 1 });

export default mongoose.models.Otp || mongoose.model("Otp", OtpSchema);
