import { useState, useEffect } from 'react'
import api from '../services/api'

export default function AssignmentForm({ editData, students = [], onClose, onSuccess }) {
  const [form, setForm] = useState({
    title: '', description: '', deadline: '',
    maxMarks: '', targetType: 'ALL', studentIds: [],
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (editData) {
      setForm({
        title: editData.title,
        description: editData.description || '',
        deadline: editData.deadline?.slice(0, 16),
        maxMarks: editData.maxMarks,
        targetType: editData.targetType || 'ALL',
        studentIds: [],
      })
    }
  }, [editData])

  const toggleStudent = (id) => {
    setForm(prev => ({
      ...prev,
      studentIds: prev.studentIds.includes(id)
        ? prev.studentIds.filter(s => s !== id)
        : [...prev.studentIds, id]
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.targetType === 'SELECTED' && form.studentIds.length === 0) {
      setError('Please select at least one student')
      return
    }
    setLoading(true)
    setError('')
    try {
      const payload = {
        ...form,
        deadline: new Date(form.deadline).toISOString().slice(0, 19),
        maxMarks: parseInt(form.maxMarks),
        studentIds: form.targetType === 'SELECTED' ? form.studentIds : [],
      }
      if (editData) {
        await api.put(`/api/assignments/${editData.id}`, payload)
      } else {
        await api.post('/api/assignments', payload)
      }
      onSuccess()
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <h2 style={styles.title}>{editData ? '✏️ Edit Assignment' : '📋 New Assignment'}</h2>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Title *</label>
            <input style={styles.input} type="text" placeholder="Assignment title"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })} required />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Description</label>
            <textarea style={{ ...styles.input, height: '90px', resize: 'vertical' }}
              placeholder="Instructions for students..."
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>

          <div style={styles.row}>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Deadline *</label>
              <input style={styles.input} type="datetime-local"
                value={form.deadline}
                onChange={e => setForm({ ...form, deadline: e.target.value })} required />
            </div>
            <div style={{ ...styles.field, width: '130px' }}>
              <label style={styles.label}>Max Marks *</label>
              <input style={styles.input} type="number" placeholder="100"
                value={form.maxMarks}
                onChange={e => setForm({ ...form, maxMarks: e.target.value })}
                required min="1" />
            </div>
          </div>

          {/* Target Type */}
          <div style={styles.field}>
            <label style={styles.label}>Assign To *</label>
            <div style={styles.targetRow}>
              <button type="button"
                style={{
                  ...styles.targetBtn,
                  background: form.targetType === 'ALL' ? '#667eea' : '#f1f5f9',
                  color: form.targetType === 'ALL' ? '#fff' : '#555',
                  border: form.targetType === 'ALL' ? '2px solid #667eea' : '2px solid #e2e8f0',
                }}
                onClick={() => setForm({ ...form, targetType: 'ALL', studentIds: [] })}>
                🌐 All Students
              </button>
              <button type="button"
                style={{
                  ...styles.targetBtn,
                  background: form.targetType === 'SELECTED' ? '#667eea' : '#f1f5f9',
                  color: form.targetType === 'SELECTED' ? '#fff' : '#555',
                  border: form.targetType === 'SELECTED' ? '2px solid #667eea' : '2px solid #e2e8f0',
                }}
                onClick={() => setForm({ ...form, targetType: 'SELECTED' })}>
                🎯 Selected Students
              </button>
            </div>
          </div>

          {/* Student Selection */}
          {form.targetType === 'SELECTED' && (
            <div style={styles.field}>
              <label style={styles.label}>
                Select Students * ({form.studentIds.length} selected)
              </label>
              {students.length === 0 ? (
                <div style={styles.noStudents}>No students registered yet.</div>
              ) : (
                <div style={styles.studentList}>
                  {students.map(s => (
                    <div key={s.id}
                      style={{
                        ...styles.studentItem,
                        background: form.studentIds.includes(s.id) ? '#eff6ff' : '#f8fafc',
                        border: form.studentIds.includes(s.id)
                          ? '2px solid #667eea' : '2px solid #e2e8f0',
                      }}
                      onClick={() => toggleStudent(s.id)}>
                      <div style={styles.studentCheck}>
                        {form.studentIds.includes(s.id) ? '✅' : '⬜'}
                      </div>
                      <div>
                        <p style={styles.studentItemName}>{s.fullName}</p>
                        <p style={styles.studentItemEmail}>{s.email}</p>
                        {s.studentId && (
                          <p style={styles.studentItemId}>ID: {s.studentId}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div style={styles.buttons}>
            <button type="button" onClick={onClose} style={styles.cancelBtn}>Cancel</button>
            <button type="submit" style={styles.submitBtn} disabled={loading}>
              {loading ? 'Saving...' : editData ? 'Update Assignment' : 'Create Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    overflowY: 'auto', padding: '20px',
  },
  modal: {
    background: '#fff', borderRadius: '16px', padding: '32px',
    width: '100%', maxWidth: '560px',
    boxShadow: '0 25px 60px rgba(0,0,0,0.2)',
    maxHeight: '90vh', overflowY: 'auto',
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  title: { fontSize: '20px', fontWeight: '700', color: '#333' },
  closeBtn: { background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#999' },
  error: {
    background: '#fee2e2', color: '#dc2626', padding: '12px',
    borderRadius: '8px', marginBottom: '16px', fontSize: '14px',
  },
  field: { marginBottom: '18px' },
  label: { display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '14px', color: '#444' },
  input: {
    width: '100%', padding: '11px 14px',
    border: '2px solid #e2e8f0', borderRadius: '8px',
    fontSize: '15px', outline: 'none',
  },
  row: { display: 'flex', gap: '16px' },
  targetRow: { display: 'flex', gap: '12px' },
  targetBtn: {
    flex: 1, padding: '12px', borderRadius: '10px',
    fontSize: '15px', fontWeight: '600', cursor: 'pointer',
  },
  studentList: {
    maxHeight: '220px', overflowY: 'auto',
    display: 'flex', flexDirection: 'column', gap: '8px',
    border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px',
  },
  studentItem: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '10px 12px', borderRadius: '8px', cursor: 'pointer',
    transition: 'all 0.15s',
  },
  studentCheck: { fontSize: '18px' },
  studentItemName: { fontSize: '14px', fontWeight: '600', color: '#333', margin: 0 },
  studentItemEmail: { fontSize: '12px', color: '#888', margin: 0 },
  studentItemId: { fontSize: '12px', color: '#667eea', margin: 0 },
  noStudents: {
    padding: '20px', textAlign: 'center', color: '#999',
    border: '1px dashed #e2e8f0', borderRadius: '10px',
  },
  buttons: { display: 'flex', gap: '12px', marginTop: '8px' },
  cancelBtn: {
    flex: 1, padding: '12px', background: '#f1f5f9',
    color: '#555', border: 'none', borderRadius: '8px',
    fontSize: '15px', cursor: 'pointer', fontWeight: '600',
  },
  submitBtn: {
    flex: 1, padding: '12px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff', border: 'none', borderRadius: '8px',
    fontSize: '15px', fontWeight: '700', cursor: 'pointer',
  },
}