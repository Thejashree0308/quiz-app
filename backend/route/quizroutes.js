import express from "express"
import Quiz from "../models/quiz.js"
import User from "../models/user.js"
const router = express.Router()

router.post("/create", async (req, res) => {
  const { hostId, quizName, description, mode, maxPlayers, questions } = req.body
  const code = Math.random().toString(36).substring(2, 8).toUpperCase()
  const quiz = new Quiz({ host: hostId, quizName, description, mode, maxPlayers, questions, code })
  await quiz.save()
  res.json({ msg: "Quiz created", code })
})

router.post("/join", async (req, res) => {
  const { code } = req.body
  const quiz = await Quiz.findOne({ code })
  if (!quiz) return res.status(404).json({ msg: "Quiz not found" })
  res.json({ msg: "Quiz joined", quiz })
})

export default router
