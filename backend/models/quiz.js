import mongoose from "mongoose";

const OptionSchema = new mongoose.Schema({
    text: String
}, {
    _id: false
});

const QuestionSchema = new mongoose.Schema({
    text: {
        type: String,
        required: true
    },
    options: [OptionSchema],
    correctAnswers: [String],
    points: {
        type: Number,
        default: 1
    }
});

const QuizSchema = new mongoose.Schema({
    hostUsername: {
        type: String,
        required: true
    },
    title: String,
    timerType: {
        type: String,
        enum: ["quiz", "question"],
        default: "quiz"
    },
    timerValue: {
        type: Number,
        default: 60
    },
    questions: [QuestionSchema],
    code: {
        type: String,
        required: true,
        unique: true
    },
    status: {
        type: String,
        enum: ["waiting", "running", "closed"],
        default: "waiting"
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    startedAt: {
        type: Date
    }
});

export default mongoose.model("Quiz", QuizSchema);