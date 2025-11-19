import { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";

export default function Leaderboard(){
  const [board,setBoard] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const q = new URLSearchParams(useLocation().search).get("code");

  useEffect(()=> {
    if(!q) {
      setLoading(false);
      return;
    }
    fetchLeaderboard();
    // Auto-refresh every 3 seconds
    const interval = setInterval(() => {
      fetchLeaderboard();
    }, 3000);
    return () => clearInterval(interval);
  },[q]);

  const fetchLeaderboard = async () => {
    if (!q) return;
    try {
      const response = await axios.get(`http://localhost:5000/api/quiz/${q}/leaderboard`);
      if(response.data.ok) {
        setBoard(response.data.leaderboard);
      }
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-purple-900 to-gray-900 text-white">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/6 p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">Leaderboard</h2>
            <button
              onClick={() => navigate("/dashboard")}
              className="bg-purple-700 px-4 py-2 rounded hover:bg-purple-600"
            >
              Back to Dashboard
            </button>
          </div>
          
          {loading ? (
            <p className="text-center text-gray-400 py-8">Loading leaderboard...</p>
          ) : board.length === 0 ? (
            <p className="text-center text-gray-400 py-8">No entries yet</p>
          ) : (
            <div className="space-y-2">
              {board.map((r) => (
                <div
                  key={r.rank}
                  className={`p-4 rounded-lg flex justify-between items-center ${
                    r.rank === 1
                      ? "bg-yellow-600/40 border-2 border-yellow-400"
                      : r.rank === 2
                      ? "bg-gray-500/40 border-2 border-gray-400"
                      : r.rank === 3
                      ? "bg-orange-600/40 border-2 border-orange-400"
                      : "bg-purple-800/30"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-xl w-10">
                      {r.rank === 1 ? "🥇" : r.rank === 2 ? "🥈" : r.rank === 3 ? "🥉" : `#${r.rank}`}
                    </span>
                    <span className="font-semibold">{r.username}</span>
                  </div>
                  <div className="flex gap-6 items-center">
                    <span className="text-yellow-300 font-semibold">{r.points} pts</span>
                    <span className="text-gray-300">{r.time}s</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
