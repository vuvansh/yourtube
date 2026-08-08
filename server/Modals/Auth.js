import mongoose from "mongoose";

const userschema = mongoose.Schema({
  email: {
    type: String,
    required: true,
  },

  name: {
    type: String,
  },

  channelname: {
    type: String,
  },

  description: {
    type: String,
  },

  image: {
    type: String,
  },

  joinedon: {
    type: Date,
    default: Date.now,
  },

  // Subscription
  plan: {
    type: String,
    enum: ["Free", "Bronze", "Silver", "Gold"],
    default: "Free",
  },

  // Theme
  theme: {
    type: String,
    enum: ["light", "dark"],
    default: "dark",
  },

  // Downloads
  downloadCount: {
    type: Number,
    default: 0,
  },

  lastDownloadDate: {
    type: Date,
    default: null,
  },

  // OTP
  otp: {
    type: String,
    default: null,
  },

  otpExpiry: {
    type: Date,
    default: null,
  },

  isVerified: {
    type: Boolean,
    default: true,
  },

  // ✅ NEW
  deviceId: {
    type: String,
    default: "",
  },
});

export default mongoose.model("user", userschema);