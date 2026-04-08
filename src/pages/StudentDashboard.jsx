import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

export default function StudentDashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user'))
  const [tab, setTab] = useState('assignments')
  const [assignments, setAssignments] = useState([])
  const [mySubmissions, setMySubmissions] = useState([])
  const [uploading, setUploading] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAssignments()
    fetchMySubmissions()
  }, [])

  const fetchAssignments = async () => {
    try {
      const res = await api.get('/api/assignments')
      setAssignments(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchMySubmissions = async () => {
    try {
      const res = await api.get('/api/submissions/my')
      setMySubmissions(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleSubmit = async (assignmentId, file) => {
    if (!file) return alert('Please select a file')
    setUploading(assignmentId)
    const formData = new FormData()
    formData.append('file', file)
    try {
      await api.post(`/api/submissions/submit/${assignmentId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      alert('Submitted successfully!')
      fetchAssignments()
      fetchMySubmissions()
    } catch (err) {
      alert(err.response?.data?.message || 'Submission failed')
    } finally {
      setUploading(null)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('user')
    navigate('/login')
  }

  const graded = mySubmissions.filter(s => s.status === 'GRADED').length
  const pending = mySubmissions.filter(s => s.status === 'SUBMITTED').length

  return (
    <div style={styles.page}>
      {/* Navbar */}
      <div style={styles.navbar}>
        <span style={styles.brand}>📚 AssignmentHub</span>
        <div style={styles.navRight}>
          <span style={styles.welcome}>👋 {user?.fullName}</span>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </div>

      <div style={styles.content}>
        {/* Stats */}
        <div style={styles.statsRow}>
          <div style={styles.statCard}>
            <div style={styles.statNum}>{assignments.length}</div>
            <div style={styles.statLabel}>Available Assignments</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statNum}>{mySubmissions.length}</div>
            <div style={styles.statLabel}>My Submissions</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statNum, color: '#16a34a' }}>{graded}</div>
            <div style={styles.statLabel}>Graded</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statNum, color: '#d97706' }}>{pending}</div>
            <div style={styles.statLabel}>Pending Review</div>
          </div>
        </div>

        {/* Tabs */}
        <div style={styles.tabs}>
          <button
            style={tab === 'assignments' ? styles.activeTab : styles.tab}
            onClick={() => setTab('assignments')}
          >📋 Assignments</button>
          <button
            style={tab === 'submissions' ? styles.activeTab : styles.tab}
            onClick={() => setTab('submissions')}
          >📝 My Submissions</button>
        </div>

        {/* Assignments Tab */}
        {tab === 'assignments' && (
          <div>
            <h2 style={styles.sectionTitle}>Available Assignments</h2>
            {loading ? (
              <div style={styles.loading}>Loading...</div>
            ) : assignments.length === 0 ? (
              <div style={styles.empty}>No assignments available yet.</div>
            ) : (
              <div style={styles.grid}>
                {assignments.map(a => (
                  <AssignmentCard
                    key={a.id}
                    assignment={a}
                    onSubmit={handleSubmit}
                    uploading={uploading === a.id}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* My Submissions Tab */}
        {tab === 'submissions' && (
          <div>
            <h2 style={styles.sectionTitle}>My Submissions</h2>
            {mySubmissions.length === 0 ? (
              <div style={styles.empty}>You haven't submitted anything yet.</div>
            ) : (
              <div style={styles.submissionList}>
                {mySubmissions.map(s => (
                  <div key={s.id} style={styles.submissionCard}>
                    <div style={styles.subTop}>
                      <h3 style={styles.subTitle}>{s.assignmentTitle}</h3>
                      <span style={{
                        ...styles.statusBadge,
                        background: s.status === 'GRADED' ? '#dcfce7' : '#fef9c3',
                        color: s.status === 'GRADED' ? '#16a34a' : '#a16207',
                      }}>{s.status}</span>
                    </div>
                    <p style={styles.subFile}>📎 {s.fileName}</p>
                    <p style={styles.subDate}>
                      Submitted: {new Date(s.submittedAt).toLocaleString()}
                    </p>
                    {s.status === 'GRADED' && (
                      <div style={styles.gradeBox}>
                        <div style={styles.gradeScore}>
                          🎯 Grade: <strong>{s.grade}/{s.maxMarks}</strong>
                          <span style={styles.percent}>
                            ({Math.round((s.grade / s.maxMarks) * 100)}%)
                          </span>
                        </div>
                        {s.feedback && (
                          <div style={styles.feedback}>
                            💬 <strong>Feedback:</strong> {s.feedback}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function AssignmentCard({ assignment, onSubmit, uploading }) {
  const [file, setFile] = useState(null)
  const isOverdue = new Date(assignment.deadline) < new Date()

  return (
    <div style={cardStyles.card}>
      <div style={cardStyles.top}>
        <h3 style={cardStyles.title}>{assignment.title}</h3>
        <span style={{
          ...cardStyles.badge,
          background: isOverdue ? '#fef2f2' : '#eff6ff',
          color: isOverdue ? '#dc2626' : '#2563eb',
        }}>
          {isOverdue ? '⛔ Overdue' : '✅ Active'}
        </span>
      </div>
      <p style={cardStyles.desc}>{assignment.description}</p>
      <div style={cardStyles.meta}>
        <span>📅 Due: {new Date(assignment.deadline).toLocaleDateString()}</span>
        <span>🎯 {assignment.maxMarks} marks</span>
      </div>

      {assignment.submitted ? (
        <div style={cardStyles.submitted}>✅ Already Submitted</div>
      ) : (
        <div style={cardStyles.uploadArea}>
          <input
            type="file"
            id={`file-${assignment.id}`}
            style={{ display: 'none' }}
            onChange={e => setFile(e.target.files[0])}
            accept=".pdf,.doc,.docx,.zip,.txt"
          />
          <label htmlFor={`file-${assignment.id}`} style={cardStyles.fileLabel}>
            {file ? `📎 ${file.name}` : '📁 Choose File'}
          </label>
          <button
            style={{
              ...cardStyles.submitBtn,
              opacity: (!file || uploading) ? 0.6 : 1,
            }}
            onClick={() => onSubmit(assignment.id, file)}
            disabled={!file || uploading}
          >
            {uploading ? 'Uploading...' : 'Submit'}
          </button>
        </div>
      )}
    </div>
  )
}

const cardStyles = {
  card: {
    background: '#fff',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    border: '1px solid #f0f0f0',
  },
  top: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' },
  title: { fontSize: '18px', fontWeight: '700', color: '#333', flex: 1 },
  badge: { padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap' },
  desc: { color: '#666', fontSize: '14px', marginBottom: '14px', lineHeight: '1.5' },
  meta: { display: 'flex', gap: '16px', fontSize: '13px', color: '#888', marginBottom: '16px' },
  submitted: {
    background: '#dcfce7',
    color: '#16a34a',
    padding: '10px',
    borderRadius: '8px',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: '14px',
  },
  uploadArea: { display: 'flex', gap: '8px', alignItems: 'center' },
  fileLabel: {
    flex: 1,
    padding: '9px 12px',
    border: '2px dashed #d1d5db',
    borderRadius: '8px',
    fontSize: '13px',
    color: '#555',
    cursor: 'pointer',
    textAlign: 'center',
  },
  submitBtn: {
    padding: '9px 18px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
}

const styles = {
  page: { minHeight: '100vh', background: '#f0f2f5' },
  navbar: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '0 32px',
    height: '64px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0 2px 10px rgba(0,0,0,0.15)',
  },
  brand: { color: '#fff', fontSize: '22px', fontWeight: '700' },
  navRight: { display: 'flex', alignItems: 'center', gap: '16px' },
  welcome: { color: '#fff', fontSize: '14px' },
  logoutBtn: {
    background: 'rgba(255,255,255,0.2)',
    color: '#fff',
    border: '1px solid rgba(255,255,255,0.4)',
    padding: '8px 16px',
    borderRadius: '8px',
    fontSize: '14px',
    cursor: 'pointer',
  },
  content: { maxWidth: '1200px', margin: '0 auto', padding: '32px 24px' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' },
  statCard: {
    background: '#fff',
    borderRadius: '12px',
    padding: '20px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  statNum: { fontSize: '30px', fontWeight: '700', color: '#667eea' },
  statLabel: { color: '#666', marginTop: '6px', fontSize: '13px' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '24px' },
  tab: {
    padding: '10px 24px',
    border: '2px solid #e2e8f0',
    background: '#fff',
    borderRadius: '8px',
    fontSize: '15px',
    cursor: 'pointer',
    color: '#666',
  },
  activeTab: {
    padding: '10px 24px',
    border: '2px solid #667eea',
    background: '#667eea',
    borderRadius: '8px',
    fontSize: '15px',
    cursor: 'pointer',
    color: '#fff',
    fontWeight: '600',
  },
  sectionTitle: { fontSize: '22px', fontWeight: '700', color: '#333', marginBottom: '20px' },
  loading: { textAlign: 'center', padding: '40px', color: '#666' },
  empty: {
    textAlign: 'center',
    padding: '60px',
    color: '#999',
    background: '#fff',
    borderRadius: '12px',
    fontSize: '16px',
  },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' },
  submissionList: { display: 'flex', flexDirection: 'column', gap: '16px' },
  submissionCard: {
    background: '#fff',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  subTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
  subTitle: { fontSize: '18px', fontWeight: '700', color: '#333' },
  statusBadge: { padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '600' },
  subFile: { color: '#555', fontSize: '14px', marginBottom: '6px' },
  subDate: { color: '#999', fontSize: '13px', marginBottom: '12px' },
  gradeBox: {
    background: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '8px',
    padding: '14px',
  },
  gradeScore: { fontSize: '16px', color: '#333', marginBottom: '8px' },
  percent: { color: '#16a34a', marginLeft: '8px', fontWeight: '600' },
  feedback: { fontSize: '14px', color: '#444', lineHeight: '1.5' },
}