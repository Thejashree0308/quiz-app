import { useEffect, useState } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";

export default function Leaderboard(){
  const [board,setBoard] = useState([]);
  const q = new URLSearchParams(useLocation().search).get("code");

  useEffect(()=> {
    if(!q) return;
    axios.get(`http://localhost:5000/api/quiz/${q}/leaderboard`).then(r=>{
      if(r.data.ok) setBoard(r.data.leaderboard);
    }).catch(()=>{});
  },[q]);

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-purple-900 to-gray-900 text-white">
      <div className="max-w-3xl mx-auto bg-white/6 p-6 rounded-2xl">
        <h2 className="text-2xl font-bold mb-4">Leaderboard</h2>
        <table className="w-full text-left">
          <thead>
            <tr className="text-gray-300">
              <th className="p-2">Rank</th>
              <th className="p-2">Username</th>
              <th className="p-2">Points</th>
              <th className="p-2">Time (s)</th>
            </tr>
          </thead>
          <tbody>
            {board.map((r,i)=>(
              <tr key={i} className="border-t border-white/10">
                <td className="p-2">{r.rank}</td>
                <td className="p-2">{r.username}</td>
                <td className="p-2">{r.points}</td>
                <td className="p-2">{r.time}</td>
              </tr>
            ))}
            {board.length===0 && <tr><td colSpan="4" className="p-3 text-center">No entries yet</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
