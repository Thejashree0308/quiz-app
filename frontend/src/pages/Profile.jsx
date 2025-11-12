import { useState } from 'react'
import axios from 'axios'

function Profile() {
  const storedUser = JSON.parse(localStorage.getItem('user'))
  const [user, setUser] = useState(storedUser || {})
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(user.profilePic || '')

  const handleFileChange = (e) => {
    const f = e.target.files[0]
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const uploadPic = async () => {
    if (!file) return alert('Choose a picture first!')
    const formData = new FormData()
    formData.append('file', file)
    formData.append('username', user.username)
    try {
      const res = await axios.post('http://localhost:5000/api/user/upload-pic', formData)
      if (res.data.success) {
        const updated = { ...user, profilePic: res.data.url }
        localStorage.setItem('user', JSON.stringify(updated))
        setUser(updated)
        alert('Profile updated!')
      } else alert(res.data.message)
    } catch {
      alert('Upload failed')
    }
  }

  return (
    <div className="profile">
      <h2>{user.username}'s Profile</h2>
      <img src={preview || '/default-avatar.png'} alt="profile" width="120" height="120" style={{ borderRadius: '50%' }} />
      <input type="file" accept="image/*" onChange={handleFileChange} />
      <button onClick={uploadPic}>Upload Picture</button>
    </div>
  )
}

export default Profile
