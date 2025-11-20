import { useEffect, useState } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";

export default function Leaderboard() {
  const [board, setBoard] = useState([]);
  const [loading, setLoading] = useState(true);
  const q = new URLSearchParams(useLocation().search).get("code");
  const currentUser = localStorage.getItem("username");

  useEffect(() => {
    if (!q) return;
    
    const fetchLeaderboard = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/quiz/${q}/leaderboard`);
        if (res.data.ok) {
          setBoard(res.data.leaderboard);
        }
      } catch (err) {
        console.error("Failed to fetch leaderboard");
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
    
    // Refresh leaderboard every 5 seconds
    const interval = setInterval(fetchLeaderboard, 5000);
    return () => clearInterval(interval);
  }, [q]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 to-gray-900 text-white">
        <div className="text-xl">Loading leaderboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-purple-900 to-gray-900 text-white">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
          <h2 className="text-3xl font-bold mb-6 text-center">🏆 Leaderboard</h2>
          
          {board.length === 0 ? (
            <div className="text-center text-gray-300 py-8">
              <p className="text-xl">No submissions yet</p>
              <p className="text-sm mt-2">Waiting for participants to complete the quiz...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/20">
                    <th className="text-left p-4 font-semibold">Rank</th>
                    <th className="text-left p-4 font-semibold">Player</th>
                    <th className="text-left p-4 font-semibold">Points</th>
                    <th className="text-left p-4 font-semibold">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {board.map((entry, index) => {
                    const isCurrentUser = entry.username === currentUser;
                    return (
                      <tr
                        key={index}
                        className={`border-b border-white/10 transition-colors ${
                          isCurrentUser
                            ? "bg-yellow-500/20 border-yellow-400/50"
                            : "hover:bg-white/5"
                        }`}
                      >
                        <td className="p-4">
                          <div className="flex items-center">
                            {entry.rank === 1 && <span className="text-2xl mr-2">🥇</span>}
                            {entry.rank === 2 && <span className="text-2xl mr-2">🥈</span>}
                            {entry.rank === 3 && <span className="text-2xl mr-2">🥉</span>}
                            <span className={`font-bold ${
                              entry.rank <= 3 ? "text-yellow-300" : ""
                            }`}>
                              #{entry.rank}
                            </span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center">
                            <span className={`font-semibold ${
                              isCurrentUser ? "text-yellow-300" : ""
                            }`}>
                              {entry.username}
                            </span>
                            {isCurrentUser && (
                              <span className="ml-2 px-2 py-1 bg-yellow-500/30 text-yellow-300 text-xs rounded-full">
                                You
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="font-semibold text-green-300">
                            {entry.points}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="text-blue-300">
                            {formatTime(entry.time)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          
          <div className="mt-6 text-center">
            <button
              onClick={() => window.location.reload()}
              className="bg-purple-600 hover:bg-purple-500 px-4 py-2 rounded-lg"
            >
              Refresh
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}