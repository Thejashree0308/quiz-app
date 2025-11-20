import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function JoinQuiz() {
  const [quizCode, setQuizCode] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleJoin = async () => {
    if (!username.trim() || !quizCode.trim()) {
      alert("Please enter both name and quiz code");
      return;
    }
    
    setLoading(true);
    try {
      // First check if quiz exists
      const quizRes = await axios.get(`http://localhost:5000/api/quiz/${quizCode}`);
      if (!quizRes.data.ok) {
        alert("Quiz not found!");
        setLoading(false);
        return;
      }

      // Join the quiz
      const joinRes = await axios.post(`http://localhost:5000/api/quiz/${quizCode}/join`, {
        username: username.trim()
      });

      if (joinRes.data.ok) {
        localStorage.setItem("username", username.trim());
        localStorage.setItem("quizCode", quizCode);
        navigate(`/quiz/${quizCode}`);
      } else {
        alert(joinRes.data.error || "Failed to join quiz");
      }
    } catch (err) {
      alert("Failed to join quiz. Please check the code and try again.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-900 to-gray-900 text-white">
      <h1 className="text-3xl font-bold mb-4">Join a Quiz</h1>
      <input
        type="text"
        placeholder="Enter your name"
        className="text-black p-2 mb-3 rounded w-64"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        type="text"
        placeholder="Enter 5-digit code"
        className="text-black p-2 mb-3 rounded w-64"
        value={quizCode}
        onChange={(e) => setQuizCode(e.target.value)}
      />
      <button
        onClick={handleJoin}
        disabled={loading}
        className="bg-purple-700 px-6 py-3 rounded hover:bg-purple-600 disabled:opacity-50"
      >
        {loading ? "Joining..." : "Join"}
      </button>
    </div>
  );
}