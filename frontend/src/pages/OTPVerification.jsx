import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function OTPVerification() {
  const [otp, setOtp] = useState("");
  const navigate = useNavigate();

  const handleVerify = (e) => {
    e.preventDefault();
    if (otp === "1234") navigate("/choose-username");
    else alert("Invalid OTP");
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-primary">
      <h1 className="text-3xl mb-6">Enter OTP</h1>
      <form onSubmit={handleVerify} className="flex flex-col items-center gap-4">
        <input
          type="text"
          placeholder="Enter 4-digit OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          className="p-3 rounded-lg text-black"
        />
        <button type="submit" className="bg-accent px-6 py-3 rounded-lg">
          Verify
        </button>
      </form>
    </div>
  );
}
