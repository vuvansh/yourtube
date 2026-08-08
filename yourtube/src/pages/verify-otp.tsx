import { useState } from "react";
import axiosInstance from "@/lib/axiosinstance";
import { useUser } from "@/lib/AuthContext";

const getDeviceId = () => {
  return localStorage.getItem("deviceId");
};

export default function VerifyOTP() {
  const [otp, setOtp] = useState("");
  const { login } = useUser();

  const verify = async () => {
    try {
      const userid = localStorage.getItem("otpUserId");

      const { data } = await axiosInstance.post("/user/verify-otp", {
        userid,
        otp,
        deviceId: getDeviceId(),
      });

      if (data.success) {
        login(data.result);

        localStorage.removeItem("otpUserId");

        alert("Login Successful");

        window.location.href = "/";
      }
    } catch (error) {
      alert("Invalid OTP");
      console.error(error);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="border rounded-lg p-6 w-96 shadow-lg">
        <h2 className="text-2xl font-bold mb-4 text-center">
          Verify OTP
        </h2>

        <input
          type="text"
          placeholder="Enter OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          className="border rounded w-full p-2"
        />

        <button
          onClick={verify}
          className="bg-red-600 text-white w-full mt-4 py-2 rounded"
        >
          Verify OTP
        </button>
      </div>
    </div>
  );
}