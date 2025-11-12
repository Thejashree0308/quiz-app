import express from "express";
import cors from "cors";
import multer from "multer";
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import Quiz from "./models/quiz.js";
import Participant from "./models/Participant.js";
import Submission from "./models/submission.js";
import User from "./models/user.js";
dotenv.config();
const __filename = fileURLToPath(import.meta.url);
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

const upload = multer({ storage });

mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/techapp", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err));

app.post("/api/user/upload-pic", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });
  res.json({ message: "File uploaded successfully", file: req.file.filename });
});

app.use(express.static(path.join(__dirname, "../frontend/dist")));
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
app.post("/api/quiz/save", async (req, res) => {
  try {
    const { quizName, mode, maxMembers, questions } = req.body;
    const code = Math.floor(10000 + Math.random() * 90000); // 5-digit random code

    res.status(200).json({
      message: "Quiz saved successfully",
      code,
      quiz: { quizName, mode, maxMembers, questions },
    });
  } catch (err) {
    res.status(500).json({ message: "Error saving quiz", error: err.message });
  }
});
// helper to generate unique 5-digit code
async function generateUniqueCode() {
  for (let i=0;i<10;i++){
    const code = (Math.floor(10000 + Math.random()*90000)).toString();
    const exists = await Quiz.findOne({ code }).exec();
    if(!exists) return code;
  }
  throw new Error("Could not generate unique code");
}

// save quiz (host)
app.post("/api/quiz/save", async (req,res)=>{
  try{
    const { hostUsername, title, timerType, timerValue, questions } = req.body;
    if(!hostUsername) return res.status(400).json({ error: "hostUsername required" });
    const code = await generateUniqueCode();
    const quiz = new Quiz({ hostUsername, title, timerType, timerValue, questions, code, status: "waiting" });
    await quiz.save();
    res.json({ ok:true, code, quizId: quiz._id });
  }catch(err){
    res.status(500).json({ ok:false, error: err.message });
  }
});

// get quiz by code (public info; do not leak answers)
app.get("/api/quiz/:code", async (req,res)=>{
  try{
    const { code } = req.params;
    const quiz = await Quiz.findOne({ code }).lean().exec();
    if(!quiz) return res.status(404).json({ ok:false, error:"not found" });
    const publicQuiz = {
      hostUsername: quiz.hostUsername,
      title: quiz.title,
      timerType: quiz.timerType,
      timerValue: quiz.timerValue,
      code: quiz.code,
      status: quiz.status,
      questions: quiz.questions.map(q=>({
        id: q._id,
        text: q.text,
        options: q.options.map(o=>o.text),
        points: q.points
      }))
    };
    res.json({ ok:true, quiz: publicQuiz });
  }catch(err){ res.status(500).json({ ok:false, error: err.message }); }
});

// start quiz (host only) -> changes status to running and sets start time
app.post("/api/quiz/:code/start", async (req,res)=>{
  try{
    const { code } = req.params;
    const quiz = await Quiz.findOne({ code });
    if(!quiz) return res.status(404).json({ ok:false, error: "not found" });
    quiz.status = "running";
    await quiz.save();
    res.json({ ok:true });
  }catch(err){ res.status(500).json({ ok:false, error: err.message }); }
});

// submit answers per user at end (or incrementally); caller should provide timeTakenSeconds
app.post("/api/quiz/:code/submit", async (req,res)=>{
  try{
    const { code } = req.params;
    const { username, answers, timeTakenSeconds } = req.body;
    if(!username) return res.status(400).json({ ok:false, error:"username required" });
    const quiz = await Quiz.findOne({ code }).exec();
    if(!quiz) return res.status(404).json({ ok:false, error:"quiz not found" });
    if(quiz.hostUsername === username) return res.status(403).json({ ok:false, error:"host cannot participate" });
    if(quiz.status === "closed") return res.status(400).json({ ok:false, error:"quiz closed" });

    let total = 0;
    const answerRecords = [];
    for(const ans of answers){
      const q = quiz.questions.id(ans.questionId);
      if(!q) continue;
      const correctSet = q.correctAnswers.map(s=>s.trim().toLowerCase());
      const selectedSet = Array.isArray(ans.selected) ? ans.selected.map(s=>s.trim().toLowerCase()) : [];
      const isCorrect = selectedSet.every(s => correctSet.includes(s)) && selectedSet.length>0 && selectedSet.length===correctSet.length;
      let gained = 0;
      if(isCorrect) gained = q.points || 0;
      total += gained;
      answerRecords.push({ questionId: q._id, selected: ans.selected, correct: isCorrect, pointsGained: gained });
    }

    const submission = new Submission({ quizCode: code, username, answers: answerRecords, totalPoints: total, timeTakenSeconds });
    await submission.save();
    res.json({ ok:true, totalPoints: total });
  }catch(err){ res.status(500).json({ ok:false, error: err.message }); }
});

// close quiz (host)
app.post("/api/quiz/:code/close", async (req,res)=>{
  try{
    const { code } = req.params;
    const quiz = await Quiz.findOne({ code });
    if(!quiz) return res.status(404).json({ ok:false, error:"not found" });
    quiz.status = "closed";
    await quiz.save();
    res.json({ ok:true });
  }catch(err){ res.status(500).json({ ok:false, error: err.message }); }
});

// leaderboard for a quiz: rank by points desc, tie-breaker by timeTakenSeconds asc
app.get("/api/quiz/:code/leaderboard", async (req,res)=>{
  try{
    const { code } = req.params;
    const subs = await Submission.find({ quizCode: code }).lean().exec();
    const sorted = subs.sort((a,b)=>{
      if(b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      return a.timeTakenSeconds - b.timeTakenSeconds;
    });
    const board = sorted.map((s, idx) => ({ rank: idx+1, username: s.username, points: s.totalPoints, time: s.timeTakenSeconds }));
    res.json({ ok:true, leaderboard: board });
  }catch(err){ res.status(500).json({ ok:false, error: err.message }); }
});
async function generateUniqueCode() {
  for (let i = 0; i < 20; i++) {
    const code = (Math.floor(10000 + Math.random() * 90000)).toString();
    const exists = await Quiz.findOne({ code }).lean().exec();
    if (!exists) return code;
  }
  throw new Error("unique-code-fail");
}

app.post("/api/quiz/save", async (req, res) => {
  try {
    const { hostUsername, title, timerType, timerValue, questions } = req.body;
    if (!hostUsername) return res.status(400).json({ ok:false, error: "hostUsername required" });
    const code = await generateUniqueCode();
    const quiz = new Quiz({ hostUsername, title, timerType, timerValue, questions, code, status: "waiting" });
    await quiz.save();
    return res.json({ ok:true, code, quizId: quiz._id });
  } catch (err) {
    console.error("quiz.save.err", err);
    return res.status(500).json({ ok:false, error: err.message });
  }
});

app.get("/api/quiz/:code", async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ code: req.params.code }).lean().exec();
    if (!quiz) return res.status(404).json({ ok:false, error: "quiz not found" });
    const publicQuiz = {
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
    return res.json({ ok:true, quiz: publicQuiz });
  } catch (err) {
    console.error("quiz.get.err", err);
    return res.status(500).json({ ok:false, error: err.message });
  }
});

// participant joins lobby (register)
app.post("/api/quiz/:code/join", async (req, res) => {
  try {
    const { code } = req.params;
    const { username } = req.body;
    if (!username) return res.status(400).json({ ok:false, error: "username required" });
    const quiz = await Quiz.findOne({ code }).exec();
    if (!quiz) return res.status(404).json({ ok:false, error: "quiz not found" });
    if (quiz.status !== "waiting" && quiz.status !== "running") {
      return res.status(400).json({ ok:false, error: "quiz not joinable" });
    }
    if (quiz.hostUsername === username) return res.status(403).json({ ok:false, error: "host cannot join as participant" });
    const already = await Participant.findOne({ quizCode: code, username }).lean().exec();
    if (already) return res.json({ ok:true, message: "already joined" });
    const part = new Participant({ quizCode: code, username });
    await part.save();
    return res.json({ ok:true, participantId: part._id, username: part.username });
  } catch (err) {
    console.error("join.err", err);
    return res.status(500).json({ ok:false, error: err.message });
  }
});

// host can list participants in lobby
app.get("/api/quiz/:code/participants", async (req, res) => {
  try {
    const { code } = req.params;
    const parts = await Participant.find({ quizCode: code }).lean().exec();
    return res.json({ ok:true, participants: parts.map(p => ({ username: p.username, joinedAt: p.joinedAt })) });
  } catch (err) {
    console.error("participants.err", err);
    return res.status(500).json({ ok:false, error: err.message });
  }
});

// host starts quiz
app.post("/api/quiz/:code/start", async (req, res) => {
  try {
    const { code } = req.params;
    const quiz = await Quiz.findOne({ code }).exec();
    if (!quiz) return res.status(404).json({ ok:false, error: "quiz not found" });
    quiz.status = "running";
    await quiz.save();
    return res.json({ ok:true });
  } catch (err) {
    console.error("start.err", err);
    return res.status(500).json({ ok:false, error: err.message });
  }
});

// submit answers (player) — server computes points
app.post("/api/quiz/:code/submit", async (req, res) => {
  try {
    const { code } = req.params;
    const { username, answers, timeTakenSeconds } = req.body;
    if (!username) return res.status(400).json({ ok:false, error: "username required" });
    const quiz = await Quiz.findOne({ code }).exec();
    if (!quiz) return res.status(404).json({ ok:false, error: "quiz not found" });
    if (quiz.hostUsername === username) return res.status(403).json({ ok:false, error: "host cannot submit" });
    if (!Array.isArray(answers)) return res.status(400).json({ ok:false, error: "answers array required" });

    let totalPoints = 0;
    const answerRecords = [];
    for (const ans of answers) {
      const q = quiz.questions.id(ans.questionId);
      if (!q) continue;
      const correctSet = q.correctAnswers.map(s => s.trim().toLowerCase()).filter(Boolean);
      const selectedSet = (Array.isArray(ans.selected) ? ans.selected : []).map(s => s.trim().toLowerCase()).filter(Boolean);

      // we consider correct if selectedSet contains exactly the correctSet (order not important)
      const isCorrect = selectedSet.length > 0 && correctSet.length === selectedSet.length && selectedSet.every(s => correctSet.includes(s));
      const gained = isCorrect ? (q.points || 0) : 0;
      totalPoints += gained;
      answerRecords.push({ questionId: q._id, selected: ans.selected, correct: isCorrect, pointsGained: gained });
    }

    const submission = new Submission({ quizCode: code, username, answers: answerRecords, totalPoints, timeTakenSeconds });
    await submission.save();
    return res.json({ ok:true, totalPoints });
  } catch (err) {
    console.error("submit.err", err);
    return res.status(500).json({ ok:false, error: err.message });
  }
});

// close quiz and compute final rankings
app.post("/api/quiz/:code/close", async (req, res) => {
  try {
    const { code } = req.params;
    const quiz = await Quiz.findOne({ code }).exec();
    if (!quiz) return res.status(404).json({ ok:false, error: "quiz not found" });
    quiz.status = "closed";
    await quiz.save();
    return res.json({ ok:true });
  } catch (err) {
    console.error("close.err", err);
    return res.status(500).json({ ok:false, error: err.message });
  }
});

// leaderboard
app.get("/api/quiz/:code/leaderboard", async (req, res) => {
  try {
    const { code } = req.params;
    const subs = await Submission.find({ quizCode: code }).lean().exec();
    const sorted = subs.sort((a,b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      return a.timeTakenSeconds - b.timeTakenSeconds;
    });
    const board = sorted.map((s, idx) => ({ rank: idx + 1, username: s.username, points: s.totalPoints, time: s.timeTakenSeconds }));
    return res.json({ ok:true, leaderboard: board });
  } catch (err) {
    console.error("leaderboard.err", err);
    return res.status(500).json({ ok:false, error: err.message });
  }
});
