import express from "express"
import User from "../models/user.js"
const router = express.Router()

router.post("/signup", async (req, res) => {
  const { mobile, username, password } = req.body
  const exists = await User.findOne({ username })
  if (exists) return res.status(400).json({ msg: "Username already exists" })
  const newUser = new User({ mobile, username, password })
  await newUser.save()
  res.json({ msg: "Signup successful", user: newUser })
})

router.post("/login", async (req, res) => {
  const { username, password } = req.body
  const user = await User.findOne({ username, password })
  if (!user) return res.status(400).json({ msg: "Invalid credentials" })
  res.json({ msg: "Login successful", user })
})

router.post("/otp", async (req, res) => {
  const { mobile } = req.body
  const otp = Math.floor(100000 + Math.random() * 900000).toString()
  let user = await User.findOne({ mobile })
  if (!user) user = new User({ mobile, username: "", password: "", otp })
  user.otp = otp
  await user.save()
  res.json({ msg: "OTP sent", otp })
})

export default router
