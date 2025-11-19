import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

export default function HostDashboard() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuiz();
    fetchParticipants();
    fetchLeaderboard();
    
    // Poll for updates
    const interval = setInterval(() => {
      fetchParticipants();
      if (quiz?.status === "running" || quiz?.status === "closed") {
        fetchLeaderboard();
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [code, quiz?.status]);

  const fetchQuiz = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/quiz/${code}`);
      if (response.data.ok) {
        setQuiz(response.data.quiz);
      }
    } catch (error) {
      console.error("Error fetching quiz:", error);
      alert("Failed to load quiz");
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const fetchParticipants = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/quiz/${code}/participants`);
      if (response.data.ok) {
        setParticipants(response.data.participants);
      }
    } catch (error) {
      console.error("Error fetching participants:", error);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/quiz/${code}/leaderboard`);
      if (response.data.ok) {
        setLeaderboard(response.data.leaderboard);
      }
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
    }
  };

  const handleStartQuiz = async () => {
    try {
      const response = await axios.post(`http://localhost:5000/api/quiz/${code}/start`);
      if (response.data.ok) {
        setQuiz({ ...quiz, status: "running" });
        alert("Quiz started! Participants can now begin.");
      }
    } catch (error) {
      alert("Failed to start quiz: " + (error.response?.data?.error || error.message));
    }
  };

  const handleCloseQuiz = async () => {
    if (!window.confirm("Are you sure you want to close the quiz? This will prevent new submissions.")) {
      return;
    }
    try {
      const response = await axios.post(`http://localhost:5000/api/quiz/${code}/close`);
      if (response.data.ok) {
        setQuiz({ ...quiz, status: "closed" });
        fetchLeaderboard();
        alert("Quiz closed!");
      }
    } catch (error) {
      alert("Failed to close quiz: " + (error.response?.data?.error || error.message));
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    alert("Quiz code copied to clipboard!");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 to-gray-900 text-white flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 to-gray-900 text-white flex items-center justify-center">
        <div>Quiz not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 to-gray-900 text-white p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white/6 p-6 rounded-2xl mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-3xl font-bold mb-2">{quiz.title}</h1>
              <div className="flex items-center gap-4">
                <div className="text-lg">
                  Code: <span className="font-mono font-bold text-yellow-300">{code}</span>
                </div>
                <button
                  onClick={copyCode}
                  className="bg-purple-700 px-4 py-2 rounded hover:bg-purple-600 text-sm"
                >
                  Copy Code
                </button>
              </div>
              <div className="mt-2 text-gray-300">
                Status: <span className={`font-semibold ${
                  quiz.status === "waiting" ? "text-yellow-400" :
                  quiz.status === "running" ? "text-green-400" :
                  "text-red-400"
                }`}>
                  {quiz.status.toUpperCase()}
                </span>
              </div>
            </div>
            <div className="flex gap-3">
              {quiz.status === "waiting" && (
                <button
                  onClick={handleStartQuiz}
                  className="bg-green-600 px-6 py-3 rounded hover:bg-green-500"
                >
                  Start Quiz
                </button>
              )}
              {quiz.status === "running" && (
                <button
                  onClick={handleCloseQuiz}
                  className="bg-red-600 px-6 py-3 rounded hover:bg-red-500"
                >
                  Close Quiz
                </button>
              )}
              <button
                onClick={() => navigate("/dashboard")}
                className="bg-gray-600 px-6 py-3 rounded hover:bg-gray-500"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Participants Section */}
          <div className="bg-white/6 p-6 rounded-2xl">
            <h2 className="text-2xl font-bold mb-4">Participants ({participants.length})</h2>
            {participants.length === 0 ? (
              <p className="text-gray-400">No participants yet. Share the code to invite players!</p>
            ) : (
              <div className="space-y-2">
                {participants.map((p, idx) => (
                  <div key={idx} className="bg-purple-800/50 p-3 rounded flex justify-between items-center">
                    <span>{p.username}</span>
                    <span className="text-sm text-gray-400">
                      {new Date(p.joinedAt).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Leaderboard Section */}
          <div className="bg-white/6 p-6 rounded-2xl">
            <h2 className="text-2xl font-bold mb-4">Leaderboard</h2>
            {leaderboard.length === 0 ? (
              <p className="text-gray-400">
                {quiz.status === "waiting" 
                  ? "Leaderboard will appear after quiz starts"
                  : "No submissions yet"}
              </p>
            ) : (
              <div className="space-y-2">
                {leaderboard.map((entry) => (
                  <div
                    key={entry.rank}
                    className={`p-3 rounded flex justify-between items-center ${
                      entry.rank === 1 ? "bg-yellow-600/30" :
                      entry.rank === 2 ? "bg-gray-500/30" :
                      entry.rank === 3 ? "bg-orange-600/30" :
                      "bg-purple-800/30"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-bold w-8">#{entry.rank}</span>
                      <span>{entry.username}</span>
                    </div>
                    <div className="flex gap-4 text-sm">
                      <span className="text-yellow-300">{entry.points} pts</span>
                      <span className="text-gray-400">{entry.time}s</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quiz Info */}
        <div className="bg-white/6 p-6 rounded-2xl mt-6">
          <h2 className="text-xl font-bold mb-4">Quiz Details</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-gray-400">Timer Type</div>
              <div className="font-semibold">{quiz.timerType === "quiz" ? "Whole Quiz" : "Per Question"}</div>
            </div>
            <div>
              <div className="text-gray-400">Timer Value</div>
              <div className="font-semibold">{quiz.timerValue} seconds</div>
            </div>
            <div>
              <div className="text-gray-400">Questions</div>
              <div className="font-semibold">{quiz.questions?.length || 0}</div>
            </div>
            <div>
              <div className="text-gray-400">Host</div>
              <div className="font-semibold">{quiz.hostUsername}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

