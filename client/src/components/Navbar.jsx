import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ROLE = { 1: 'צופה', 2: 'מפתח', 3: 'מנהל' }

export default function Navbar() {
  const { user, logoutUser } = useAuth()
  const navigate = useNavigate()
  const lvl = user?.permission_lvl

  async function handleLogout() {
    await logoutUser()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <span className="navbar-title">🗂 מערכת ניהול משימות</span>

      <div className="navbar-links">
        <NavLink to="/tasks">משימות</NavLink>
        {lvl >= 2 && <NavLink to="/projects">פרויקטים</NavLink>}
        {lvl >= 3 && <NavLink to="/users">משתמשים</NavLink>}
      </div>

      <div className="navbar-user">
        <span className="navbar-user-name">
          {user?.full_name}
          <span className="navbar-role-badge">{ROLE[lvl]}</span>
        </span>
        <button className="btn-logout" onClick={handleLogout}>התנתקות</button>
      </div>
    </nav>
  )
}
