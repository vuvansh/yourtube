import otpGenerator from "otp-generator";
import { sendOTP } from "../utils/sendOTP.js";
import mongoose from "mongoose";
import users from "../Modals/Auth.js";

// ===========================
// LOGIN
// ===========================
export const login = async (req, res) => {
  try {
    const { email, name, image, deviceId } = req.body;

    // Auto Theme (10 AM - 12 PM IST)
    const now = new Date();

    const hour = Number(
      now.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        hour12: false,
      })
    );

    const theme = hour >= 10 && hour < 12 ? "light" : "dark";

    let user = await users.findOne({ email });

    // New User
    if (!user) {
      user = await users.create({
        email,
        name,
        image,
        theme,
        deviceId,
        isVerified: true,
      });

      return res.status(200).json({
        success: true,
        result: user,
      });
    }

    // Update Theme
    user.theme = theme;

    // Same Device
    if (user.deviceId === deviceId) {
      await user.save();

      return res.status(200).json({
        success: true,
        result: user,
      });
    }

    // New Device → Send OTP
    const otp = otpGenerator.generate(6, {
      upperCaseAlphabets: false,
      lowerCaseAlphabets: false,
      specialChars: false,
    });

    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    user.isVerified = false;

    await user.save();

    await sendOTP(user.email, otp);

    return res.status(200).json({
      success: true,
      otpRequired: true,
      userid: user._id,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

// ===========================
// UPDATE PROFILE
// ===========================
export const updateprofile = async (req, res) => {
  const { id: _id } = req.params;
  const { channelname, description } = req.body;

  if (!mongoose.Types.ObjectId.isValid(_id)) {
    return res.status(404).json({
      message: "User unavailable",
    });
  }

  try {
    const updatedata = await users.findByIdAndUpdate(
      _id,
      {
        $set: {
          channelname,
          description,
        },
      },
      {
        new: true,
      }
    );

    return res.status(200).json(updatedata);
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
// ===========================
// UPGRADE PLAN
// ===========================
export const upgradePlan = async (req, res) => {
  try {
    const { id } = req.params;
    const { plan } = req.body;

    const validPlans = ["Free", "Bronze", "Silver", "Gold"];

    if (!validPlans.includes(plan)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Plan",
      });
    }

    const updatedUser = await users.findByIdAndUpdate(
      id,
      {
        $set: {
          plan,
        },
      },
      {
        new: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: `Plan upgraded to ${plan}`,
      result: updatedUser,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

// ===========================
// UPDATE THEME
// ===========================
export const updateTheme = async (req, res) => {
  try {
    const { id } = req.params;
    const { theme } = req.body;

    if (!["light", "dark"].includes(theme)) {
      return res.status(400).json({
        success: false,
        message: "Invalid theme",
      });
    }

    const updatedUser = await users.findByIdAndUpdate(
      id,
      {
        $set: {
          theme,
        },
      },
      {
        new: true,
      }
    );

    return res.status(200).json({
      success: true,
      result: updatedUser,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

// ===========================
// VERIFY OTP
// ===========================
export const verifyOTP = async (req, res) => {
  try {
    const { userid, otp, deviceId } = req.body;

    const user = await users.findById(userid);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.otp !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    if (new Date() > user.otpExpiry) {
      return res.status(400).json({
        success: false,
        message: "OTP Expired",
      });
    }

    user.isVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    user.deviceId = deviceId;

    await user.save();

    return res.status(200).json({
      success: true,
      result: user,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};