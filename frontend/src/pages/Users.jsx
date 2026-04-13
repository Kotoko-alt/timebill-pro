import { useState, useEffect } from 'react'
import axios from 'axios'
import { FaUser, FaPlus, FaTrash, FaEye, FaEyeSlash } from 'react-icons/fa'
import API from '../config'

function Users() {
  const [users, setUsers] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('attendant')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${API}/api/users`)
      setUsers(res.data)
    } catch (err) {}
  }

  useEffect(() => { fetchUsers() }, [])

  const handleCreate = async () => {
    if (!username || !password) { setError('All fields are required'); return }
    try {
      await axios.post(`${API}/api/users`, { username, password, role })
      setSuccess('User created successfully!')
      setError('')
      setUsername('')
      setPassword('')
      setRole('attendant')
      setShowModal(false)
      fetchUsers()
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user')
    }
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/api/users/${id}`)
      setDeleteConfirm(null)
      fetchUsers()
    } catch (err) {}
  }

  return (
    <div>
      <div style={s.topRow}>
        <div style={s.sectionTitle}><FaUser size={14} /> USER MANAGEMENT</div>
        <button style={s.addBtn} onClick={() => { setShowModal(true); setError('') }}>
          <FaPlus size={11} /> ADD USER
        </button>
      </div>

      {success && <div style={s.successBanner}>{success}</div>}

      <table style={s.table}>
        <thead>
          <tr>
            {['ID', 'Username', 'Role', 'Action'].map(h => (
              <th key={h} style={s.th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {users.length === 0 ? (
            <tr><td colSpan="4" style={s.empty}>No users found.</td></tr>
          ) : users.map(u => (
            <tr key={u.id} style={s.tr}>
              <td style={s.td}>{u.id}</td>
              <td style={s.td}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FaUser size={12} color="var(--text-dim)" />
                  {u.username}
                </div>
              </td>
              <td style={s.td}>
                <span style={{
                  ...s.roleBadge,
                  background: u.role === 'admin' ? 'rgba(0,200,255,0.1)' : 'rgba(0,255,157,0.1)',
                  color: u.role === 'admin' ? 'var(--primary)' : 'var(--accent)',
                  border: `1px solid ${u.role === 'admin' ? 'rgba(0,200,255,0.3)' : 'rgba(0,255,157,0.3)'}`
                }}>
                  {u.role.toUpperCase()}
                </span>
              </td>
              <td style={s.td}>
                <button style={s.deleteBtn} onClick={() => setDeleteConfirm(u)}>
                  <FaTrash size={11} /> DELETE
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Add User Modal */}
      {showModal && (
        <div style={s.overlay}>
          <div style={s.modalBox}>
            <div style={s.modalHeader}>
              <FaPlus size={16} color="var(--primary)" />
              <span style={s.modalTitle}>ADD NEW USER</span>
            </div>
            <div style={s.modalDivider} />

            <div style={s.formGroup}>
              <label style={s.label}>USERNAME</label>
              <input
                style={s.input}
                type="text"
                placeholder="Enter username"
                value={username}
                onChange={e => setUsername(e.target.value)}
              />
            </div>

            <div style={s.formGroup}>
              <label style={s.label}>PASSWORD</label>
              <div style={{ position: 'relative' }}>
                <input
                  style={s.input}
                  type={showPass ? 'text' : 'password'}
                  placeholder="Enter password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
                <div style={s.eyeIcon} onClick={() => setShowPass(!showPass)}>
                  {showPass ? <FaEyeSlash color="var(--text-dim)" /> : <FaEye color="var(--text-dim)" />}
                </div>
              </div>
            </div>

            <div style={s.formGroup}>
              <label style={s.label}>ROLE</label>
              <select
                style={s.select}
                value={role}
                onChange={e => setRole(e.target.value)}
              >
                <option value="attendant">Attendant</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {error && <div style={s.errorBanner}>{error}</div>}

            <div style={s.modalBtns}>
              <button style={s.cancelBtn} onClick={() => { setShowModal(false); setError('') }}>CANCEL</button>
              <button style={s.confirmBtn} onClick={handleCreate}>CREATE USER</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div style={s.overlay}>
          <div style={s.modalBox}>
            <div style={s.modalHeader}>
              <FaTrash size={16} color="var(--danger)" />
              <span style={{...s.modalTitle, color: 'var(--danger)'}}>DELETE USER</span>
            </div>
            <div style={{...s.modalDivider, background: 'linear-gradient(90deg, transparent, var(--danger), transparent)'}} />
            <p style={s.deleteMsg}>Are you sure you want to delete <strong style={{color: '#fff'}}>{deleteConfirm.username}</strong>?</p>
            <div style={s.modalBtns}>
              <button style={s.cancelBtn} onClick={() => setDeleteConfirm(null)}>CANCEL</button>
              <button style={{...s.confirmBtn, background: 'rgba(255,59,92,0.15)', border: '1px solid rgba(255,59,92,0.4)', color: 'var(--danger)'}}
                onClick={() => handleDelete(deleteConfirm.id)}>DELETE</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const s = {
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  sectionTitle: { display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'Orbitron, sans-serif', fontSize: '12px', color: 'var(--primary)', letterSpacing: '2px' },
  addBtn: { display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', background: 'rgba(0,200,255,0.1)', border: '1px solid rgba(0,200,255,0.3)', borderRadius: '4px', color: 'var(--primary)', fontFamily: 'Orbitron, sans-serif', fontSize: '11px', letterSpacing: '2px', cursor: 'pointer' },
  successBanner: { background: 'rgba(0,255,157,0.1)', border: '1px solid rgba(0,255,157,0.3)', borderRadius: '4px', padding: '10px 16px', color: 'var(--accent)', fontSize: '13px', marginBottom: '16px', letterSpacing: '1px' },
  errorBanner: { background: 'rgba(255,59,92,0.1)', border: '1px solid rgba(255,59,92,0.3)', borderRadius: '4px', padding: '10px 16px', color: 'var(--danger)', fontSize: '13px', marginBottom: '12px', letterSpacing: '1px' },
  table: { width: '100%', borderCollapse: 'collapse', background: 'rgba(10,22,40,0.9)', border: '1px solid var(--border)', borderRadius: '4px' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '2px', borderBottom: '1px solid var(--border)', background: 'rgba(0,200,255,0.04)' },
  tr: { borderBottom: '1px solid var(--border)' },
  td: { padding: '12px 16px', fontSize: '14px', color: 'var(--text)' },
  empty: { padding: '24px', textAlign: 'center', color: 'var(--text-dim)', fontSize: '13px' },
  roleBadge: { fontSize: '10px', padding: '3px 10px', borderRadius: '2px', fontWeight: '600', letterSpacing: '1px' },
  deleteBtn: { display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: 'rgba(255,59,92,0.1)', border: '1px solid rgba(255,59,92,0.3)', borderRadius: '3px', color: 'var(--danger)', fontFamily: 'Orbitron, sans-serif', fontSize: '10px', letterSpacing: '1px', cursor: 'pointer' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
  modalBox: { background: '#0a1628', border: '1px solid var(--border)', borderRadius: '4px', padding: '32px', width: '380px', boxShadow: '0 0 40px rgba(0,200,255,0.1)' },
  modalHeader: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' },
  modalTitle: { fontFamily: 'Orbitron, sans-serif', fontSize: '14px', letterSpacing: '3px', color: 'var(--primary)' },
  modalDivider: { height: '1px', background: 'linear-gradient(90deg, transparent, var(--primary), transparent)', opacity: 0.3, margin: '0 0 20px 0' },
  formGroup: { marginBottom: '16px' },
  label: { display: 'block', fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '6px', fontFamily: 'Orbitron, sans-serif' },
  input: { width: '100%', padding: '10px 40px 10px 14px', background: 'rgba(0,200,255,0.04)', border: '1px solid var(--border)', borderRadius: '4px', color: 'var(--text)', fontSize: '14px', fontFamily: 'Rajdhani, sans-serif', outline: 'none' },
  select: { width: '100%', padding: '10px 14px', background: 'rgba(0,200,255,0.04)', border: '1px solid var(--border)', borderRadius: '4px', color: 'var(--text)', fontSize: '14px', fontFamily: 'Rajdhani, sans-serif', outline: 'none' },
  eyeIcon: { position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer' },
  modalBtns: { display: 'flex', gap: '12px', marginTop: '8px' },
  cancelBtn: { flex: 1, padding: '12px', background: 'transparent', border: '1px solid var(--border)', borderRadius: '4px', color: 'var(--text-dim)', fontFamily: 'Orbitron, sans-serif', fontSize: '11px', letterSpacing: '2px', cursor: 'pointer' },
  confirmBtn: { flex: 1, padding: '12px', background: 'rgba(0,200,255,0.1)', border: '1px solid rgba(0,200,255,0.3)', borderRadius: '4px', color: 'var(--primary)', fontFamily: 'Orbitron, sans-serif', fontSize: '11px', letterSpacing: '2px', cursor: 'pointer' },
  deleteMsg: { fontSize: '14px', color: 'var(--text-dim)', marginBottom: '20px', lineHeight: '1.6' },
}

export default Users