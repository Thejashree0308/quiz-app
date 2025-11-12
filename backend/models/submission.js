import mongoose from "mongoose";

const AnswerSchema = new mongoose.Schema({
  questionId: mongoose.Schema.Types.ObjectId,
  selected: [String],
  correct: Boolean,
  pointsGained: Number
}, { _id: false });

const SubmissionSchema = new mongoose.Schema({
  quizCode: { type: String, required: true },
  username: { type: String, required: true },
  answers: [AnswerSchema],
  totalPoints: { type: Number, default: 0 },
  timeTakenSeconds: { type: Number, default: 0 },
  joinedAt: { type: Date, default: Date.now }
});

export default mongoose.model("Submission", SubmissionSchema);
