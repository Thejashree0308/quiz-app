function Final() {
  const time = localStorage.getItem('quizTime')
  return (
    <div className="final">
      <h2>🎉 Congratulations! 🎉</h2>
      <p>You completed the quiz in {time} seconds.</p>
    </div>
  )
}
export default Final

