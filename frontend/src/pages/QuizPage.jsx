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

  useEffect(()=>{
    axios.get(`http://localhost:5000/api/quiz/${code}`).then(r=>{
      if(r.data.ok){ setQuiz(r.data.quiz);
        if(r.data.quiz.timerType === "quiz") setTimeLeft(r.data.quiz.timerValue);
        else setTimeLeft(r.data.quiz.timerValue);
      } else { alert("Quiz not found"); navigate("/"); }
    }).catch(()=>{ alert("Quiz fetch failed"); navigate("/"); });
  },[]);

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

  const submitCurrent = async (moveNext=true) => {
    const q = quiz.questions[index];
    const payloadAnswer = { questionId: q.id, selected: selected };
    // store locally in memory to submit at end
    const localAns = JSON.parse(sessionStorage.getItem("answers")||"[]");
    localAns.push(payloadAnswer);
    sessionStorage.setItem("answers", JSON.stringify(localAns));
    setSelected([]);
    if(moveNext && index+1 < quiz.questions.length){
      setIndex(index+1);
      if(quiz.timerType === "question") setTimeLeft(quiz.timerValue);
    } else {
      // finish: compute timeTaken
      const start = quizStart || Date.now();
      const timeTaken = Math.floor((Date.now() - start)/1000);
      const answers = JSON.parse(sessionStorage.getItem("answers")||"[]");
      await axios.post(`http://localhost:5000/api/quiz/${code}/submit`, { username: user, answers, timeTakenSeconds: timeTaken }).catch(()=>{});
      sessionStorage.removeItem("answers");
      navigate(`/leaderboard?code=${code}`);
    }
  };

  const handleTimeUp = async () => {
    if(!quiz) return;
    if(quiz.timerType === "question"){
      await submitCurrent(true);
    } else {
      // whole quiz time up -> submit whatever collected
      const answers = JSON.parse(sessionStorage.getItem("answers")||"[]");
      const timeTaken = quiz.timerValue;
      await axios.post(`http://localhost:5000/api/quiz/${code}/submit`, { username: user, answers, timeTakenSeconds: timeTaken }).catch(()=>{});
      sessionStorage.removeItem("answers");
      navigate(`/leaderboard?code=${code}`);
    }
  };

  if(!quiz) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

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
