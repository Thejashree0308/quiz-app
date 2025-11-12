import { useState, useEffect } from "react";

export default function QuizQuestion({ index, value, onChange }) {
  const [q, setQ] = useState(
    value || { text: "", options: ["", ""], correctAnswers: [""], points: 1 }
  );

  useEffect(() => {
    onChange && onChange(q);
    // eslint-disable-next-line
  }, [q]);

  const addOption = () =>
    setQ({ ...q, options: [...q.options, ""] });

  const setOption = (i, val) => {
    const ops = [...q.options];
    ops[i] = val;
    setQ({ ...q, options: ops });
  };

  const removeOption = (i) => {
    if (q.options.length > 2) {
      const ops = q.options.filter((_, idx) => idx !== i);
      setQ({ ...q, options: ops });
    }
  };

  const addCorrect = () =>
    setQ({ ...q, correctAnswers: [...q.correctAnswers, ""] });

  const setCorrect = (i, val) => {
    const c = [...q.correctAnswers];
    c[i] = val;
    setQ({ ...q, correctAnswers: c });
  };

  const removeCorrect = (i) => {
    if (q.correctAnswers.length > 1) {
      const c = q.correctAnswers.filter((_, idx) => idx !== i);
      setQ({ ...q, correctAnswers: c });
    }
  };

  return (
    <div className="bg-white/4 p-4 rounded mb-4">
      <div className="mb-2 font-semibold">Question {index + 1}</div>
      <input
        value={q.text}
        onChange={e => setQ({ ...q, text: e.target.value })}
        placeholder="Question text"
        className="w-full p-2 mb-2 text-black rounded"
      />

      <div className="mb-2">Options</div>
      {q.options.map((opt, i) => (
        <div key={i} className="flex items-center gap-2 mb-1">
          <input
            value={opt}
            onChange={e => setOption(i, e.target.value)}
            placeholder={`Option ${i + 1}`}
            className="w-full p-2 text-black rounded"
          />
          {q.options.length > 2 && (
            <button type="button"
              onClick={() => removeOption(i)}
              className="text-red-500 px-1"
            >
              ×
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={addOption}
        className="text-sm px-2 py-1 bg-indigo-600 rounded my-2"
      >
        Add Option
      </button>

      <div className="mt-3 mb-1">Correct Answers (enter full option text)</div>
      {q.correctAnswers.map((ans, i) => (
        <div key={i} className="flex items-center gap-2 mb-1">
          <input
            value={ans}
            onChange={e => setCorrect(i, e.target.value)}
            placeholder={`Correct answer ${i + 1}`}
            className="w-full p-2 text-black rounded"
          />
          {q.correctAnswers.length > 1 && (
            <button type="button"
              onClick={() => removeCorrect(i)}
              className="text-red-500 px-1"
            >
              ×
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={addCorrect}
        className="text-sm px-2 py-1 bg-indigo-600 rounded my-2"
      >
        Add Correct Answer
      </button>

      <div className="mt-3 mb-1">Points</div>
      <input
        type="number"
        min="1"
        value={q.points}
        onChange={e => setQ({ ...q, points: Number(e.target.value) })}
        className="w-20 p-1 text-black rounded"
      />
    </div>
  );
}
