import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../services/api'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    fullName: '', email: '', password: '',
    role: 'STUDENT', studentId: '', phone: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/api/auth/register', form)
      localStorage.setItem('user', JSON.stringify(res.data))
      if (res.data.role === 'ADMIN') navigate('/admin')
      else navigate('/student')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>📚 AssignmentHub</h1>
          <p style={styles.subtitle}>Create your account</p>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Full Name *</label>
            <input style={styles.input} type="text" placeholder="Enter your full name"
              value={form.fullName}
              onChange={e => setForm({ ...form, fullName: e.target.value })} required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Email *</label>
            <input style={styles.input} type="email" placeholder="Enter your email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password *</label>
            <input style={styles.input} type="password" placeholder="Min 6 characters"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Register As *</label>
            <select style={styles.input} value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value })}>
              <option value="STUDENT">Student</option>
              <option value="ADMIN">Teacher / Admin</option>
            </select>
          </div>
          {form.role === 'STUDENT' && (
            <>
              <div style={styles.field}>
                <label style={styles.label}>Student ID</label>
                <input style={styles.input} type="text" placeholder="e.g. 2400032283"
                  value={form.studentId}
                  onChange={e => setForm({ ...form, studentId: e.target.value })} />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Phone Number</label>
                <input style={styles.input} type="text" placeholder="e.g. 9876543210"
                  value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
            </>
          )}
          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={styles.link}>
          Already have an account?{' '}
          <Link to="/login" style={styles.linkText}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh', display: 'flex', alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  },
  card: {
    background: '#fff', borderRadius: '16px', padding: '40px',
    width: '100%', maxWidth: '440px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
  },
  header: { textAlign: 'center', marginBottom: '28px' },
  title: { fontSize: '28px', color: '#333', marginBottom: '8px' },
  subtitle: { color: '#666', fontSize: '15px' },
  error: {
    background: '#fee2e2', color: '#dc2626', padding: '12px',
    borderRadius: '8px', marginBottom: '16px', fontSize: '14px',
  },
  field: { marginBottom: '16px' },
  label: { display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '14px', color: '#444' },
  input: {
    width: '100%', padding: '11px 14px',
    border: '2px solid #e2e8f0', borderRadius: '8px',
    fontSize: '15px', outline: 'none',
  },
  btn: {
    width: '100%', padding: '13px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff', border: 'none', borderRadius: '8px',
    fontSize: '16px', fontWeight: '600', marginTop: '8px', cursor: 'pointer',
  },
  link: { textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#666' },
  linkText: { color: '#667eea', fontWeight: '600', textDecoration: 'none' },
}