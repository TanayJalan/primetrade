import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar" id="main-navbar">
      <div className="navbar-brand">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">⚡</span>
          <span className="logo-text">PrimeTrade</span>
        </Link>
      </div>

      <div className="navbar-actions">
        {isAuthenticated ? (
          <>
            <div className="user-info">
              <span className="user-avatar">{user?.name?.charAt(0).toUpperCase()}</span>
              <span className="user-name">{user?.name}</span>
              <span className={`user-role role-${user?.role}`}>{user?.role}</span>
            </div>
            <button onClick={handleLogout} className="btn btn-ghost" id="logout-btn">
              Logout
            </button>
          </>
        ) : (
          <div className="navbar-auth-links">
            <Link to="/login" className="btn btn-ghost" id="nav-login-btn">Login</Link>
            <Link to="/register" className="btn btn-primary" id="nav-register-btn">Sign Up</Link>
          </div>
        )}
      </div>
    </nav>
  )
}
