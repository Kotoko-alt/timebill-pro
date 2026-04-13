import { useState, useEffect } from 'react'
import axios from 'axios'
import Terminals from './Terminals'
import { FaDesktop, FaSignOutAlt, FaChartBar, FaBolt, FaExclamationTriangle, FaCalendarAlt } from 'react-icons/fa'
import API from '../config'


function AdminDashboard() {
  const username = localStorage.getItem('username')
  const [summary, setSummary] = useState({ active_terminals: 0, today_earnings: '0.00' })
  const [report, setReport] = useState([])
  const [periodic, setPeriodic] = useState([])
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [activePage, setActivePage] = useState('dashboard')
  const [reportTab, setReportTab] = useState('daily')

  const fetchSummary = async () => {
    try {
      const res = await axios.get(`${API}/api/reports/summary`)
      setSummary(res.data)
    } catch (err) {}
  }

  const fetchReport = async () => {
    try {
      const res = await axios.get(`${API}/api/reports/daily`)
      setReport(res.data)
    } catch (err) {}
  }

  const fetchPeriodic = async () => {
    try {
      const res = await axios.get(`${API}/api/reports/periodic`)
      setPeriodic(res.data)
    } catch (err) {}
  }

  useEffect(() => {
    fetchSummary(); fetchReport(); fetchPeriodic()
    const interval = setInterval(() => { fetchSummary(); fetchReport(); fetchPeriodic() }, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleLogout = () => setShowLogoutModal(true)
  const confirmLogout = () => { localStorage.clear(); window.location.href = '/' }
  const cancelLogout = () => setShowLogoutModal(false)
  const handleSessionEnd = () => { fetchSummary(); fetchReport(); fetchPeriodic() }

  const formatDuration = (mins) => {
    const h = Math.floor(mins / 60)
    const m = mins % 60
    return `${String(h).padStart(2,'0')}h ${String(m).padStart(2,'0')}m`
  }

  const formatDate = (dateStr) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })
  }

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
        <div style={s.sideLabel}>ADMIN PANEL</div>
        <div style={s.divider} />
        <div style={{...s.navItem, ...(activePage === 'dashboard' ? s.navActive : {})}} onClick={() => setActivePage('dashboard')}>
          <FaBolt size={14} /> Dashboard
        </div>
        <div style={{...s.navItem, ...(activePage === 'reports' ? s.navActive : {})}} onClick={() => setActivePage('reports')}>
          <FaChartBar size={14} /> Reports
        </div>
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
        {activePage === 'dashboard' && (
          <>
            <div style={s.topbar}>
              <div>
                <div style={s.pageTitle}>DASHBOARD</div>
                <div style={s.pageSubtitle}>Real-time terminal monitoring</div>
              </div>
            </div>
            <div style={s.cards}>
              <div style={s.card}>
                <div style={s.cardIcon}><FaDesktop size={20} color="var(--primary)" /></div>
                <div style={s.cardVal}>{summary.active_terminals}</div>
                <div style={s.cardLabel}>ACTIVE TERMINALS</div>
                <div style={s.cardBar} />
              </div>
              <div style={{...s.card, ...s.cardGreen}}>
                <div style={s.cardIcon}><FaBolt size={20} color="var(--accent)" /></div>
                <div style={{...s.cardVal, color: 'var(--accent)'}}>₱{summary.today_earnings}</div>
                <div style={s.cardLabel}>TODAY'S EARNINGS</div>
                <div style={{...s.cardBar, background: 'var(--accent)'}} />
              </div>
            </div>
            <Terminals onSessionEnd={handleSessionEnd} />
          </>
        )}

        {activePage === 'reports' && (
          <>
            <div style={s.topbar}>
              <div>
                <div style={s.pageTitle}>REPORTS</div>
                <div style={s.pageSubtitle}>Transaction records and earnings history</div>
              </div>
            </div>
            <div style={s.tabs}>
              <button style={{...s.tab, ...(reportTab === 'daily' ? s.tabActive : {})}} onClick={() => setReportTab('daily')}>
                <FaChartBar size={12} /> TODAY'S TRANSACTIONS
              </button>
              <button style={{...s.tab, ...(reportTab === 'periodic' ? s.tabActive : {})}} onClick={() => setReportTab('periodic')}>
                <FaCalendarAlt size={12} /> EARNINGS HISTORY
              </button>
            </div>

            {reportTab === 'daily' && (
              <table style={s.table}>
                <thead>
                  <tr>{['Terminal','Started','Ended','Duration','Amount'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {report.length === 0
                    ? <tr><td colSpan="5" style={s.empty}>No transactions today yet.</td></tr>
                    : report.map((row, i) => (
                      <tr key={i} style={s.tr}>
                        <td style={s.td}>{row.terminal}</td>
                        <td style={s.td}>{new Date(row.started_at).toLocaleTimeString()}</td>
                        <td style={s.td}>{row.ended_at ? new Date(row.ended_at).toLocaleTimeString() : '—'}</td>
                        <td style={s.td}>{formatDuration(row.total_minutes)}</td>
                        <td style={{...s.td, color: 'var(--accent)', fontWeight: '600'}}>₱{parseFloat(row.amount).toFixed(2)}</td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            )}

            {reportTab === 'periodic' && (
              <table style={s.table}>
                <thead>
                  <tr>{['Date','Total Sessions','Total Earnings'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {periodic.length === 0
                    ? <tr><td colSpan="3" style={s.empty}>No records found.</td></tr>
                    : periodic.map((row, i) => (
                      <tr key={i} style={s.tr}>
                        <td style={s.td}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <FaCalendarAlt size={12} color="var(--text-dim)" />
                            {formatDate(row.date)}
                          </div>
                        </td>
                        <td style={s.td}>{row.total_sessions} session(s)</td>
                        <td style={{...s.td, color: 'var(--accent)', fontWeight: '600'}}>₱{parseFloat(row.total_earnings).toFixed(2)}</td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            )}
          </>
        )}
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
  navItem: { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '4px', color: 'var(--text-dim)', background: 'transparent', fontSize: '13px', fontWeight: '600', letterSpacing: '1px', marginBottom: '8px', cursor: 'pointer', userSelect: 'none', border: '1px solid transparent' },
  navActive: { color: 'var(--primary)', background: 'rgba(0,200,255,0.08)', border: '1px solid var(--border)' },
  spacer: { flex: 1 },
  userBox: { background: 'rgba(0,200,255,0.04)', border: '1px solid var(--border)', borderRadius: '4px', padding: '10px 12px', marginBottom: '12px' },
  userLabel: { fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '2px' },
  userName: { fontSize: '14px', fontWeight: '600', color: 'var(--primary)', marginTop: '2px' },
  logoutBtn: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', background: 'rgba(255,59,92,0.1)', border: '1px solid rgba(255,59,92,0.3)', borderRadius: '4px', color: 'var(--danger)', fontFamily: 'Orbitron, sans-serif', fontSize: '11px', letterSpacing: '2px', cursor: 'pointer', justifyContent: 'center' },
  main: { marginLeft: '220px', flex: 1, padding: '28px', position: 'relative', zIndex: 1, overflowY: 'auto', height: '100vh' },
  topbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' },
  pageTitle: { fontFamily: 'Orbitron, sans-serif', fontSize: '20px', fontWeight: '700', color: '#fff', letterSpacing: '3px' },
  pageSubtitle: { fontSize: '13px', color: 'var(--text-dim)', marginTop: '4px', letterSpacing: '1px' },
  cards: { display: 'flex', gap: '16px', marginBottom: '28px' },
  card: { background: 'rgba(10,22,40,0.9)', border: '1px solid var(--border)', borderRadius: '4px', padding: '24px', minWidth: '200px', position: 'relative', overflow: 'hidden' },
  cardGreen: { borderColor: 'rgba(0,255,157,0.2)' },
  cardIcon: { marginBottom: '12px' },
  cardVal: { fontFamily: 'Orbitron, sans-serif', fontSize: '32px', fontWeight: '700', color: 'var(--primary)', marginBottom: '6px' },
  cardLabel: { fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '2px' },
  cardBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '2px', background: 'var(--primary)', opacity: 0.5 },
  tabs: { display: 'flex', gap: '8px', marginBottom: '20px' },
  tab: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: 'transparent', border: '1px solid var(--border)', borderRadius: '4px', color: 'var(--text-dim)', fontFamily: 'Orbitron, sans-serif', fontSize: '11px', letterSpacing: '2px', cursor: 'pointer' },
  tabActive: { background: 'rgba(0,200,255,0.08)', color: 'var(--primary)', borderColor: 'rgba(0,200,255,0.3)' },
  table: { width: '100%', borderCollapse: 'collapse', background: 'rgba(10,22,40,0.9)', border: '1px solid var(--border)', borderRadius: '4px' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '2px', borderBottom: '1px solid var(--border)', background: 'rgba(0,200,255,0.04)' },
  tr: { borderBottom: '1px solid var(--border)' },
  td: { padding: '12px 16px', fontSize: '14px', color: 'var(--text)' },
  empty: { padding: '24px', textAlign: 'center', color: 'var(--text-dim)', fontSize: '13px' },
}

export default AdminDashboard