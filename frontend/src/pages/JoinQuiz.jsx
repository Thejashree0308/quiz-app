import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function JoinQuiz() {
  const [quizCode, setQuizCode] = useState("");
  const [username, setUsername] = useState("");
  const navigate = useNavigate();

  const handleJoin = () => {
    const quizData = localStorage.getItem(`quiz_${quizCode}`);
    if (!quizData) {
      alert("Invalid quiz code!");
      return;
    }
    localStorage.setItem("joinedQuizCode", quizCode);
    localStorage.setItem("playerName", username || "Guest");
    navigate(`/quiz/${quizCode}`);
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
        className="bg-purple-700 px-6 py-3 rounded hover:bg-purple-600"
      >
        Join
      </button>
    </div>
  );
}
