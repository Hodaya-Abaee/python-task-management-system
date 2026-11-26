import { useEffect, useState } from 'react'
import { getUsers, addUser, updateUser, deleteUser } from '../api/api'

const EMPTY_FORM = { full_name: '', phone: '', email: '', city: '', password: '', permission_lvl: 1 }
const PERM_LABEL = { 1: 'צופה', 2: 'מפתח', 3: 'מנהל' }
const PERM_CLASS = { 1: 'badge-open', 2: 'badge-progress', 3: 'badge-approved' }

export default function UsersPage() {
  const [users, setUsers]     = useState([])
  const [loading, setLoading] = useState(false)
  const [modal, setModal]     = useState(null)
  const [form, setForm]       = useState(EMPTY_FORM)
  const [editId, setEditId]   = useState(null)
  const [error, setError]     = useState('')

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      const data = await getUsers()
      setUsers(Array.isArray(data) ? data : [])
    } catch (err) { console.error(err.message) }
    setLoading(false)
  }

  function openAdd() { setForm(EMPTY_FORM); setEditId(null); setError(''); setModal('form') }

  function openEdit(u) {
    setForm({ full_name: u.full_name || '', phone: u.phone || '', email: u.email || '', city: u.city || '', password: '', permission_lvl: u.permission_lvl || 1 })
    setEditId(u.id); setError(''); setModal('form')
  }

  function closeModal() { setModal(null); setError('') }

  async function handleSubmit(e) {
    e.preventDefault(); setError('')
    try {
      const body = { ...form, permission_lvl: Number(form.permission_lvl) }
      if (editId) {
        if (!body.password) delete body.password
        await updateUser(editId, body)
      } else {
        await addUser(body)
      }
      closeModal(); load()
    } catch (err) { setError(err.message) }
  }

  async function handleDelete(id) {
    if (!confirm('למחוק את המשתמש?')) return
    try { await deleteUser(id); load() }
    catch (err) { alert(err.message) }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h2>ניהול משתמשים</h2>
        <button className="btn btn-primary" onClick={openAdd}>+ הוסף משתמש</button>
      </div>

      <div className="table-wrapper">
        {loading ? (
          <div className="empty-state">טוען...</div>
        ) : users.length === 0 ? (
          <div className="empty-state">אין משתמשים להצגה</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>שם מלא</th>
                <th>אימייל</th>
                <th>טלפון</th>
                <th>עיר</th>
                <th>הרשאה</th>
                <th>פעולות</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td><strong>{u.full_name}</strong></td>
                  <td>{u.email}</td>
                  <td>{u.phone}</td>
                  <td>{u.city}</td>
                  <td>
                    <span className={`badge ${PERM_CLASS[u.permission_lvl]}`}>
                      {u.permission_lvl} — {PERM_LABEL[u.permission_lvl]}
                    </span>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn btn-warning btn-sm" onClick={() => openEdit(u)}>עריכה</button>
                      <button className="btn btn-danger btn-sm"  onClick={() => handleDelete(u.id)}>מחיקה</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>{editId ? 'עריכת משתמש' : 'הוספת משתמש חדש'}</h3>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>שם מלא</label>
                <input required value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>אימייל</label>
                <input type="email" required value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>{editId ? 'סיסמה חדשה (השאר ריק לאי שינוי)' : 'סיסמה'}</label>
                <input type="password" required={!editId} value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                <div className="form-group">
                  <label>טלפון</label>
                  <input required value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>עיר</label>
                  <input required value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label>רמת הרשאה</label>
                <select value={form.permission_lvl} onChange={e => setForm(p => ({ ...p, permission_lvl: e.target.value }))}>
                  <option value={1}>1 — צופה</option>
                  <option value={2}>2 — מפתח</option>
                  <option value={3}>3 — מנהל</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-danger" onClick={closeModal}>ביטול</button>
                <button type="submit" className="btn btn-primary">{editId ? 'שמור שינויים' : 'הוסף משתמש'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
