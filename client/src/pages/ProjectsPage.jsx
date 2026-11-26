import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getProjects, addProject, updateProject, deleteProject } from '../api/api'

const EMPTY_FORM = { name: '', manager_name: '', due_date: '', description: '' }

export default function ProjectsPage() {
  const { user } = useAuth()
  const lvl = user?.permission_lvl

  const [projects, setProjects] = useState([])
  const [loading, setLoading]   = useState(false)
  const [modal, setModal]       = useState(null)
  const [form, setForm]         = useState(EMPTY_FORM)
  const [editId, setEditId]     = useState(null)
  const [error, setError]       = useState('')

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      const data = await getProjects()
      setProjects(Array.isArray(data) ? data : [])
    } catch (err) { console.error(err.message) }
    setLoading(false)
  }

  function openAdd() { setForm(EMPTY_FORM); setEditId(null); setError(''); setModal('form') }

  function openEdit(p) {
    setForm({ name: p.name || '', manager_name: p.manager_name || '', due_date: p.due_date || '', description: p.description || '' })
    setEditId(p.id); setError(''); setModal('form')
  }

  function closeModal() { setModal(null); setError('') }

  async function handleSubmit(e) {
    e.preventDefault(); setError('')
    try {
      if (editId) await updateProject(editId, form)
      else         await addProject(form)
      closeModal(); load()
    } catch (err) { setError(err.message) }
  }

  async function handleDelete(id) {
    if (!confirm('למחוק את הפרויקט?')) return
    try { await deleteProject(id); load() }
    catch (err) { alert(err.message) }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h2>פרויקטים</h2>
        {lvl >= 3 && <button className="btn btn-primary" onClick={openAdd}>+ הוסף פרויקט</button>}
      </div>

      <div className="table-wrapper">
        {loading ? (
          <div className="empty-state">טוען...</div>
        ) : projects.length === 0 ? (
          <div className="empty-state">אין פרויקטים להצגה</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>שם פרויקט</th>
                <th>מנהל</th>
                <th>תאריך יעד</th>
                <th>תיאור</th>
                {lvl >= 3 && <th>פעולות</th>}
              </tr>
            </thead>
            <tbody>
              {projects.map(p => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td><strong>{p.name}</strong></td>
                  <td>{p.manager_name}</td>
                  <td>{p.due_date}</td>
                  <td>{p.description || <span style={{color:'#aaa'}}>—</span>}</td>
                  {lvl >= 3 && (
                    <td>
                      <div className="actions-cell">
                        <button className="btn btn-warning btn-sm" onClick={() => openEdit(p)}>עריכה</button>
                        <button className="btn btn-danger btn-sm"  onClick={() => handleDelete(p.id)}>מחיקה</button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>{editId ? 'עריכת פרויקט' : 'הוספת פרויקט חדש'}</h3>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>שם פרויקט</label>
                <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>שם מנהל</label>
                <input required value={form.manager_name} onChange={e => setForm(p => ({ ...p, manager_name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>תאריך יעד</label>
                <input type="date" required value={form.due_date} onChange={e => setForm(p => ({ ...p, due_date: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>תיאור (אופציונלי)</label>
                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-danger" onClick={closeModal}>ביטול</button>
                <button type="submit" className="btn btn-primary">{editId ? 'שמור שינויים' : 'הוסף פרויקט'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
