import { useState } from "react";
import { useNavigate } from "react-router-dom";

// To simulate players joining, you may want to use a polling or socket logic.
// For now, we use a placeholder array
const mockPlayers = ["Alice", "Bob", "Charlie"];

export default function HostQuiz() {
  const [title, setTitle] = useState("");
  const [mode, setMode] = useState("solo");
  const [maxTeam, setMaxTeam] = useState(2);
  const [timerType, setTimerType] = useState("quiz");
  const [timerValue, setTimerValue] = useState(60);
  const [questions, setQuestions] = useState([]);
  const [players, setPlayers] = useState(mockPlayers); // Replace with live list!
  const navigate = useNavigate();

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        question: "",
        options: ["", ""],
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
    updated[qi].options.push("");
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

  const saveQuiz = () => {
    const code = Math.floor(10000 + Math.random() * 90000).toString();
    const quizData = {
      title,
      mode,
      maxTeam,
      timerType,
      timerValue,
      questions,
      code,
    };
    localStorage.setItem(`quiz_${code}`, JSON.stringify(quizData));
    alert(`Quiz saved! Code: ${code}`);
    navigate(`/quiz/${code}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 to-gray-900 text-white p-6">
      <h2 className="text-3xl font-bold mb-4">Host a Quiz</h2>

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
          {/* Remove (cross) button for deleting question */}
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
            value={q.question}
            onChange={(e) => {
              const updated = [...questions];
              updated[qi].question = e.target.value;
              setQuestions(updated);
            }}
          />

          {/* All options + remove option cross */}
          <div className="mb-2">Options:</div>
          {q.options.map((opt, oi) => (
            <div className="flex items-center gap-2 mb-1" key={oi}>
              <input
                type="text"
                placeholder={`Option ${oi + 1}`}
                className="text-black p-2 w-full rounded"
                value={opt}
                onChange={(e) => {
                  const updated = [...questions];
                  updated[qi].options[oi] = e.target.value;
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

          {/* Points input */}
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
    </div>
  );
}
