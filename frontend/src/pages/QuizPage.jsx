import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

export default function QuizPage(){
  const { code } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState([]);
  const [timeLeft, setTimeLeft] = useState(null);
  const [quizStart, setQuizStart] = useState(null);
  const tickRef = useRef(null);
  const user = localStorage.getItem("username") || prompt("Enter your name") || "Player";

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/quiz/${code}`);
        if (response.data.ok) {
          const quizData = response.data.quiz;
          setQuiz(quizData);
          
          // Check if quiz is waiting
          if (quizData.status === "waiting") {
            alert("Quiz has not started yet. Please wait for the host to start the quiz.");
            // Poll for quiz start
            const pollInterval = setInterval(async () => {
              const pollResponse = await axios.get(`http://localhost:5000/api/quiz/${code}`);
              if (pollResponse.data.ok && pollResponse.data.quiz.status === "running") {
                clearInterval(pollInterval);
                setQuiz(pollResponse.data.quiz);
                setQuizStart(Date.now());
                if (pollResponse.data.quiz.timerType === "quiz") {
                  setTimeLeft(pollResponse.data.quiz.timerValue);
                } else {
                  setTimeLeft(pollResponse.data.quiz.timerValue);
                }
              }
            }, 2000);
            return () => clearInterval(pollInterval);
          }
          
          // Check if quiz is closed
          if (quizData.status === "closed") {
            alert("This quiz has been closed.");
            navigate(`/leaderboard?code=${code}`);
            return;
          }
          
          // Quiz is running, start timer
          setQuizStart(Date.now());
          if (quizData.timerType === "quiz") {
            setTimeLeft(quizData.timerValue);
          } else {
            setTimeLeft(quizData.timerValue);
          }
        } else {
          alert("Quiz not found");
          navigate("/");
        }
      } catch (error) {
        console.error("Quiz fetch failed:", error);
        alert("Quiz fetch failed");
        navigate("/");
      }
    };
    
    fetchQuiz();
  }, [code, navigate]);

  useEffect(()=>{
    if(timeLeft==null) return;
    tickRef.current = setInterval(()=>{
      setTimeLeft(t=> {
        if(t <= 1){
          clearInterval(tickRef.current);
          handleTimeUp();
          return 0;
        }
        return t-1;
      });
    },1000);
    return ()=> clearInterval(tickRef.current);
  },[timeLeft]);

  const handleSelect = (opt) => {
    setSelected(prev => prev.includes(opt) ? prev.filter(p=>p!==opt) : [...prev,opt]);
  };

  const submitCurrent = async (moveNext = true) => {
    if (!quiz || quiz.status !== "running") {
      alert("Quiz is not running");
      return;
    }

    const q = quiz.questions[index];
    const payloadAnswer = { questionId: q.id, selected: selected };
    
    // Store locally in memory to submit at end
    const localAns = JSON.parse(sessionStorage.getItem("answers") || "[]");
    localAns.push(payloadAnswer);
    sessionStorage.setItem("answers", JSON.stringify(localAns));
    setSelected([]);
    
    if (moveNext && index + 1 < quiz.questions.length) {
      setIndex(index + 1);
      if (quiz.timerType === "question") {
        setTimeLeft(quiz.timerValue);
      }
    } else {
      // Finish: compute timeTaken and submit
      const start = quizStart || Date.now();
      const timeTaken = Math.floor((Date.now() - start) / 1000);
      const answers = JSON.parse(sessionStorage.getItem("answers") || "[]");
      
      try {
        const response = await axios.post(`http://localhost:5000/api/quiz/${code}/submit`, {
          username: user,
          answers,
          timeTakenSeconds: timeTaken
        });
        
        if (response.data.ok) {
          sessionStorage.removeItem("answers");
          navigate(`/final?code=${code}`);
        } else {
          alert("Failed to submit: " + (response.data.error || "Unknown error"));
        }
      } catch (error) {
        console.error("Submit error:", error);
        alert("Error submitting quiz: " + (error.response?.data?.error || error.message));
      }
    }
  };

  const handleTimeUp = async () => {
    if (!quiz || quiz.status !== "running") return;
    
    if (quiz.timerType === "question") {
      await submitCurrent(true);
    } else {
      // Whole quiz time up -> submit whatever collected
      const answers = JSON.parse(sessionStorage.getItem("answers") || "[]");
      const timeTaken = quiz.timerValue;
      
      try {
        const response = await axios.post(`http://localhost:5000/api/quiz/${code}/submit`, {
          username: user,
          answers,
          timeTakenSeconds: timeTaken
        });
        
        if (response.data.ok) {
          sessionStorage.removeItem("answers");
          navigate(`/final?code=${code}`);
        } else {
          alert("Failed to submit: " + (response.data.error || "Unknown error"));
        }
      } catch (error) {
        console.error("Submit error:", error);
        alert("Error submitting quiz: " + (error.response?.data?.error || error.message));
      }
    }
  };

  if (!quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 to-gray-900 text-white">
        <div>Loading...</div>
      </div>
    );
  }

  if (quiz.status === "waiting") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 to-gray-900 text-white">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Waiting for quiz to start...</h2>
          <p className="text-gray-400">The host will start the quiz soon.</p>
        </div>
      </div>
    );
  }

  if (quiz.status === "closed") {
    navigate(`/leaderboard?code=${code}`);
    return null;
  }

  const q = quiz.questions[index];

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-purple-900 to-gray-900 text-white">
      <div className="max-w-3xl mx-auto bg-white/6 p-6 rounded-2xl">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">{quiz.title}</h2>
          <div className="text-yellow-300 font-semibold">Time left: {timeLeft}s</div>
        </div>

        <div className="mt-4">
          <div className="text-lg mb-3">Q{index+1}. {q.text}</div>
          <div className="grid gap-2">
            {q.options.map((opt,i)=>(
              <button key={i} className={`text-left p-3 rounded ${selected.includes(opt)? "bg-indigo-600":"bg-purple-700"}`} onClick={()=>handleSelect(opt)}>
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3 mt-4">
          <button onClick={()=>submitCurrent(true)} className="bg-green-600 px-4 py-2 rounded">Submit & Next</button>
          <button onClick={()=>submitCurrent(false)} className="bg-gray-600 px-4 py-2 rounded">Save Answer</button>
        </div>
      </div>
    </div>
  )
}
