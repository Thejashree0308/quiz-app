import express from "express";
import cors from "cors";
import multer from "multer";
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import {
    fileURLToPath
} from "url";
import Quiz from "./models/quiz.js";
import Participant from "./models/Participant.js";
import Submission from "./models/submission.js";
import User from "./models/user.js";

dotenv.config();
const __filename = fileURLToPath(
    import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    },
});

const upload = multer({
    storage
});

// MongoDB connection
const mongoUri = process.env.MONGO_URI || "mongodb+srv://shaneisrael2006_db_user:d6ifaA6jmwsSHNvJ@quiz-app.47n66zd.mongodb.net/techapp?retryWrites=true&w=majority";

mongoose
    .connect(mongoUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    })
    .then(() => console.log("✅ MongoDB connected"))
    .catch((err) => console.error("MongoDB error:", err));

// Helper function to generate unique 5-digit code
async function generateUniqueCode() {
    for (let i = 0; i < 20; i++) {
        const code = (Math.floor(10000 + Math.random() * 90000)).toString();
        const exists = await Quiz.findOne({
            code
        }).lean().exec();
        if (!exists) return code;
    }
    throw new Error("Could not generate unique code");
}

// ========== API ROUTES ==========

// File upload
app.post("/api/user/upload-pic", upload.single("file"), async (req, res) => {
    if (!req.file) return res.status(400).json({
        message: "No file uploaded"
    });
    res.json({
        message: "File uploaded successfully",
        file: req.file.filename
    });
});

// Save quiz (host creates quiz)
app.post("/api/quiz/save", async (req, res) => {
    try {
        const {
            hostUsername,
            title,
            timerType,
            timerValue,
            questions
        } = req.body;
        if (!hostUsername) return res.status(400).json({
            ok: false,
            error: "hostUsername required"
        });

        // Transform questions to match schema
        const transformedQuestions = questions.map(q => ({
            text: q.question || q.text,
            options: q.options.map(opt => ({
                text: opt
            })),
            correctAnswers: Array.isArray(q.correctAnswers) ? q.correctAnswers : [q.correctAnswers].filter(Boolean),
            points: q.points || 1
        }));

        const code = await generateUniqueCode();
        const quiz = new Quiz({
            hostUsername,
            title,
            timerType,
            timerValue,
            questions: transformedQuestions,
            code,
            status: "waiting"
        });
        await quiz.save();
        return res.json({
            ok: true,
            code,
            quizId: quiz._id
        });
    } catch (err) {
        console.error("quiz.save.err", err);
        return res.status(500).json({
            ok: false,
            error: err.message
        });
    }
});

// Get quiz by code (public info; does not leak answers)
app.get("/api/quiz/:code", async (req, res) => {
    try {
        const {
            code
        } = req.params;
        const quiz = await Quiz.findOne({
            code
        }).lean().exec();
        if (!quiz) return res.status(404).json({
            ok: false,
            error: "quiz not found"
        });

        const publicQuiz = {
            hostUsername: quiz.hostUsername,
            title: quiz.title,
            timerType: quiz.timerType,
            timerValue: quiz.timerValue,
            code: quiz.code,
            status: quiz.status,
            questions: quiz.questions.map(q => ({
                id: q._id,
                text: q.text,
                options: q.options.map(o => o.text),
                points: q.points
            }))
        };
        return res.json({
            ok: true,
            quiz: publicQuiz
        });
    } catch (err) {
        console.error("quiz.get.err", err);
        return res.status(500).json({
            ok: false,
            error: err.message
        });
    }
});

// Participant joins lobby
app.post("/api/quiz/:code/join", async (req, res) => {
    try {
        const {
            code
        } = req.params;
        const {
            username
        } = req.body;
        if (!username) return res.status(400).json({
            ok: false,
            error: "username required"
        });

        const quiz = await Quiz.findOne({
            code
        }).exec();
        if (!quiz) return res.status(404).json({
            ok: false,
            error: "quiz not found"
        });

        if (quiz.status !== "waiting" && quiz.status !== "running") {
            return res.status(400).json({
                ok: false,
                error: "quiz not joinable"
            });
        }

        if (quiz.hostUsername === username) {
            return res.status(403).json({
                ok: false,
                error: "host cannot join as participant"
            });
        }

        const already = await Participant.findOne({
            quizCode: code,
            username
        }).lean().exec();
        if (already) return res.json({
            ok: true,
            message: "already joined"
        });

        const part = new Participant({
            quizCode: code,
            username
        });
        await part.save();
        return res.json({
            ok: true,
            participantId: part._id,
            username: part.username
        });
    } catch (err) {
        console.error("join.err", err);
        return res.status(500).json({
            ok: false,
            error: err.message
        });
    }
});

// Get participants in lobby
app.get("/api/quiz/:code/participants", async (req, res) => {
    try {
        const {
            code
        } = req.params;
        const parts = await Participant.find({
            quizCode: code
        }).lean().exec();
        return res.json({
            ok: true,
            participants: parts.map(p => ({
                username: p.username,
                joinedAt: p.joinedAt
            }))
        });
    } catch (err) {
        console.error("participants.err", err);
        return res.status(500).json({
            ok: false,
            error: err.message
        });
    }
});

// Host starts quiz
app.post("/api/quiz/:code/start", async (req, res) => {
    try {
        const {
            code
        } = req.params;
        const quiz = await Quiz.findOne({
            code
        }).exec();
        if (!quiz) return res.status(404).json({
            ok: false,
            error: "quiz not found"
        });
        quiz.status = "running";
        quiz.startedAt = new Date();
        await quiz.save();
        return res.json({
            ok: true
        });
    } catch (err) {
        console.error("start.err", err);
        return res.status(500).json({
            ok: false,
            error: err.message
        });
    }
});

// Submit answers (player)
app.post("/api/quiz/:code/submit", async (req, res) => {
    try {
        const {
            code
        } = req.params;
        const {
            username,
            answers,
            timeTakenSeconds
        } = req.body;

        if (!username) return res.status(400).json({
            ok: false,
            error: "username required"
        });
        if (!Array.isArray(answers)) return res.status(400).json({
            ok: false,
            error: "answers array required"
        });

        const quiz = await Quiz.findOne({
            code
        }).exec();
        if (!quiz) return res.status(404).json({
            ok: false,
            error: "quiz not found"
        });

        if (quiz.hostUsername === username) {
            return res.status(403).json({
                ok: false,
                error: "host cannot submit"
            });
        }

        if (quiz.status === "closed") {
            return res.status(400).json({
                ok: false,
                error: "quiz closed"
            });
        }

        // Check if user already submitted
        const existingSubmission = await Submission.findOne({
            quizCode: code,
            username
        }).exec();
        if (existingSubmission) {
            return res.status(400).json({
                ok: false,
                error: "already submitted"
            });
        }

        let totalPoints = 0;
        const answerRecords = [];

        for (const ans of answers) {
            const q = quiz.questions.id(ans.questionId);
            if (!q) continue;

            const correctSet = q.correctAnswers.map(s => s.trim().toLowerCase()).filter(Boolean);
            const selectedSet = (Array.isArray(ans.selected) ? ans.selected : []).map(s => s.trim().toLowerCase()).filter(Boolean);

            // Check if correct: selectedSet must contain exactly the correctSet
            const isCorrect = selectedSet.length > 0 &&
                correctSet.length === selectedSet.length &&
                selectedSet.every(s => correctSet.includes(s));

            const gained = isCorrect ? (q.points || 0) : 0;
            totalPoints += gained;
            answerRecords.push({
                questionId: q._id,
                selected: ans.selected,
                correct: isCorrect,
                pointsGained: gained
            });
        }

        const submission = new Submission({
            quizCode: code,
            username,
            answers: answerRecords,
            totalPoints,
            timeTakenSeconds: timeTakenSeconds || 0
        });
        await submission.save();

        return res.json({
            ok: true,
            totalPoints
        });
    } catch (err) {
        console.error("submit.err", err);
        return res.status(500).json({
            ok: false,
            error: err.message
        });
    }
});

// Close quiz (host)
app.post("/api/quiz/:code/close", async (req, res) => {
    try {
        const {
            code
        } = req.params;
        const quiz = await Quiz.findOne({
            code
        }).exec();
        if (!quiz) return res.status(404).json({
            ok: false,
            error: "quiz not found"
        });
        quiz.status = "closed";
        await quiz.save();
        return res.json({
            ok: true
        });
    } catch (err) {
        console.error("close.err", err);
        return res.status(500).json({
            ok: false,
            error: err.message
        });
    }
});

// Get leaderboard for a quiz
app.get("/api/quiz/:code/leaderboard", async (req, res) => {
    try {
        const {
            code
        } = req.params;
        const subs = await Submission.find({
            quizCode: code
        }).lean().exec();

        // Sort by points descending, then by time ascending
        const sorted = subs.sort((a, b) => {
            if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
            return a.timeTakenSeconds - b.timeTakenSeconds;
        });

        const board = sorted.map((s, idx) => ({
            rank: idx + 1,
            username: s.username,
            points: s.totalPoints,
            time: s.timeTakenSeconds
        }));

        return res.json({
            ok: true,
            leaderboard: board
        });
    } catch (err) {
        console.error("leaderboard.err", err);
        return res.status(500).json({
            ok: false,
            error: err.message
        });
    }
});

// Serve static files (frontend)
app.use(express.static(path.join(__dirname, "../frontend/dist")));
app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));