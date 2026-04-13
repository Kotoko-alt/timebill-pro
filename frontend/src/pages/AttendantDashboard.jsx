import { useState } from 'react'
import { FaDesktop, FaSignOutAlt, FaBolt, FaExclamationTriangle } from 'react-icons/fa'
import Terminals from './Terminals'

function AttendantDashboard() {
  const username = localStorage.getItem('username')
  const [showLogoutModal, setShowLogoutModal] = useState(false)

  const handleLogout = () => setShowLogoutModal(true)
  const confirmLogout = () => { localStorage.clear(); window.location.href = '/' }
  const cancelLogout = () => setShowLogoutModal(false)

  return (
    <div style={s.page}>
      <div style={s.grid} />

      {showLogoutModal && (
        <div style={s.overlay}>
          <div style={s.modal}>
            <FaExclamationTriangle size={32} color="var(--danger)" style={{ marginBottom: '16px' }} />
            <div style={s.modalTitle}>CONFIRM LOGOUT</div>
            <div style={s.modalSub}>Are you sure you want to logout?</div>
            <div style={s.modalDivider} />
            <div style={s.modalBtns}>
              <button style={s.cancelBtn} onClick={cancelLogout}>CANCEL</button>
              <button style={s.confirmBtn} onClick={confirmLogout}>LOGOUT</button>
            </div>
          </div>
        </div>
      )}

      <div style={s.sidebar}>
        <div style={s.logo}>
          <FaDesktop size={22} color="var(--primary)" />
          <span style={s.logoText}>TimeBill<span style={s.logoPro}>Pro</span></span>
        </div>
        <div style={s.sideLabel}>ATTENDANT PANEL</div>
        <div style={s.divider} />
        <div style={s.navItem}><FaBolt size={14} /> Terminals</div>
        <div style={s.spacer} />
        <div style={s.userBox}>
          <div style={s.userLabel}>LOGGED IN AS</div>
          <div style={s.userName}>{username}</div>
        </div>
        <button style={s.logoutBtn} onClick={handleLogout}>
          <FaSignOutAlt /> LOGOUT
        </button>
      </div>

      <div style={s.main}>
        <div style={s.topbar}>
          <div>
            <div style={s.pageTitle}>TERMINALS</div>
            <div style={s.pageSubtitle}>Manage active sessions</div>
          </div>
        </div>
        <Terminals />
      </div>
    </div>
  )
}

const s = {
  page: { display: 'flex', minHeight: '100vh', background: 'var(--bg)', position: 'relative' },
  grid: { position: 'fixed', inset: 0, backgroundImage: `linear-gradient(rgba(0,200,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,200,255,0.03) 1px, transparent 1px)`, backgroundSize: '40px 40px', pointerEvents: 'none', zIndex: 0 },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
  modal: { background: '#0a1628', border: '1px solid var(--border)', borderRadius: '4px', padding: '40px', width: '340px', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 0 40px rgba(255,59,92,0.15)' },
  modalTitle: { fontFamily: 'Orbitron, sans-serif', fontSize: '16px', fontWeight: '700', color: '#fff', letterSpacing: '3px', marginBottom: '8px' },
  modalSub: { fontSize: '14px', color: 'var(--text-dim)', letterSpacing: '1px', marginBottom: '8px' },
  modalDivider: { height: '1px', width: '100%', background: 'linear-gradient(90deg, transparent, var(--danger), transparent)', opacity: 0.4, margin: '16px 0' },
  modalBtns: { display: 'flex', gap: '12px', width: '100%' },
  cancelBtn: { flex: 1, padding: '12px', background: 'rgba(0,200,255,0.06)', border: '1px solid var(--border)', borderRadius: '4px', color: 'var(--primary)', fontFamily: 'Orbitron, sans-serif', fontSize: '11px', letterSpacing: '2px', cursor: 'pointer' },
  confirmBtn: { flex: 1, padding: '12px', background: 'rgba(255,59,92,0.15)', border: '1px solid rgba(255,59,92,0.4)', borderRadius: '4px', color: 'var(--danger)', fontFamily: 'Orbitron, sans-serif', fontSize: '11px', letterSpacing: '2px', cursor: 'pointer' },
  sidebar: { width: '220px', minHeight: '100vh', background: 'rgba(10,22,40,0.98)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', padding: '24px 16px', position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 20, overflowY: 'auto' },
  logo: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' },
  logoText: { fontFamily: 'Orbitron, sans-serif', fontSize: '16px', fontWeight: '700', color: '#fff' },
  logoPro: { color: 'var(--primary)' },
  sideLabel: { fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '3px', marginBottom: '16px' },
  divider: { height: '1px', background: 'var(--border)', marginBottom: '20px' },
  navItem: { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '4px', color: 'var(--primary)', background: 'rgba(0,200,255,0.06)', fontSize: '13px', fontWeight: '600', letterSpacing: '1px', marginBottom: '8px', cursor: 'pointer', userSelect: 'none' },
  spacer: { flex: 1 },
  userBox: { background: 'rgba(0,200,255,0.04)', border: '1px solid var(--border)', borderRadius: '4px', padding: '10px 12px', marginBottom: '12px' },
  userLabel: { fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '2px' },
  userName: { fontSize: '14px', fontWeight: '600', color: 'var(--primary)', marginTop: '2px' },
  logoutBtn: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', background: 'rgba(255,59,92,0.1)', border: '1px solid rgba(255,59,92,0.3)', borderRadius: '4px', color: 'var(--danger)', fontFamily: 'Orbitron, sans-serif', fontSize: '11px', letterSpacing: '2px', cursor: 'pointer', justifyContent: 'center' },
  main: { marginLeft: '220px', flex: 1, padding: '28px', position: 'relative', zIndex: 1, overflowY: 'auto', height: '100vh' },
  topbar: { marginBottom: '28px' },
  pageTitle: { fontFamily: 'Orbitron, sans-serif', fontSize: '20px', fontWeight: '700', color: '#fff', letterSpacing: '3px' },
  pageSubtitle: { fontSize: '13px', color: 'var(--text-dim)', marginTop: '4px', letterSpacing: '1px' },
}

export default AttendantDashboard