import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Dashboard from "./pages/Dashboard";
import HostQuiz from "./pages/Hostquiz";
import JoinQuiz from "./pages/JoinQuiz";
import QuizPlayer from "./pages/QuizPlayer";
import Leaderboard from "./pages/Leaderboard";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/host" element={<HostQuiz />} />
        <Route path="/join" element={<JoinQuiz />} />
        <Route path="/quiz/:code" element={<QuizPlayer />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
      </Routes>
    </Router>
  );
}
