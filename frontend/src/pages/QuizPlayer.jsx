import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

export default function QuizPlayer() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [allAnswers, setAllAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [quizStartTime, setQuizStartTime] = useState(null);
  const [questionStartTime, setQuestionStartTime] = useState(null);
  const timerRef = useRef(null);
  const username = localStorage.getItem("username");

  useEffect(() => {
    if (!username) {
      navigate("/join");
      return;
    }
    
    const fetchQuiz = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/quiz/${code}`);
        if (res.data.ok) {
          setQuiz(res.data.quiz);
          const now = Date.now();
          setQuizStartTime(now);
          setQuestionStartTime(now);
          
          if (res.data.quiz.timerType === "quiz") {
            setTimeLeft(res.data.quiz.timerValue);
          } else {
            setTimeLeft(res.data.quiz.timerValue);
          }
        } else {
          alert("Quiz not found");
          navigate("/join");
        }
      } catch (err) {
        alert("Failed to load quiz");
        navigate("/join");
      }
    };

    fetchQuiz();
  }, [code, username, navigate]);

  useEffect(() => {
    if (timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && quiz) {
      handleTimeUp();
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [timeLeft, quiz]);

  const handleAnswerSelect = (option) => {
    setSelectedAnswers(prev => {
      if (prev.includes(option)) {
        return prev.filter(ans => ans !== option);
      } else {
        return [...prev, option];
      }
    });
  };

  const handleNextQuestion = () => {
    // Save current answer
    const answer = {
      questionId: quiz.questions[currentQuestion].id,
      selected: selectedAnswers
    };
    
    const newAllAnswers = [...allAnswers, answer];
    setAllAnswers(newAllAnswers);
    setSelectedAnswers([]);

    if (currentQuestion + 1 < quiz.questions.length) {
      setCurrentQuestion(prev => prev + 1);
      setQuestionStartTime(Date.now());
      
      // Reset timer for per-question mode
      if (quiz.timerType === "question") {
        setTimeLeft(quiz.timerValue);
      }
    } else {
      // Quiz completed
      submitQuiz(newAllAnswers);
    }
  };

  const handleTimeUp = () => {
    if (quiz.timerType === "question") {
      // Auto-submit current question and move to next
      handleNextQuestion();
    } else {
      // Whole quiz time up - submit all answers
      const finalAnswers = [...allAnswers];
      if (selectedAnswers.length > 0) {
        finalAnswers.push({
          questionId: quiz.questions[currentQuestion].id,
          selected: selectedAnswers
        });
      }
      submitQuiz(finalAnswers);
    }
  };

  const submitQuiz = async (answers) => {
    const timeTaken = Math.floor((Date.now() - quizStartTime) / 1000);
    
    try {
      const res = await axios.post(`http://localhost:5000/api/quiz/${code}/submit`, {
        username,
        answers,
        timeTakenSeconds: timeTaken
      });
      
      if (res.data.ok) {
        navigate(`/leaderboard?code=${code}`);
      } else {
        alert("Failed to submit quiz");
      }
    } catch (err) {
      alert("Failed to submit quiz");
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 to-gray-900 text-white">
        <div className="text-xl">Loading quiz...</div>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 to-gray-900 text-white p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/10 rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">{quiz.title}</h1>
            <div className="text-right">
              <div className="text-lg font-semibold text-yellow-300">
                Time: {formatTime(timeLeft)}
              </div>
              <div className="text-sm text-gray-300">
                Question {currentQuestion + 1} of {quiz.questions.length}
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-xl mb-4">{question.text}</h2>
            
            <div className="space-y-3">
              {question.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(option)}
                  className={`w-full text-left p-4 rounded-lg transition-colors ${
                    selectedAnswers.includes(option)
                      ? "bg-blue-600 border-2 border-blue-400"
                      : "bg-purple-700 hover:bg-purple-600 border-2 border-transparent"
                  }`}
                >
                  <div className="flex items-center">
                    <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                      selectedAnswers.includes(option)
                        ? "bg-blue-400 border-blue-400"
                        : "border-gray-400"
                    }`}></div>
                    {option}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-300">
              Points: {question.points}
            </div>
            
            <button
              onClick={handleNextQuestion}
              className="bg-green-600 hover:bg-green-500 px-6 py-3 rounded-lg font-semibold"
            >
              {currentQuestion + 1 === quiz.questions.length ? "Submit Quiz" : "Next Question"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}