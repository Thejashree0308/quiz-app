import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function HostQuiz() {
  const [title, setTitle] = useState("");
  const [timerType, setTimerType] = useState("quiz");
  const [timerValue, setTimerValue] = useState(60);
  const [questions, setQuestions] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [quizCode, setQuizCode] = useState(null);
  const [quizStatus, setQuizStatus] = useState("creating"); // creating, waiting, running, closed
  const navigate = useNavigate();
  const hostUsername = localStorage.getItem("username") || "Host";

  useEffect(() => {
    if (quizCode && quizStatus === "waiting") {
      const interval = setInterval(() => {
        axios.get(`http://localhost:5000/api/quiz/${quizCode}/participants`)
          .then(res => res.data.ok && setParticipants(res.data.participants))
          .catch(() => {});
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [quizCode, quizStatus]);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        text: "",
        options: [{text: ""}, {text: ""}],
        correctAnswers: [""],
        points: 1,
      },
    ]);
  };

  const removeQuestion = (idx) => {
    setQuestions(questions.filter((_, i) => i !== idx));
  };

  const addOption = (qi) => {
    const updated = [...questions];
    updated[qi].options.push({text: ""});
    setQuestions(updated);
  };

  const removeOption = (qi, oi) => {
    const updated = [...questions];
    if (updated[qi].options.length > 2) {
      updated[qi].options.splice(oi, 1);
      setQuestions(updated);
    }
  };

  const addCorrectAnswer = (qi) => {
    const updated = [...questions];
    updated[qi].correctAnswers.push("");
    setQuestions(updated);
  };

  const removeCorrectAnswer = (qi, ci) => {
    const updated = [...questions];
    if (updated[qi].correctAnswers.length > 1) {
      updated[qi].correctAnswers.splice(ci, 1);
      setQuestions(updated);
    }
  };

  const saveQuiz = async () => {
    if (!title || questions.length === 0) {
      alert("Please add a title and at least one question");
      return;
    }
    try {
      const res = await axios.post("http://localhost:5000/api/quiz/save", {
        hostUsername,
        title,
        timerType,
        timerValue,
        questions
      });
      if (res.data.ok) {
        setQuizCode(res.data.code);
        setQuizStatus("waiting");
      }
    } catch (err) {
      alert("Failed to save quiz");
    }
  };

  const startQuiz = async () => {
    try {
      await axios.post(`http://localhost:5000/api/quiz/${quizCode}/start`);
      setQuizStatus("running");
    } catch (err) {
      alert("Failed to start quiz");
    }
  };

  const closeQuiz = async () => {
    try {
      await axios.post(`http://localhost:5000/api/quiz/${quizCode}/close`);
      setQuizStatus("closed");
      navigate(`/leaderboard?code=${quizCode}`);
    } catch (err) {
      alert("Failed to close quiz");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 to-gray-900 text-white p-6">
      <h2 className="text-3xl font-bold mb-4">Host a Quiz</h2>

      {quizStatus === "creating" && (
        <>
          <input
            type="text"
            placeholder="Quiz Title"
            className="text-black p-2 mb-3 rounded w-full"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <div className="mb-4">
            <label className="mr-3">Timer Type:</label>
            <select
              value={timerType}
              onChange={(e) => setTimerType(e.target.value)}
              className="text-black p-2 rounded"
            >
              <option value="quiz">Whole Quiz</option>
              <option value="question">Per Question</option>
            </select>

            <input
              type="number"
              min="10"
              placeholder="Seconds"
              className="text-black p-2 ml-3 rounded w-32"
              value={timerValue}
              onChange={(e) => setTimerValue(Number(e.target.value))}
            />
          </div>

          <button
            onClick={addQuestion}
            className="bg-purple-700 px-4 py-2 rounded mb-4"
          >
            Add Question
          </button>

          {questions.map((q, qi) => (
            <div key={qi} className="mb-6 p-4 bg-purple-800 rounded-lg relative">
              <button
                type="button"
                className="absolute top-2 right-2 text-red-300 text-2xl leading-none"
                onClick={() => removeQuestion(qi)}
                title="Remove this question"
              >
                ×
              </button>
              <input
                type="text"
                placeholder="Question"
                className="text-black p-2 w-full mb-2 rounded"
                value={q.text}
                onChange={(e) => {
                  const updated = [...questions];
                  updated[qi].text = e.target.value;
                  setQuestions(updated);
                }}
              />

              <div className="mb-2">Options:</div>
              {q.options.map((opt, oi) => (
                <div className="flex items-center gap-2 mb-1" key={oi}>
                  <input
                    type="text"
                    placeholder={`Option ${oi + 1}`}
                    className="text-black p-2 w-full rounded"
                    value={opt.text}
                    onChange={(e) => {
                      const updated = [...questions];
                      updated[qi].options[oi].text = e.target.value;
                      setQuestions(updated);
                    }}
                  />
                  {q.options.length > 2 && (
                    <button
                      type="button"
                      className="text-red-300 text-xl px-2"
                      onClick={() => removeOption(qi, oi)}
                      title="Remove this option"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => addOption(qi)}
                className="text-sm bg-gray-600 px-3 py-1 rounded mt-1 mb-2"
                type="button"
              >
                Add Another Option
              </button>

              <h4 className="mt-3 mb-1">Correct Answers</h4>
              {q.correctAnswers.map((ans, ci) => (
                <div className="flex items-center gap-2 mb-1" key={ci}>
                  <input
                    type="text"
                    placeholder="Correct Option Text"
                    className="text-black p-2 w-full rounded"
                    value={ans}
                    onChange={(e) => {
                      const updated = [...questions];
                      updated[qi].correctAnswers[ci] = e.target.value;
                      setQuestions(updated);
                    }}
                  />
                  {q.correctAnswers.length > 1 && (
                    <button
                      type="button"
                      className="text-red-300 text-xl px-2"
                      onClick={() => removeCorrectAnswer(qi, ci)}
                      title="Remove this answer"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => addCorrectAnswer(qi)}
                className="text-sm bg-gray-600 px-3 py-1 rounded mt-1 mb-2"
                type="button"
              >
                Add Another Correct Option
              </button>

              <div className="mt-2 mb-1">Points</div>
              <input
                type="number"
                min="1"
                className="text-black p-2 rounded w-20"
                value={q.points}
                onChange={(e) => {
                  const updated = [...questions];
                  updated[qi].points = Number(e.target.value);
                  setQuestions(updated);
                }}
              />
            </div>
          ))}

          <button
            onClick={saveQuiz}
            className="bg-green-600 px-6 py-3 rounded hover:bg-green-500"
            type="button"
          >
            Save Quiz
          </button>
        </>
      )}

      {quizStatus === "waiting" && (
        <div className="mt-6 p-4 bg-blue-800 rounded-lg">
          <h3 className="text-xl font-bold mb-2">Quiz Code: {quizCode}</h3>
          <p className="mb-4">Share this code with participants</p>
          <div className="mb-4">
            <h4 className="font-semibold mb-2">Participants ({participants.length}):</h4>
            {participants.map((p, i) => (
              <div key={i} className="text-sm">{p.username}</div>
            ))}
          </div>
          <button
            onClick={startQuiz}
            className="bg-green-600 px-4 py-2 rounded mr-2"
          >
            Start Quiz
          </button>
        </div>
      )}

      {quizStatus === "running" && (
        <div className="mt-6 p-4 bg-yellow-800 rounded-lg">
          <h3 className="text-xl font-bold mb-2">Quiz is Running</h3>
          <p className="mb-4">Participants are taking the quiz...</p>
          <button
            onClick={closeQuiz}
            className="bg-red-600 px-4 py-2 rounded"
          >
            End Quiz & View Results
          </button>
        </div>
      )}
    </div>
  );
}