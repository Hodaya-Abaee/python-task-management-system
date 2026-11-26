import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import LoginPage    from './pages/LoginPage'
import TasksPage    from './pages/TasksPage'
import ProjectsPage from './pages/ProjectsPage'
import UsersPage    from './pages/UsersPage'
import Navbar       from './components/Navbar'

function PrivateRoute({ children, minLevel = 1 }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.permission_lvl < minLevel) return <Navigate to="/tasks" replace />
  return children
}

export default function App() {
  const { user } = useAuth()

  return (
    <>
      {user && <Navbar />}
      <Routes>
        <Route path="/login"    element={!user ? <LoginPage /> : <Navigate to="/tasks" replace />} />
        <Route path="/tasks"    element={<PrivateRoute minLevel={1}><TasksPage /></PrivateRoute>} />
        <Route path="/projects" element={<PrivateRoute minLevel={2}><ProjectsPage /></PrivateRoute>} />
        <Route path="/users"    element={<PrivateRoute minLevel={3}><UsersPage /></PrivateRoute>} />
        <Route path="*"         element={<Navigate to={user ? '/tasks' : '/login'} replace />} />
      </Routes>
    </>
  )
}
