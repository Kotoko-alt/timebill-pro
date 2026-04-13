import { useState, useEffect } from 'react'
import axios from 'axios'
import { FaDesktop, FaPlay, FaStop, FaClock, FaUnlock, FaPlus } from 'react-icons/fa'
import API from '../config'

const OPEN_RATE = 0.25

function getElapsed(startedAt) {
  const diff = Math.floor((new Date() - new Date(startedAt)) / 1000)
  const h = Math.floor(diff / 3600)
  const m = Math.floor((diff % 3600) / 60)
  const s = diff % 60
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
}

function getRemaining(startedAt, packageMinutes) {
  const elapsed = Math.floor((new Date() - new Date(startedAt)) / 1000)
  const total = packageMinutes * 60
  const remaining = total - elapsed
  if (remaining <= 0) return '00:00:00'
  const h = Math.floor(remaining / 3600)
  const m = Math.floor((remaining % 3600) / 60)
  const s = remaining % 60
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
}

function getRemainingSeconds(startedAt, packageMinutes) {
  const elapsed = Math.floor((new Date() - new Date(startedAt)) / 1000)
  return (packageMinutes * 60) - elapsed
}

function getOpenAmount(startedAt) {
  const secs = (new Date() - new Date(startedAt)) / 1000
  const amount = (secs / 3600) * 15
  return amount.toFixed(2)
}

function isExpired(startedAt, packageMinutes) {
  const elapsed = Math.floor((new Date() - new Date(startedAt)) / 1000)
  return elapsed >= packageMinutes * 60
}

function Terminals({ onSessionEnd }) {
  const [terminals, setTerminals] = useState([])
  const [activeSessions, setActiveSessions] = useState({})
  const [packages, setPackages] = useState([])
  const [tick, setTick] = useState(0)
  const [receipt, setReceipt] = useState(null)
  const [selectingFor, setSelectingFor] = useState(null)
  const [sessionType, setSessionType] = useState(null)
  const [extendingFor, setExtendingFor] = useState(null)

  const fetchTerminals = async () => {
    try {
      const res = await axios.get(`${API}/api/terminals`)
      setTerminals(res.data)
    } catch (err) {}
  }

  const fetchActiveSessions = async () => {
    try {
      const res = await axios.get(`${API}/api/sessions/active`)
      const map = {}
      res.data.forEach(s => { map[s.terminal_id] = s })
      setActiveSessions(map)
    } catch (err) {}
  }

  const fetchPackages = async () => {
    try {
      const res = await axios.get(`${API}/api/sessions/packages`)
      setPackages(res.data)
    } catch (err) {}
  }

  useEffect(() => {
    fetchTerminals()
    fetchActiveSessions()
    fetchPackages()
    const d = setInterval(() => { fetchTerminals(); fetchActiveSessions() }, 5000)
    const t = setInterval(() => setTick(t => t + 1), 1000)
    return () => { clearInterval(d); clearInterval(t) }
  }, [])

  useEffect(() => {
    Object.values(activeSessions).forEach(session => {
      if (session.package_minutes && isExpired(session.started_at, session.package_minutes)) {
        handleEnd(session.terminal_id, null, true)
      }
    })
  }, [tick])

  const handleStartClick = (terminal_id) => {
    setSelectingFor(terminal_id)
    setSessionType(null)
  }

  const handlePackageSelect = async (terminal_id, package_id) => {
    try {
      await axios.post(`${API}/api/sessions/start`, { terminal_id, package_id })
      setSelectingFor(null)
      setSessionType(null)
      fetchTerminals()
      fetchActiveSessions()
    } catch (err) {}
  }

  const handleOpenTimeStart = async (terminal_id) => {
    try {
      await axios.post(`${API}/api/sessions/start`, { terminal_id, open_time: true })
      setSelectingFor(null)
      setSessionType(null)
      fetchTerminals()
      fetchActiveSessions()
    } catch (err) {}
  }

  const handleExtend = async (session_id, add_minutes, add_price) => {
    try {
      await axios.post(`${API}/api/sessions/extend`, { session_id, add_minutes, add_price })
      setExtendingFor(null)
      fetchActiveSessions()
    } catch (err) {}
  }

  const handleEnd = async (terminal_id, terminal_name, autoEnd = false) => {
    try {
      const session = activeSessions[terminal_id]
      if (!session) return
      const isOpen = !session.package_minutes
      const res = await axios.post(`${API}/api/sessions/end`, {
        session_id: session.session_id,
        terminal_id,
        open_time: isOpen,
        open_rate: OPEN_RATE
      })
      setReceipt({
        terminal: terminal_name || session.name,
        started_at: session.started_at,
        total_minutes: res.data.total_minutes,
        amount: res.data.amount,
        autoEnd,
        isOpen
      })
      fetchTerminals()
      fetchActiveSessions()
      if (onSessionEnd) onSessionEnd()
    } catch (err) {}
  }

  return (
    <div>
      <div style={s.sectionTitle}>
        <FaDesktop size={14} /> TERMINAL MANAGEMENT
        <span style={{display:'none'}}>{tick}</span>
      </div>
      <div style={s.grid}>
        {terminals.map(t => {
          const active = activeSessions[t.id]
          const isOccupied = t.status === 'occupied'
          const isOpen = active && !active.package_minutes
          const expired = active && active.package_minutes && isExpired(active.started_at, active.package_minutes)
          const remainingSecs = active && active.package_minutes ? getRemainingSeconds(active.started_at, active.package_minutes) : 999
          const isLow = !isOpen && !expired && remainingSecs <= 300

          return (
            <div key={t.id} style={{
              ...s.card,
              ...(isOccupied ? s.cardOccupied : {}),
              ...(expired ? s.cardExpired : {}),
              ...(isOpen ? s.cardOpen : {}),
              ...(isLow ? s.cardLow : {})
            }}>
              <div style={s.cardTop}>
                <FaDesktop size={28} color={expired ? '#ff9500' : isLow ? '#ffcc00' : isOpen ? 'var(--accent)' : isOccupied ? 'var(--danger)' : 'var(--primary)'} />
                <span style={{
                  ...s.badge,
                  background: expired ? 'rgba(255,149,0,0.15)' : isLow ? 'rgba(255,204,0,0.15)' : isOpen ? 'rgba(0,255,157,0.1)' : isOccupied ? 'rgba(255,59,92,0.15)' : 'rgba(0,200,255,0.1)',
                  color: expired ? '#ff9500' : isLow ? '#ffcc00' : isOpen ? 'var(--accent)' : isOccupied ? 'var(--danger)' : 'var(--primary)',
                  border: `1px solid ${expired ? 'rgba(255,149,0,0.3)' : isLow ? 'rgba(255,204,0,0.3)' : isOpen ? 'rgba(0,255,157,0.2)' : isOccupied ? 'rgba(255,59,92,0.3)' : 'var(--border)'}`
                }}>
                  {expired ? 'EXPIRED' : isLow ? 'LOW TIME' : isOpen ? 'OPEN TIME' : t.status.toUpperCase()}
                </span>
              </div>

              <div style={s.pcName}>{t.name}</div>

              {active && (
                <div style={s.packageInfo}>
                  {isOpen
                    ? <span style={{color: 'var(--accent)'}}>
                        ₱{getOpenAmount(active.started_at)}
                        <span style={{fontSize:'10px', color:'var(--text-dim)'}}> (₱15/hr)</span>
                      </span>
                    : <span>₱{parseFloat(active.package_price).toFixed(2)} — {active.package_minutes} min</span>
                  }
                </div>
              )}

              <div style={s.timer}>
                <FaClock size={11} color="var(--text-dim)" />
                {active
                  ? isOpen
                    ? <span style={{...s.timerVal, color: 'var(--accent)'}}>{getElapsed(active.started_at)}</span>
                    : <span style={{...s.timerVal, color: expired ? '#ff9500' : isLow ? '#ffcc00' : 'var(--danger)'}}>
                        {expired ? 'TIME UP' : getRemaining(active.started_at, active.package_minutes)}
                      </span>
                  : <span style={s.timerDim}>—</span>
                }
              </div>

              {isOccupied && (
                <div style={s.btnRow}>
                  {!isOpen && !expired && (
                    <button style={s.addTimeBtn} onClick={() => setExtendingFor(active)}>
                      <FaPlus size={9} /> ADD TIME
                    </button>
                  )}
                  <button style={{
                    ...s.endBtn,
                    ...(expired ? s.expiredBtn : {}),
                    ...(isOpen ? s.openEndBtn : {}),
                    ...(isLow ? s.lowEndBtn : {}),
                  }} onClick={() => handleEnd(t.id, t.name)}>
                    <FaStop size={11} /> {expired ? 'COLLECT & END' : 'END'}
                  </button>
                </div>
              )}

              {!isOccupied && (
                <button style={s.startBtn} onClick={() => handleStartClick(t.id)}>
                  <FaPlay size={11} /> START SESSION
                </button>
              )}

              <div style={{...s.bottomBar, background: expired ? '#ff9500' : isLow ? '#ffcc00' : isOpen ? 'var(--accent)' : isOccupied ? 'var(--danger)' : 'var(--primary)'}} />
            </div>
          )
        })}
      </div>

      {selectingFor && !sessionType && (
        <div style={s.overlay}>
          <div style={s.modalBox}>
            <div style={s.modalHeader}>
              <FaDesktop size={18} color="var(--primary)" />
              <span style={s.modalTitle}>SELECT SESSION TYPE</span>
            </div>
            <div style={s.modalDivider} />
            <div style={s.typeGrid}>
              <button style={s.typeBtn} onClick={() => setSessionType('package')}>
                <FaClock size={24} color="var(--primary)" style={{marginBottom: '10px'}} />
                <div style={s.typeName}>PACKAGE</div>
                <div style={s.typeSub}>Fixed time & price</div>
              </button>
              <button style={{...s.typeBtn, ...s.typeBtnOpen}} onClick={() => handleOpenTimeStart(selectingFor)}>
                <FaUnlock size={24} color="var(--accent)" style={{marginBottom: '10px'}} />
                <div style={{...s.typeName, color: 'var(--accent)'}}>OPEN TIME</div>
                <div style={s.typeSub}>₱15/hr, no limit</div>
              </button>
            </div>
            <button style={s.cancelBtn} onClick={() => setSelectingFor(null)}>CANCEL</button>
          </div>
        </div>
      )}

      {selectingFor && sessionType === 'package' && (
        <div style={s.overlay}>
          <div style={s.modalBox}>
            <div style={s.modalHeader}>
              <FaDesktop size={18} color="var(--primary)" />
              <span style={s.modalTitle}>SELECT PACKAGE</span>
            </div>
            <div style={s.modalDivider} />
            <div style={s.packageGrid}>
              {packages.map(pkg => (
                <button key={pkg.id} style={s.packageBtn} onClick={() => handlePackageSelect(selectingFor, pkg.id)}>
                  <div style={s.pkgName}>{pkg.name}</div>
                  <div style={s.pkgPrice}>₱{parseFloat(pkg.price).toFixed(2)}</div>
                  <div style={s.pkgDuration}>{pkg.duration_minutes} minutes</div>
                </button>
              ))}
            </div>
            <button style={s.cancelBtn} onClick={() => setSessionType(null)}>← BACK</button>
          </div>
        </div>
      )}

      {extendingFor && (
        <div style={s.overlay}>
          <div style={s.modalBox}>
            <div style={s.modalHeader}>
              <FaPlus size={18} color="var(--accent)" />
              <span style={{...s.modalTitle, color: 'var(--accent)'}}>ADD TIME</span>
            </div>
            <div style={s.modalDivider} />
            <p style={s.extendSub}>Select additional time to add:</p>
            <div style={s.packageGrid}>
              {packages.map(pkg => (
                <button key={pkg.id} style={{...s.packageBtn, ...s.extendBtn}}
                  onClick={() => handleExtend(extendingFor.session_id, pkg.duration_minutes, pkg.price)}>
                  <div style={s.pkgName}>{pkg.name}</div>
                  <div style={s.pkgPrice}>₱{parseFloat(pkg.price).toFixed(2)}</div>
                  <div style={s.pkgDuration}>+{pkg.duration_minutes} minutes</div>
                </button>
              ))}
            </div>
            <button style={s.cancelBtn} onClick={() => setExtendingFor(null)}>CANCEL</button>
          </div>
        </div>
      )}

      {receipt && (
        <div style={s.overlay}>
          <div style={s.receiptBox}>
            {receipt.autoEnd && (
              <div style={s.expiredBanner}>⏰ SESSION TIME EXPIRED</div>
            )}
            <div style={s.receiptHeader}>
              <FaDesktop size={20} color="var(--primary)" />
              <span style={s.receiptTitle}>SESSION RECEIPT</span>
            </div>
            <div style={s.receiptDivider} />
            <div style={s.receiptRow}><span style={s.receiptLabel}>TERMINAL</span><span>{receipt.terminal}</span></div>
            <div style={s.receiptRow}><span style={s.receiptLabel}>TYPE</span><span style={{color: receipt.isOpen ? 'var(--accent)' : 'var(--primary)'}}>{receipt.isOpen ? 'OPEN TIME' : 'PACKAGE'}</span></div>
            <div style={s.receiptRow}><span style={s.receiptLabel}>STARTED</span><span>{new Date(receipt.started_at).toLocaleTimeString()}</span></div>
            <div style={s.receiptRow}><span style={s.receiptLabel}>DURATION</span><span>{receipt.total_minutes} min(s)</span></div>
            <div style={s.receiptDivider} />
            <div style={s.receiptTotal}>
              <span>TOTAL CHARGE</span>
              <span style={s.receiptAmount}>₱{parseFloat(receipt.amount).toFixed(2)}</span>
            </div>
            <button style={s.closeBtn} onClick={() => setReceipt(null)}>CLOSE</button>
          </div>
        </div>
      )}
    </div>
  )
}

const s = {
  sectionTitle: { display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'Orbitron, sans-serif', fontSize: '12px', color: 'var(--primary)', letterSpacing: '2px', marginBottom: '16px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px', marginBottom: '8px' },
  card: { background: 'rgba(10,22,40,0.9)', border: '1px solid var(--border)', borderRadius: '4px', padding: '20px 16px', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: '10px' },
  cardOccupied: { borderColor: 'rgba(255,59,92,0.25)', background: 'rgba(255,59,92,0.04)' },
  cardExpired: { borderColor: 'rgba(255,149,0,0.35)', background: 'rgba(255,149,0,0.06)' },
  cardOpen: { borderColor: 'rgba(0,255,157,0.25)', background: 'rgba(0,255,157,0.04)' },
  cardLow: { borderColor: 'rgba(255,204,0,0.35)', background: 'rgba(255,204,0,0.04)' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  badge: { fontSize: '10px', padding: '3px 8px', borderRadius: '2px', fontWeight: '600', letterSpacing: '1px' },
  pcName: { fontFamily: 'Orbitron, sans-serif', fontSize: '16px', fontWeight: '700', color: '#fff' },
  packageInfo: { fontSize: '12px', color: 'var(--text-dim)', letterSpacing: '1px' },
  timer: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' },
  timerVal: { fontFamily: 'monospace', fontWeight: '700', fontSize: '15px' },
  timerDim: { color: 'var(--text-dim)' },
  btnRow: { display: 'flex', gap: '6px' },
  startBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '8px', background: 'rgba(0,200,255,0.1)', border: '1px solid rgba(0,200,255,0.3)', borderRadius: '3px', color: 'var(--primary)', fontFamily: 'Orbitron, sans-serif', fontSize: '10px', letterSpacing: '1px', cursor: 'pointer' },
  endBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '8px', background: 'rgba(255,59,92,0.1)', border: '1px solid rgba(255,59,92,0.3)', borderRadius: '3px', color: 'var(--danger)', fontFamily: 'Orbitron, sans-serif', fontSize: '10px', letterSpacing: '1px', cursor: 'pointer', flex: 1 },
  addTimeBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', padding: '8px', background: 'rgba(0,255,157,0.08)', border: '1px solid rgba(0,255,157,0.25)', borderRadius: '3px', color: 'var(--accent)', fontFamily: 'Orbitron, sans-serif', fontSize: '10px', letterSpacing: '1px', cursor: 'pointer', flex: 1 },
  expiredBtn: { background: 'rgba(255,149,0,0.15)', border: '1px solid rgba(255,149,0,0.4)', color: '#ff9500' },
  openEndBtn: { background: 'rgba(0,255,157,0.08)', border: '1px solid rgba(0,255,157,0.25)', color: 'var(--accent)' },
  lowEndBtn: { background: 'rgba(255,204,0,0.1)', border: '1px solid rgba(255,204,0,0.3)', color: '#ffcc00' },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '2px', opacity: 0.5 },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
  modalBox: { background: '#0a1628', border: '1px solid var(--border)', borderRadius: '4px', padding: '32px', width: '380px', boxShadow: '0 0 40px rgba(0,200,255,0.1)' },
  modalHeader: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' },
  modalTitle: { fontFamily: 'Orbitron, sans-serif', fontSize: '14px', letterSpacing: '3px', color: 'var(--primary)' },
  modalDivider: { height: '1px', background: 'linear-gradient(90deg, transparent, var(--primary), transparent)', opacity: 0.3, margin: '0 0 20px 0' },
  typeGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' },
  typeBtn: { padding: '24px 16px', background: 'rgba(0,200,255,0.05)', border: '1px solid var(--border)', borderRadius: '4px', cursor: 'pointer', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  typeBtnOpen: { background: 'rgba(0,255,157,0.05)', borderColor: 'rgba(0,255,157,0.2)' },
  typeName: { fontFamily: 'Orbitron, sans-serif', fontSize: '12px', color: 'var(--primary)', letterSpacing: '2px', marginBottom: '6px' },
  typeSub: { fontSize: '11px', color: 'var(--text-dim)' },
  packageGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' },
  packageBtn: { padding: '16px 12px', background: 'rgba(0,200,255,0.05)', border: '1px solid var(--border)', borderRadius: '4px', cursor: 'pointer', textAlign: 'center' },
  extendBtn: { background: 'rgba(0,255,157,0.05)', borderColor: 'rgba(0,255,157,0.2)' },
  extendSub: { fontSize: '13px', color: 'var(--text-dim)', marginBottom: '16px', letterSpacing: '1px' },
  pkgName: { fontFamily: 'Orbitron, sans-serif', fontSize: '11px', color: 'var(--primary)', letterSpacing: '1px', marginBottom: '6px' },
  pkgPrice: { fontSize: '20px', fontWeight: '700', color: 'var(--accent)', marginBottom: '4px' },
  pkgDuration: { fontSize: '11px', color: 'var(--text-dim)' },
  cancelBtn: { width: '100%', padding: '10px', background: 'transparent', border: '1px solid var(--border)', borderRadius: '4px', color: 'var(--text-dim)', fontFamily: 'Orbitron, sans-serif', fontSize: '11px', letterSpacing: '2px', cursor: 'pointer' },
  receiptBox: { background: '#0a1628', border: '1px solid var(--border)', borderRadius: '4px', padding: '32px', width: '340px', boxShadow: '0 0 40px rgba(0,200,255,0.1)' },
  expiredBanner: { background: 'rgba(255,149,0,0.1)', border: '1px solid rgba(255,149,0,0.3)', borderRadius: '4px', padding: '8px', textAlign: 'center', color: '#ff9500', fontSize: '12px', fontFamily: 'Orbitron, sans-serif', letterSpacing: '2px', marginBottom: '16px' },
  receiptHeader: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' },
  receiptTitle: { fontFamily: 'Orbitron, sans-serif', fontSize: '14px', letterSpacing: '3px', color: 'var(--primary)' },
  receiptDivider: { height: '1px', background: 'linear-gradient(90deg, transparent, var(--primary), transparent)', opacity: 0.3, margin: '16px 0' },
  receiptRow: { display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '10px' },
  receiptLabel: { color: 'var(--text-dim)', letterSpacing: '1px', fontSize: '12px' },
  receiptTotal: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Orbitron, sans-serif', fontSize: '13px', letterSpacing: '1px' },
  receiptAmount: { fontSize: '24px', color: 'var(--accent)', fontWeight: '700' },
  closeBtn: { width: '100%', marginTop: '20px', padding: '12px', background: 'linear-gradient(135deg, var(--primary-dark), var(--primary))', border: 'none', borderRadius: '3px', color: '#fff', fontFamily: 'Orbitron, sans-serif', fontSize: '12px', letterSpacing: '3px', cursor: 'pointer' },
}

export default Terminals