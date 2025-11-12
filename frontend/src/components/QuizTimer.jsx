import { useEffect, useState } from "react";

export default function QuizTimer({ seconds, onTimeUp }) {
  const [timeLeft, setTimeLeft] = useState(seconds);

  useEffect(() => {
    if (timeLeft <= 0) {
      onTimeUp();
      return;
    }
    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  return (
    <div className="text-lg font-semibold text-center text-yellow-300">
      Time Left: {timeLeft}s
    </div>
  );
}
