import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { login, signup } from '../api/api'

export default function LoginPage() {
  const { loginUser } = useAuth()
  const navigate = useNavigate()

  const [tab, setTab]         = useState('login')
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState('')

  const [loginForm, setLoginForm]   = useState({ email: '', password: '' })
  const [signupForm, setSignupForm] = useState({
    full_name: '', phone: '', email: '', city: '', password: '', permission_lvl: 1
  })

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    try {
      const res = await login(loginForm.email, loginForm.password)
      loginUser(res.user, res.token)
      navigate('/tasks')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleSignup(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    try {
      await signup({ ...signupForm, permission_lvl: Number(signupForm.permission_lvl) })
      setSuccess('ההרשמה הושלמה! ניתן להתחבר.')
      setTab('login')
      setLoginForm({ email: signupForm.email, password: signupForm.password })
    } catch (err) {
      setError(err.message)
    }
  }

  function switchTab(t) {
    setTab(t)
    setError('')
    setSuccess('')
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h2>מערכת ניהול משימות</h2>

        <div className="login-tabs">
          <button className={tab === 'login'  ? 'active' : ''} onClick={() => switchTab('login')}>התחברות</button>
          <button className={tab === 'signup' ? 'active' : ''} onClick={() => switchTab('signup')}>הרשמה</button>
        </div>

        {error   && <div className="error-msg">{error}</div>}
        {success && <div className="success-msg">{success}</div>}

        {tab === 'login' ? (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>אימייל</label>
              <input type="email" required value={loginForm.email}
                onChange={e => setLoginForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>סיסמה</label>
              <input type="password" required value={loginForm.password}
                onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.65rem' }}>
              התחבר
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignup}>
            <div className="form-group">
              <label>שם מלא</label>
              <input type="text" required value={signupForm.full_name}
                onChange={e => setSignupForm(p => ({ ...p, full_name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>אימייל</label>
              <input type="email" required value={signupForm.email}
                onChange={e => setSignupForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>סיסמה</label>
              <input type="password" required value={signupForm.password}
                onChange={e => setSignupForm(p => ({ ...p, password: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>טלפון</label>
              <input type="text" required value={signupForm.phone}
                onChange={e => setSignupForm(p => ({ ...p, phone: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>עיר</label>
              <input type="text" required value={signupForm.city}
                onChange={e => setSignupForm(p => ({ ...p, city: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>רמת הרשאה</label>
              <select value={signupForm.permission_lvl}
                onChange={e => setSignupForm(p => ({ ...p, permission_lvl: e.target.value }))}>
                <option value={1}>1 - צופה</option>
                <option value={2}>2 - מפתח</option>
                <option value={3}>3 - מנהל</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.65rem' }}>
              הרשם
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
