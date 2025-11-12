import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'

function PlayQuiz() {
  const { quizCode } = useParams()
  const [quiz, setQuiz] = useState(null)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [startTime, setStartTime] = useState(Date.now())
  const navigate = useNavigate()

  useEffect(()=>{
    axios.get(`http://localhost:5000/api/quiz/${quizCode}`).then(res=>{
      setQuiz(res.data.quiz)
      setStartTime(Date.now())
    })
  },[])

  const submitAnswer = () => {
    if (selected === quiz.questions[index].correct) {
      if (index === quiz.questions.length - 1) {
        const totalTime = ((Date.now() - startTime) / 1000).toFixed(2)
        localStorage.setItem('quizTime', totalTime)
        navigate('/final')
      } else setIndex(index + 1)
    } else alert('Wrong answer!')
  }

  if (!quiz) return <p>Loading...</p>

  const q = quiz.questions[index]
  return (
    <div className="play">
      <h2>{q.question}</h2>
      {q.options.map((opt, i)=>(
        <button key={i} onClick={()=>setSelected(i+1)}>{opt}</button>
      ))}
      <button onClick={submitAnswer}>Submit</button>
    </div>
  )
}
export default PlayQuiz
