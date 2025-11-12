import { useNavigate } from "react-router-dom";

export default function Dashboard(){
  const navigate = useNavigate();
  const username = localStorage.getItem("username") || "Player";
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-gray-900 text-white flex items-center justify-center p-6">
      <div className="bg-white/6 p-10 rounded-3xl shadow-2xl w-full max-w-xl text-center">
        <h1 className="text-4xl font-bold mb-2">Welcome, {username}</h1>
        <p className="text-gray-300 mb-6">Host or join a quiz</p>
        <div className="flex gap-6 justify-center">
          <button onClick={()=>navigate("/host")} className="px-6 py-3 bg-purple-600 rounded-lg">Host a Quiz</button>
          <button onClick={()=>navigate("/join")} className="px-6 py-3 bg-indigo-600 rounded-lg">Join a Quiz</button>
        </div>
      </div>
    </div>
  )
}
