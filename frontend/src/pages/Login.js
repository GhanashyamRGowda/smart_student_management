import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [signupData, setSignupData] = useState({
    firstName: '', lastName: '', username: '', email: '', role: 'admin', password: '', confirm: ''
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginData.username || !loginData.password) return setError('Please enter username and password');
    setLoading(true); setError('');
    const res = await login(loginData.username, loginData.password);
    setLoading(false);
    if (res?.success) navigate('/dashboard');
    else setError(res?.message || 'Login failed');
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    const { firstName, lastName, username, email, role, password, confirm } = signupData;
    if (!firstName || !lastName || !username || !email || !password) return setError('Fill all fields');
    if (password !== confirm) return setError('Passwords do not match');
    if (password.length < 6) return setError('Password must be at least 6 characters');
    setLoading(true); setError('');
    const res = await register({ fullName: `${firstName} ${lastName}`, username, email, password, role });
    setLoading(false);
    if (res?.success) navigate('/dashboard');
    else setError(res?.message || 'Registration failed');
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="sidebar-brand" style={{ marginBottom: 48, background: 'none', border: 'none', padding: 0 }}>
          <div className="brand-icon">🎓</div>
          <div className="brand-title" style={{ fontSize: 20 }}>Edu<span>Track</span></div>
        </div>
        <div className="hero-tag">Student Management System</div>
        <h1>Manage Every<br /><span>Student Journey</span></h1>
        <p>A complete platform for tracking students, courses, attendance, grades, and departments — all in one place.</p>
        <div className="stat-row">
          <div><div className="stat-num">100%</div><div className="stat-lbl">Data accuracy</div></div>
          <div><div className="stat-num">Real-time</div><div className="stat-lbl">Attendance tracking</div></div>
          <div><div className="stat-num">CGPA</div><div className="stat-lbl">Auto-calculated</div></div>
        </div>
      </div>

      <div className="login-right">
        <div className="login-box">
          <div className="auth-tabs">
            <button className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => { setTab('login'); setError(''); }}>Login</button>
            <button className={`auth-tab ${tab === 'signup' ? 'active' : ''}`} onClick={() => { setTab('signup'); setError(''); }}>Sign Up</button>
          </div>

          {tab === 'login' ? (
            <div>
              <h2>Welcome back</h2>
              <p>Sign in to your admin account</p>
              {error && <div className="err-msg">{error}</div>}
              <form onSubmit={handleLogin}>
                <div className="field-group">
                  <label>Username or Email</label>
                  <input type="text" placeholder="admin" value={loginData.username}
                    onChange={e => setLoginData({ ...loginData, username: e.target.value })} />
                </div>
                <div className="field-group">
                  <label>Password</label>
                  <input type="password" placeholder="••••••••" value={loginData.password}
                    onChange={e => setLoginData({ ...loginData, password: e.target.value })} />
                </div>
                <button type="submit" className="btn-auth" disabled={loading}>
                  {loading ? 'Signing in…' : 'Sign In'}
                </button>
              </form>
              <div className="demo-pill">
                <span>💡</span>
                <span>Demo — </span>
                <span className="creds">admin / admin123</span>
                <span style={{ color: '#64748b', fontSize: 11 }}>(run npm run seed first)</span>
              </div>
            </div>
          ) : (
            <div>
              <h2>Create account</h2>
              <p>Register a new admin account</p>
              {error && <div className="err-msg">{error}</div>}
              <form onSubmit={handleSignup}>
                <div className="field-row">
                  <div className="field-group">
                    <label>First Name</label>
                    <input type="text" placeholder="John" value={signupData.firstName}
                      onChange={e => setSignupData({ ...signupData, firstName: e.target.value })} />
                  </div>
                  <div className="field-group">
                    <label>Last Name</label>
                    <input type="text" placeholder="Doe" value={signupData.lastName}
                      onChange={e => setSignupData({ ...signupData, lastName: e.target.value })} />
                  </div>
                </div>
                <div className="field-group">
                  <label>Username</label>
                  <input type="text" placeholder="johndoe" value={signupData.username}
                    onChange={e => setSignupData({ ...signupData, username: e.target.value })} />
                </div>
                <div className="field-group">
                  <label>Email</label>
                  <input type="email" placeholder="john@school.edu" value={signupData.email}
                    onChange={e => setSignupData({ ...signupData, email: e.target.value })} />
                </div>
                <div className="field-group">
                  <label>Role</label>
                  <select value={signupData.role} onChange={e => setSignupData({ ...signupData, role: e.target.value })}>
                    <option value="admin">Admin</option>
                    <option value="teacher">Teacher</option>
                    <option value="staff">Staff</option>
                  </select>
                </div>
                <div className="field-row">
                  <div className="field-group">
                    <label>Password</label>
                    <input type="password" placeholder="Min 6 chars" value={signupData.password}
                      onChange={e => setSignupData({ ...signupData, password: e.target.value })} />
                  </div>
                  <div className="field-group">
                    <label>Confirm</label>
                    <input type="password" placeholder="Repeat" value={signupData.confirm}
                      onChange={e => setSignupData({ ...signupData, confirm: e.target.value })} />
                  </div>
                </div>
                <button type="submit" className="btn-auth" disabled={loading}>
                  {loading ? 'Creating…' : 'Create Account'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
