import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";

export default function Final() {
  const [searchParams] = useSearchParams();
  const code = searchParams.get("code");
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const username = localStorage.getItem("username") || "Player";

  useEffect(() => {
    if (code) {
      fetchLeaderboard();
      // Poll for leaderboard updates
      const interval = setInterval(() => {
        fetchLeaderboard();
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [code]);

  const fetchLeaderboard = async () => {
    if (!code) return;
    try {
      const response = await axios.get(`http://localhost:5000/api/quiz/${code}/leaderboard`);
      if (response.data.ok) {
        setLeaderboard(response.data.leaderboard);
      }
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const userRank = leaderboard.findIndex(entry => entry.username === username) + 1;
  const userEntry = leaderboard.find(entry => entry.username === username);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 to-gray-900 text-white p-6">
      <div className="max-w-4xl mx-auto">
        {/* Congratulations Section */}
        <div className="bg-white/6 p-8 rounded-2xl mb-6 text-center">
          <h2 className="text-4xl font-bold mb-4">🎉 Congratulations! 🎉</h2>
          {userEntry ? (
            <>
              <p className="text-2xl mb-2">You completed the quiz!</p>
              <div className="mt-4 space-y-2">
                <p className="text-xl">
                  <span className="text-yellow-300 font-bold">Rank: #{userRank}</span>
                </p>
                <p className="text-lg">
                  <span className="text-green-300 font-semibold">Points: {userEntry.points}</span>
                </p>
                <p className="text-lg">
                  <span className="text-blue-300">Time: {userEntry.time} seconds</span>
                </p>
              </div>
            </>
          ) : (
            <p className="text-lg text-gray-300">Your submission is being processed...</p>
          )}
        </div>

        {/* Leaderboard Section */}
        <div className="bg-white/6 p-6 rounded-2xl">
          <h3 className="text-2xl font-bold mb-4">Leaderboard</h3>
          {loading ? (
            <p className="text-center text-gray-400">Loading leaderboard...</p>
          ) : leaderboard.length === 0 ? (
            <p className="text-center text-gray-400">No submissions yet</p>
          ) : (
            <div className="space-y-2">
              {leaderboard.map((entry) => {
                const isCurrentUser = entry.username === username;
                return (
                  <div
                    key={entry.rank}
                    className={`p-4 rounded-lg flex justify-between items-center ${
                      entry.rank === 1
                        ? "bg-yellow-600/40 border-2 border-yellow-400"
                        : entry.rank === 2
                        ? "bg-gray-500/40 border-2 border-gray-400"
                        : entry.rank === 3
                        ? "bg-orange-600/40 border-2 border-orange-400"
                        : isCurrentUser
                        ? "bg-purple-700/50 border-2 border-purple-400"
                        : "bg-purple-800/30"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-xl w-10">
                        {entry.rank === 1 ? "🥇" : entry.rank === 2 ? "🥈" : entry.rank === 3 ? "🥉" : `#${entry.rank}`}
                      </span>
                      <span className={`font-semibold ${isCurrentUser ? "text-yellow-300" : ""}`}>
                        {entry.username}
                        {isCurrentUser && " (You)"}
                      </span>
                    </div>
                    <div className="flex gap-6 items-center">
                      <span className="text-yellow-300 font-semibold">{entry.points} pts</span>
                      <span className="text-gray-300">{entry.time}s</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex gap-4 justify-center">
          <button
            onClick={() => navigate("/dashboard")}
            className="bg-purple-700 px-6 py-3 rounded hover:bg-purple-600"
          >
            Back to Dashboard
          </button>
          {code && (
            <button
              onClick={() => navigate(`/leaderboard?code=${code}`)}
              className="bg-indigo-700 px-6 py-3 rounded hover:bg-indigo-600"
            >
              View Full Leaderboard
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

