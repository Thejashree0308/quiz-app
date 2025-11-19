import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Dashboard from "./pages/Dashboard";
import HostQuiz from "./pages/Hostquiz";
import HostDashboard from "./pages/HostDashboard";
import JoinQuiz from "./pages/JoinQuiz";
import QuizPage from "./pages/QuizPage";
import Leaderboard from "./pages/Leaderboard";
import Final from "./pages/Final";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<SignIn />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/host" element={<HostQuiz />} />
        <Route path="/host-dashboard/:code" element={<HostDashboard />} />
        <Route path="/join" element={<JoinQuiz />} />
        <Route path="/quiz/:code" element={<QuizPage />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/final" element={<Final />} />
      </Routes>
    </Router>
  );
}
