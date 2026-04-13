import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { FaDesktop, FaUser, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa'
import API from '../config'

function Register() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleRegister = async () => {
    setError('')
    if (!username || !password || !confirm) { setError('All fields are required'); return }
    if (password !== confirm) { setError('Passwords do not match'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      await axios.post(`${API}/api/auth/register`, { username, password })
      setSuccess('Account created! Redirecting to login...')
      setTimeout(() => navigate('/'), 2000)
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    }
    setLoading(false)
  }

  return (
    <div style={s.page}>
      <div style={s.grid} />
      <div style={s.glow} />
      <div style={s.card}>
        <div style={s.iconWrap}>
          <FaDesktop size={36} color="var(--primary)" />
        </div>
        <h1 style={s.title}>TimeBill<span style={s.pro}>Pro</span></h1>
        <p style={s.sub}>CREATE ATTENDANT ACCOUNT</p>
        <div style={s.divider} />

        <div style={s.field}>
          <FaUser style={s.fieldIcon} />
          <input
            style={s.input}
            type="text"
            placeholder="Username"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
        </div>

        <div style={s.field}>
          <FaLock style={s.fieldIcon} />
          <input
            style={s.input}
            type={showPass ? 'text' : 'password'}
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          <div style={s.eyeIcon} onClick={() => setShowPass(!showPass)}>
            {showPass ? <FaEyeSlash color="var(--text-dim)" /> : <FaEye color="var(--text-dim)" />}
          </div>
        </div>

        <div style={s.field}>
          <FaLock style={s.fieldIcon} />
          <input
            style={s.input}
            type={showConfirm ? 'text' : 'password'}
            placeholder="Confirm Password"
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleRegister()}
          />
          <div style={s.eyeIcon} onClick={() => setShowConfirm(!showConfirm)}>
            {showConfirm ? <FaEyeSlash color="var(--text-dim)" /> : <FaEye color="var(--text-dim)" />}
          </div>
        </div>

        {error && <p style={s.error}>{error}</p>}
        {success && <p style={s.successMsg}>{success}</p>}

        <button style={s.btn} onClick={handleRegister} disabled={loading}>
          {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
        </button>

        <div style={s.loginLink}>
          Already have an account?{' '}
          <span style={s.link} onClick={() => navigate('/')}>Login here</span>
        </div>
      </div>
    </div>
  )
}

const s = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', position: 'relative', overflow: 'hidden' },
  grid: { position: 'fixed', inset: 0, backgroundImage: `linear-gradient(rgba(0,200,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,200,255,0.04) 1px, transparent 1px)`, backgroundSize: '40px 40px', pointerEvents: 'none' },
  glow: { position: 'fixed', top: '30%', left: '50%', transform: 'translate(-50%, -50%)', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(0,200,255,0.06) 0%, transparent 70%)', pointerEvents: 'none' },
  card: { background: 'rgba(10,22,40,0.95)', border: '1px solid var(--border)', borderRadius: '4px', padding: '48px 40px', width: '400px', position: 'relative', boxShadow: '0 0 40px rgba(0,200,255,0.08)' },
  iconWrap: { display: 'flex', justifyContent: 'center', marginBottom: '16px' },
  title: { fontFamily: 'Orbitron, sans-serif', fontSize: '28px', fontWeight: '700', textAlign: 'center', color: '#fff', letterSpacing: '2px' },
  pro: { color: 'var(--primary)' },
  sub: { textAlign: 'center', fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '3px', marginTop: '4px' },
  divider: { height: '1px', background: 'linear-gradient(90deg, transparent, var(--primary), transparent)', margin: '24px 0', opacity: 0.4 },
  field: { position: 'relative', marginBottom: '16px' },
  fieldIcon: { position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)', fontSize: '14px' },
  eyeIcon: { position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', fontSize: '14px' },
  input: { width: '100%', padding: '12px 40px 12px 40px', background: 'rgba(0,200,255,0.04)', border: '1px solid var(--border)', borderRadius: '4px', color: 'var(--text)', fontSize: '15px', fontFamily: 'Rajdhani, sans-serif', outline: 'none' },
  error: { color: 'var(--danger)', fontSize: '13px', textAlign: 'center', marginBottom: '12px', letterSpacing: '1px' },
  successMsg: { color: 'var(--accent)', fontSize: '13px', textAlign: 'center', marginBottom: '12px', letterSpacing: '1px' },
  btn: { width: '100%', padding: '13px', background: 'linear-gradient(135deg, var(--primary-dark), var(--primary))', border: 'none', borderRadius: '4px', color: '#fff', fontFamily: 'Orbitron, sans-serif', fontSize: '13px', fontWeight: '700', letterSpacing: '3px', cursor: 'pointer', marginTop: '8px' },
  loginLink: { textAlign: 'center', marginTop: '16px', fontSize: '13px', color: 'var(--text-dim)' },
  link: { color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' },
}

export default Register