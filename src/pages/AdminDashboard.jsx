import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import AssignmentForm from '../components/AssignmentForm'
import SubmissionList from '../components/SubmissionList'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user'))
  const [tab, setTab] = useState('assignments')
  const [assignments, setAssignments] = useState([])
  const [students, setStudents] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editData, setEditData] = useState(null)
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAssignments()
    fetchStudents()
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

  const fetchStudents = async () => {
    try {
      const res = await api.get('/api/admin/students')
      setStudents(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this assignment?')) return
    try {
      await api.delete(`/api/assignments/${id}`)
      fetchAssignments()
    } catch (err) {
      alert('Failed to delete')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <div style={styles.page}>
      {/* Navbar */}
      <div style={styles.navbar}>
        <span style={styles.brand}>📚 AssignmentHub</span>
        <div style={styles.navRight}>
          <span style={styles.welcome}>👋 {user?.fullName}</span>
          <span style={styles.roleBadge}>ADMIN</span>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </div>

      <div style={styles.content}>
        {/* Stats */}
        <div style={styles.statsRow}>
          <div style={styles.statCard}>
            <div style={styles.statNum}>{assignments.length}</div>
            <div style={styles.statLabel}>Assignments</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statNum}>{students.length}</div>
            <div style={styles.statLabel}>Students</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statNum}>
              {assignments.reduce((a, b) => a + (b.submissionCount || 0), 0)}
            </div>
            <div style={styles.statLabel}>Total Submissions</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statNum, color: '#16a34a' }}>
              {students.reduce((a, b) => a + (b.gradedSubmissions || 0), 0)}
            </div>
            <div style={styles.statLabel}>Graded</div>
          </div>
        </div>

        {/* Tabs */}
        <div style={styles.tabs}>
          {['assignments', 'submissions', 'students'].map(t => (
            <button key={t}
              style={tab === t ? styles.activeTab : styles.tab}
              onClick={() => setTab(t)}>
              {t === 'assignments' ? '📋 Assignments'
                : t === 'submissions' ? '📝 Submissions'
                : '👥 Students'}
            </button>
          ))}
        </div>

        {/* ASSIGNMENTS TAB */}
        {tab === 'assignments' && (
          <div>
            <div style={styles.rowBetween}>
              <h2 style={styles.sectionTitle}>Manage Assignments</h2>
              <button style={styles.addBtn}
                onClick={() => { setEditData(null); setShowForm(true) }}>
                + New Assignment
              </button>
            </div>

            {showForm && (
              <AssignmentForm
                editData={editData}
                students={students}
                onClose={() => setShowForm(false)}
                onSuccess={() => { setShowForm(false); fetchAssignments() }}
              />
            )}

            {loading ? <div style={styles.loading}>Loading...</div>
              : assignments.length === 0
              ? <div style={styles.empty}>No assignments yet. Create one!</div>
              : (
                <div style={styles.grid}>
                  {assignments.map(a => (
                    <div key={a.id} style={styles.assignmentCard}>
                      <div style={styles.cardTop}>
                        <h3 style={styles.cardTitle}>{a.title}</h3>
                        <div style={{ display: 'flex', gap: '6px', flexDirection: 'column', alignItems: 'flex-end' }}>
                          <span style={styles.marksBadge}>{a.maxMarks} marks</span>
                          <span style={{
                            ...styles.targetBadge,
                            background: a.targetType === 'ALL' ? '#eff6ff' : '#fdf4ff',
                            color: a.targetType === 'ALL' ? '#2563eb' : '#7c3aed',
                          }}>
                            {a.targetType === 'ALL' ? '🌐 All Students' : '🎯 Selected'}
                          </span>
                        </div>
                      </div>
                      <p style={styles.cardDesc}>{a.description}</p>
                      <div style={styles.cardMeta}>
                        <span>📅 {new Date(a.deadline).toLocaleDateString()}</span>
                        <span>👥 {a.submissionCount} submissions</span>
                      </div>
                      <div style={styles.cardActions}>
                        <button style={styles.viewBtn}
                          onClick={() => {
                            setSelectedAssignment(a)
                            setTab('submissions')
                          }}>
                          View Submissions
                        </button>
                        <button style={styles.editBtn}
                          onClick={() => { setEditData(a); setShowForm(true) }}>
                          Edit
                        </button>
                        <button style={styles.deleteBtn}
                          onClick={() => handleDelete(a.id)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
          </div>
        )}

        {/* SUBMISSIONS TAB */}
        {tab === 'submissions' && (
          <SubmissionList
            assignmentId={selectedAssignment?.id}
            assignmentTitle={selectedAssignment?.title}
            onBack={() => setSelectedAssignment(null)}
          />
        )}

        {/* STUDENTS TAB */}
        {tab === 'students' && (
          <div>
            <h2 style={styles.sectionTitle}>All Students ({students.length})</h2>
            {selectedStudent ? (
              <StudentDetail
                student={selectedStudent}
                onBack={() => setSelectedStudent(null)}
              />
            ) : (
              <div style={styles.studentGrid}>
                {students.length === 0
                  ? <div style={styles.empty}>No students registered yet.</div>
                  : students.map(s => (
                    <div key={s.id} style={styles.studentCard}>
                      <div style={styles.studentAvatar}>
                        {s.fullName?.charAt(0).toUpperCase()}
                      </div>
                      <div style={styles.studentInfo}>
                        <h3 style={styles.studentName}>{s.fullName}</h3>
                        <p style={styles.studentEmail}>{s.email}</p>
                        {s.studentId && (
                          <p style={styles.studentMeta}>🪪 ID: {s.studentId}</p>
                        )}
                        {s.phone && (
                          <p style={styles.studentMeta}>📞 {s.phone}</p>
                        )}
                      </div>
                      <div style={styles.studentStats}>
                        <div style={styles.miniStat}>
                          <span style={styles.miniNum}>{s.totalSubmissions}</span>
                          <span style={styles.miniLabel}>Submitted</span>
                        </div>
                        <div style={styles.miniStat}>
                          <span style={{ ...styles.miniNum, color: '#16a34a' }}>
                            {s.gradedSubmissions}
                          </span>
                          <span style={styles.miniLabel}>Graded</span>
                        </div>
                      </div>
                      <button style={styles.detailBtn}
                        onClick={() => setSelectedStudent(s)}>
                        View Details →
                      </button>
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

function StudentDetail({ student, onBack }) {
  return (
    <div style={detailStyles.card}>
      <button onClick={onBack} style={detailStyles.backBtn}>← Back to Students</button>
      <div style={detailStyles.header}>
        <div style={detailStyles.avatar}>
          {student.fullName?.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 style={detailStyles.name}>{student.fullName}</h2>
          <p style={detailStyles.email}>{student.email}</p>
        </div>
      </div>
      <div style={detailStyles.infoGrid}>
        <div style={detailStyles.infoItem}>
          <span style={detailStyles.infoLabel}>Student ID</span>
          <span style={detailStyles.infoValue}>{student.studentId || 'N/A'}</span>
        </div>
        <div style={detailStyles.infoItem}>
          <span style={detailStyles.infoLabel}>Phone</span>
          <span style={detailStyles.infoValue}>{student.phone || 'N/A'}</span>
        </div>
        <div style={detailStyles.infoItem}>
          <span style={detailStyles.infoLabel}>Total Submissions</span>
          <span style={detailStyles.infoValue}>{student.totalSubmissions}</span>
        </div>
        <div style={detailStyles.infoItem}>
          <span style={detailStyles.infoLabel}>Graded</span>
          <span style={{ ...detailStyles.infoValue, color: '#16a34a', fontWeight: '700' }}>
            {student.gradedSubmissions}
          </span>
        </div>
        <div style={detailStyles.infoItem}>
          <span style={detailStyles.infoLabel}>Pending Review</span>
          <span style={{ ...detailStyles.infoValue, color: '#d97706', fontWeight: '700' }}>
            {student.totalSubmissions - student.gradedSubmissions}
          </span>
        </div>
      </div>
    </div>
  )
}

const detailStyles = {
  card: {
    background: '#fff', borderRadius: '16px', padding: '32px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.07)',
  },
  backBtn: {
    background: 'none', border: 'none', color: '#667eea',
    fontSize: '15px', fontWeight: '600', cursor: 'pointer',
    marginBottom: '24px', padding: 0,
  },
  header: { display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '28px' },
  avatar: {
    width: '72px', height: '72px', borderRadius: '50%',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '28px', fontWeight: '700', color: '#fff',
  },
  name: { fontSize: '24px', fontWeight: '700', color: '#333' },
  email: { color: '#888', fontSize: '15px' },
  infoGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' },
  infoItem: {
    background: '#f8fafc', borderRadius: '10px', padding: '16px',
    border: '1px solid #e2e8f0',
  },
  infoLabel: { display: 'block', fontSize: '12px', color: '#888', marginBottom: '6px', fontWeight: '600' },
  infoValue: { display: 'block', fontSize: '18px', color: '#333', fontWeight: '600' },
}

const styles = {
  page: { minHeight: '100vh', background: '#f0f2f5' },
  navbar: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '0 32px', height: '64px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    boxShadow: '0 2px 10px rgba(0,0,0,0.15)',
  },
  brand: { color: '#fff', fontSize: '22px', fontWeight: '700' },
  navRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  welcome: { color: '#fff', fontSize: '14px' },
  roleBadge: {
    background: 'rgba(255,255,255,0.25)', color: '#fff',
    padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '700',
  },
  logoutBtn: {
    background: 'rgba(255,255,255,0.2)', color: '#fff',
    border: '1px solid rgba(255,255,255,0.4)',
    padding: '8px 16px', borderRadius: '8px', fontSize: '14px', cursor: 'pointer',
  },
  content: { maxWidth: '1200px', margin: '0 auto', padding: '32px 24px' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '16px', marginBottom: '28px' },
  statCard: {
    background: '#fff', borderRadius: '12px', padding: '20px',
    textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  statNum: { fontSize: '30px', fontWeight: '700', color: '#667eea' },
  statLabel: { color: '#666', marginTop: '6px', fontSize: '13px' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '24px' },
  tab: {
    padding: '10px 24px', border: '2px solid #e2e8f0', background: '#fff',
    borderRadius: '8px', fontSize: '15px', cursor: 'pointer', color: '#666',
  },
  activeTab: {
    padding: '10px 24px', border: '2px solid #667eea', background: '#667eea',
    borderRadius: '8px', fontSize: '15px', cursor: 'pointer',
    color: '#fff', fontWeight: '600',
  },
  rowBetween: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  sectionTitle: { fontSize: '22px', fontWeight: '700', color: '#333', marginBottom: '20px' },
  addBtn: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff', border: 'none', padding: '10px 20px',
    borderRadius: '8px', fontSize: '15px', fontWeight: '600', cursor: 'pointer',
  },
  loading: { textAlign: 'center', padding: '40px', color: '#666' },
  empty: {
    textAlign: 'center', padding: '60px', color: '#999',
    background: '#fff', borderRadius: '12px', fontSize: '16px',
  },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' },
  assignmentCard: {
    background: '#fff', borderRadius: '12px', padding: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0',
  },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' },
  cardTitle: { fontSize: '17px', fontWeight: '700', color: '#333', flex: 1, marginRight: '10px' },
  marksBadge: {
    background: '#ede9fe', color: '#7c3aed',
    padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
  },
  targetBadge: {
    padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
  },
  cardDesc: { color: '#666', fontSize: '14px', marginBottom: '14px', lineHeight: '1.5' },
  cardMeta: { display: 'flex', gap: '16px', fontSize: '13px', color: '#888', marginBottom: '16px' },
  cardActions: { display: 'flex', gap: '8px' },
  viewBtn: {
    flex: 1, padding: '8px', background: '#eff6ff', color: '#2563eb',
    border: '1px solid #bfdbfe', borderRadius: '6px', fontSize: '13px',
    cursor: 'pointer', fontWeight: '600',
  },
  editBtn: {
    padding: '8px 14px', background: '#f0fdf4', color: '#16a34a',
    border: '1px solid #bbf7d0', borderRadius: '6px', fontSize: '13px',
    cursor: 'pointer', fontWeight: '600',
  },
  deleteBtn: {
    padding: '8px 14px', background: '#fef2f2', color: '#dc2626',
    border: '1px solid #fecaca', borderRadius: '6px', fontSize: '13px',
    cursor: 'pointer', fontWeight: '600',
  },
  studentGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' },
  studentCard: {
    background: '#fff', borderRadius: '12px', padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0',
    display: 'flex', flexDirection: 'column', gap: '12px',
  },
  studentAvatar: {
    width: '48px', height: '48px', borderRadius: '50%',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '20px', fontWeight: '700', color: '#fff',
  },
  studentInfo: { flex: 1 },
  studentName: { fontSize: '16px', fontWeight: '700', color: '#333' },
  studentEmail: { color: '#888', fontSize: '13px', marginTop: '2px' },
  studentMeta: { color: '#666', fontSize: '13px', marginTop: '4px' },
  studentStats: { display: 'flex', gap: '16px' },
  miniStat: { textAlign: 'center' },
  miniNum: { display: 'block', fontSize: '22px', fontWeight: '700', color: '#667eea' },
  miniLabel: { display: 'block', fontSize: '11px', color: '#888', marginTop: '2px' },
  detailBtn: {
    padding: '9px', background: '#f8fafc', color: '#667eea',
    border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px',
    fontWeight: '600', cursor: 'pointer',
  },
}