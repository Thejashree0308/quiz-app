import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ChooseUsername() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const takenNames = ["Padma", "QuizMaster", "Admin"]; 

  const handleSubmit = (e) => {
    e.preventDefault();
    if (takenNames.includes(username)) {
      alert("Username already exists. Please choose another.");
      return;
    }
    if (password.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }
    navigate("/dashboard");
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-primary">
      <h1 className="text-3xl mb-6">Create Your Account</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          type="text"
          placeholder="Choose username"
          className="p-3 rounded-lg text-black"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          placeholder="Set a strong password"
          className="p-3 rounded-lg text-black"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit" className="bg-accent px-6 py-3 rounded-lg">
          Continue
        </button>
      </form>
    </div>
  );
}
