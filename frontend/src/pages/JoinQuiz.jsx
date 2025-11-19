import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function JoinQuiz() {
  const [quizCode, setQuizCode] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleJoin = async () => {
    if (!quizCode.trim()) {
      alert("Please enter a quiz code");
      return;
    }
    if (!username.trim()) {
      alert("Please enter your name");
      return;
    }

    setLoading(true);
    try {
      // First, check if quiz exists
      const quizResponse = await axios.get(`http://localhost:5000/api/quiz/${quizCode}`);
      if (!quizResponse.data.ok) {
        alert("Quiz not found!");
        setLoading(false);
        return;
      }

      const quiz = quizResponse.data.quiz;
      if (quiz.status === "closed") {
        alert("This quiz has been closed");
        setLoading(false);
        return;
      }

      // Join as participant
      const joinResponse = await axios.post(`http://localhost:5000/api/quiz/${quizCode}/join`, {
        username: username.trim()
      });

      if (joinResponse.data.ok) {
        localStorage.setItem("joinedQuizCode", quizCode);
        localStorage.setItem("playerName", username.trim());
        localStorage.setItem("username", username.trim());
        
        if (quiz.status === "waiting") {
          alert("Joined successfully! Waiting for host to start the quiz.");
          // Could navigate to a waiting room or stay here
        }
        navigate(`/quiz/${quizCode}`);
      } else {
        alert("Failed to join: " + (joinResponse.data.error || "Unknown error"));
      }
    } catch (error) {
      console.error("Error joining quiz:", error);
      alert("Error joining quiz: " + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-900 to-gray-900 text-white">
      <h1 className="text-3xl font-bold mb-4">Join a Quiz</h1>
      <input
        type="text"
        placeholder="Enter your name"
        className="text-black p-2 mb-3 rounded w-64"
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        type="text"
        placeholder="Enter 5-digit code"
        className="text-black p-2 mb-3 rounded w-64"
        onChange={(e) => setQuizCode(e.target.value)}
      />
      <button
        onClick={handleJoin}
        disabled={loading}
        className="bg-purple-700 px-6 py-3 rounded hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "Joining..." : "Join"}
      </button>
    </div>
  );
}
