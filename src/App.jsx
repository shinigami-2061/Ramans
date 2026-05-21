import { useState, useEffect } from 'react'
import Navbar from './components/Navbar.jsx'
import Content from './components/Content.jsx'
import Login from './components/Login.jsx'

function App() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('user')
      if (raw) setUser(JSON.parse(raw))
    } catch (e) {
      // ignore
    }
  }, [])

  const onLogout = () => {
    localStorage.removeItem('user')
    setUser(null)
  }

  if (!user) return <Login onLogin={(u) => setUser(u)} />

  return (
    <>
      <Navbar user={user} onLogout={onLogout} />
      <Content />
    </>
  )
}

export default App
