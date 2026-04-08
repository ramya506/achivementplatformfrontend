import { useState, useEffect } from 'react'
import api from '../services/api'

export default function SubmissionList({ assignmentId, assignmentTitle, onBack }) {
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [grading, setGrading] = useState(null)
  const [gradeForm, setGradeForm] = useState({ grade: '', feedback: '' })

  useEffect(() => {
    fetchSubmissions()
  }, [assignmentId])

  const fetchSubmissions = async () => {
    try {
      const url = assignmentId
        ? `/api/submissions/assignment/${assignmentId}`
        : '/api/submissions/all'
      const res = await api.get(url)
      setSubmissions(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // ✅ FIXED — uses api instead of fetch
  const handleViewFile = async (fileName) => {
    try {
      const response = await api.get(`/uploads/${fileName}`, {
        responseType: 'blob',
      })
      const blob = new Blob([response.data], {
        type: response.headers['content-type'] || 'application/pdf'
      })
      const url = window.URL.createObjectURL(blob)
      window.open(url, '_blank')
    } catch (err) {
      alert('Failed to load file')
      console.error(err)
    }
  }

  // ✅ FIXED — uses api instead of fetch
  const handleDownloadFile = async (fileName, originalName) => {
    try {
      const response = await api.get(`/uploads/${fileName}`, {
        responseType: 'blob',
      })
      const blob = new Blob([response.data], {
        type: response.headers['content-type'] || 'application/octet-stream'
      })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = originalName || fileName
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      alert('Failed to download file')
      console.error(err)
    }
  }

  const handleGrade = async (submissionId, maxMarks) => {
    if (!gradeForm.grade) {
      alert('Please enter a grade')
      return
    }
    if (parseInt(gradeForm.grade) > maxMarks) {
      alert(`Grade cannot exceed max marks (${maxMarks})`)
      return
    }
    try {
      await api.patch(`/api/submissions/grade/${submissionId}`, {
        grade: parseInt(gradeForm.grade),
        feedback: gradeForm.feedback,
      })
      setGrading(null)
      setGradeForm({ grade: '', feedback: '' })
      fetchSubmissions()
    } catch (err) {
      alert('Failed to grade submission')
    }
  }

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>
            {assignmentTitle ? `Submissions: ${assignmentTitle}` : 'All Submissions'}
          </h2>
          <p style={styles.count}>{submissions.length} submission(s)</p>
        </div>
        {assignmentTitle && (
          <button onClick={onBack} style={styles.backBtn}>← Back</button>
        )}
      </div>

      {loading ? (
        <div style={styles.loading}>Loading submissions...</div>
      ) : submissions.length === 0 ? (
        <div style={styles.empty}>No submissions yet.</div>
      ) : (
        <div style={styles.list}>
          {submissions.map(s => (
            <div key={s.id} style={styles.card}>

              {/* Card Header */}
              <div style={styles.cardHeader}>
                <div>
                  <h3 style={styles.studentName}>👤 {s.studentName}</h3>
                  <p style={styles.studentEmail}>{s.studentEmail}</p>
                  {!assignmentTitle && (
                    <p style={styles.assignTitle}>📋 {s.assignmentTitle}</p>
                  )}
                </div>
                <span style={{
                  ...styles.badge,
                  background: s.status === 'GRADED' ? '#dcfce7' : '#fef9c3',
                  color: s.status === 'GRADED' ? '#16a34a' : '#a16207',
                  border: s.status === 'GRADED'
                    ? '1px solid #86efac'
                    : '1px solid #fde68a',
                }}>
                  {s.status === 'GRADED' ? '✅ GRADED' : '⏳ SUBMITTED'}
                </span>
              </div>

              {/* File Section */}
              <div style={styles.fileSection}>
                <div style={styles.fileIcon}>📄</div>
                <div style={styles.fileInfo}>
                  <span style={styles.fileName}>{s.fileName}</span>
                  <span style={styles.fileDate}>
                    Submitted: {new Date(s.submittedAt).toLocaleString()}
                  </span>
                </div>
                <div style={styles.fileButtons}>
                  <button
                    style={styles.viewBtn}
                    onClick={() => handleViewFile(s.filePath)}
                    title="Open in new tab"
                  >
                    👁️ View
                  </button>
                  <button
                    style={styles.downloadBtn}
                    onClick={() => handleDownloadFile(s.filePath, s.fileName)}
                    title="Download file"
                  >
                    ⬇️ Download
                  </button>
                </div>
              </div>

              {/* Grade Info if already graded */}
              {s.status === 'GRADED' && (
                <div style={styles.gradeInfo}>
                  <div style={styles.gradeScore}>
                    🎯 Grade:{' '}
                    <strong style={{ color: '#16a34a', fontSize: '18px' }}>
                      {s.grade}/{s.maxMarks}
                    </strong>
                    <span style={styles.percent}>
                      ({Math.round((s.grade / s.maxMarks) * 100)}%)
                    </span>
                    {s.gradedAt && (
                      <span style={styles.gradedDate}>
                        Graded on: {new Date(s.gradedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  {s.feedback && (
                    <div style={styles.feedbackDisplay}>
                      💬 <strong>Feedback:</strong> {s.feedback}
                    </div>
                  )}
                </div>
              )}

              {/* Grade Form */}
              {grading === s.id ? (
                <div style={styles.gradeForm}>
                  <p style={styles.gradeFormTitle}>
                    📝 Grade this submission (Max: {s.maxMarks} marks)
                  </p>
                  <div style={styles.gradeRow}>
                    <input
                      style={styles.gradeInput}
                      type="number"
                      placeholder={`Enter marks (0 - ${s.maxMarks})`}
                      value={gradeForm.grade}
                      onChange={e =>
                        setGradeForm({ ...gradeForm, grade: e.target.value })
                      }
                      min="0"
                      max={s.maxMarks}
                    />
                  </div>
                  <textarea
                    style={styles.feedbackInput}
                    placeholder="Write feedback for the student (optional)..."
                    value={gradeForm.feedback}
                    onChange={e =>
                      setGradeForm({ ...gradeForm, feedback: e.target.value })
                    }
                  />
                  <div style={styles.gradeActions}>
                    <button
                      style={styles.cancelBtn}
                      onClick={() => {
                        setGrading(null)
                        setGradeForm({ grade: '', feedback: '' })
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      style={{
                        ...styles.saveBtn,
                        opacity: !gradeForm.grade ? 0.6 : 1,
                      }}
                      onClick={() => handleGrade(s.id, s.maxMarks)}
                      disabled={!gradeForm.grade}
                    >
                      💾 Save Grade
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  style={
                    s.status === 'GRADED'
                      ? styles.editGradeBtn
                      : styles.gradeBtn
                  }
                  onClick={() => {
                    setGrading(s.id)
                    setGradeForm({
                      grade: s.grade || '',
                      feedback: s.feedback || '',
                    })
                  }}
                >
                  {s.status === 'GRADED'
                    ? '✏️ Edit Grade'
                    : '🎯 Grade This Submission'}
                </button>
              )}

            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '24px',
  },
  title: { fontSize: '22px', fontWeight: '700', color: '#333' },
  count: { color: '#888', fontSize: '14px', marginTop: '4px' },
  backBtn: {
    background: '#fff',
    border: '2px solid #e2e8f0',
    padding: '8px 16px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    color: '#555',
    fontWeight: '600',
  },
  loading: { textAlign: 'center', padding: '40px', color: '#666' },
  empty: {
    textAlign: 'center',
    padding: '60px',
    color: '#999',
    background: '#fff',
    borderRadius: '12px',
    fontSize: '16px',
  },
  list: { display: 'flex', flexDirection: 'column', gap: '20px' },
  card: {
    background: '#fff',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.07)',
    border: '1px solid #f0f0f0',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '16px',
  },
  studentName: { fontSize: '17px', fontWeight: '700', color: '#333' },
  studentEmail: { color: '#888', fontSize: '13px', marginTop: '2px' },
  assignTitle: {
    color: '#667eea',
    fontSize: '13px',
    marginTop: '4px',
    fontWeight: '600',
  },
  badge: {
    padding: '6px 14px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '700',
  },
  fileSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    padding: '14px 16px',
    marginBottom: '16px',
  },
  fileIcon: { fontSize: '28px' },
  fileInfo: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    gap: '3px',
  },
  fileName: { fontSize: '15px', fontWeight: '600', color: '#333' },
  fileDate: { fontSize: '12px', color: '#999' },
  fileButtons: { display: 'flex', gap: '8px' },
  viewBtn: {
    padding: '8px 16px',
    background: '#eff6ff',
    color: '#2563eb',
    border: '1px solid #bfdbfe',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  downloadBtn: {
    padding: '8px 16px',
    background: '#f0fdf4',
    color: '#16a34a',
    border: '1px solid #bbf7d0',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  gradeInfo: {
    background: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '10px',
    padding: '14px 16px',
    marginBottom: '16px',
  },
  gradeScore: {
    fontSize: '15px',
    color: '#333',
    marginBottom: '8px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',
  },
  percent: {
    color: '#16a34a',
    fontWeight: '700',
    fontSize: '15px',
  },
  gradedDate: {
    color: '#888',
    fontSize: '12px',
    marginLeft: 'auto',
  },
  feedbackDisplay: {
    fontSize: '14px',
    color: '#444',
    lineHeight: '1.6',
    background: '#fff',
    borderRadius: '8px',
    padding: '10px',
    border: '1px solid #d1fae5',
  },
  gradeForm: {
    background: '#f8fafc',
    borderRadius: '10px',
    padding: '18px',
    border: '1px solid #e2e8f0',
  },
  gradeFormTitle: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#444',
    marginBottom: '12px',
  },
  gradeRow: { marginBottom: '12px' },
  gradeInput: {
    width: '100%',
    padding: '11px 14px',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '15px',
    outline: 'none',
  },
  feedbackInput: {
    width: '100%',
    padding: '11px 14px',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    height: '90px',
    resize: 'vertical',
    marginBottom: '14px',
  },
  gradeActions: { display: 'flex', gap: '10px' },
  cancelBtn: {
    flex: 1,
    padding: '11px',
    background: '#f1f5f9',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    color: '#555',
    fontWeight: '600',
  },
  saveBtn: {
    flex: 1,
    padding: '11px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '700',
  },
  gradeBtn: {
    width: '100%',
    padding: '11px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '15px',
    fontWeight: '600',
  },
  editGradeBtn: {
    width: '100%',
    padding: '11px',
    background: '#eff6ff',
    color: '#2563eb',
    border: '1px solid #bfdbfe',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '15px',
    fontWeight: '600',
  },
}