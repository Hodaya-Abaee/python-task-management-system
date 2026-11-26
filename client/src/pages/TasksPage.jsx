import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { searchTasks, getAllTasks, getTasksByUser, addTask, updateTask, deleteTask, getProjects } from '../api/api'

const STATUSES       = ['Available', 'In Progress', 'Completed', 'Approved']
const STATUSES_ADMIN = ['Available', 'In Progress', 'Completed', 'Approved']
const EMPTY_FORM     = { title: '', description: '', priority: 1, due_date: '', status: 'Available', user_id: '', project_id: '' }
const EMPTY_FILTER   = { status: '', priority: '', title: '' }

function StatusBadge({ status }) {
  const map = { 'Available': 'badge-open', 'In Progress': 'badge-progress', 'Completed': 'badge-done', 'Approved': 'badge-approved' }
  return <span className={`badge ${map[status] || 'badge-open'}`}>{status}</span>
}

export default function TasksPage() {
  const { user } = useAuth()
  const lvl = user?.permission_lvl

  const [tasks, setTasks]         = useState([])
  const [projects, setProjects]   = useState([])
  const [loading, setLoading]     = useState(false)
  const [viewMode, setViewMode]   = useState(lvl === 2 ? 'my' : 'search') // lvl1=search, lvl2=my|all|search, lvl3=all
  const [filters, setFilters]     = useState(EMPTY_FILTER)
  const [modal, setModal]         = useState(null)
  const [form, setForm]           = useState(EMPTY_FORM)
  const [editId, setEditId]       = useState(null)
  const [formError, setFormError] = useState('')

  useEffect(() => { loadTasks() }, [viewMode])
  useEffect(() => { if (lvl >= 2) loadProjects() }, [])

  async function loadTasks() {
    setLoading(true)
    try {
      let data
      if (viewMode === 'my' && lvl >= 2) {
        data = await getTasksByUser(user.id)
      } else if (viewMode === 'all' && lvl >= 2) {
        data = await getAllTasks()
      } else {
        // search — כולם
        const params = {}
        if (filters.status)   params.status   = filters.status
        if (filters.priority) params.priority = filters.priority
        if (filters.title)    params.title    = filters.title
        data = await searchTasks(params)
      }
      setTasks(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error(err.message)
      setTasks([])
    }
    setLoading(false)
  }

  async function loadProjects() {
    try {
      const data = await getProjects()
      setProjects(Array.isArray(data) ? data : [])
    } catch (_) {}
  }

  async function applyFilters(e) {
    e.preventDefault()
    await loadTasks()
  }

  function resetFilters() {
    setFilters(EMPTY_FILTER)
    setTimeout(loadTasks, 0)
  }

  function getProjectName(id) {
    const p = projects.find(pr => pr.id === id)
    return p ? p.name : id ?? '—'
  }

  // ── מפתח: קח לעבודה ──
  async function handleAssign(task) {
    try {
      await updateTask(task.id, { user_id: user.id })
      loadTasks()
    } catch (err) { alert(err.message) }
  }

  // ── מפתח: עדכון סטטוס ──
  async function handleStatusUpdate(task, newStatus) {
    try {
      await updateTask(task.id, { status: newStatus })
      loadTasks()
    } catch (err) { alert(err.message) }
  }

  // ── מנהל: אישור סופי ──
  async function handleApprove(task) {
    try {
      await updateTask(task.id, { status: 'Approved' })
      loadTasks()
    } catch (err) { alert(err.message) }
  }

  async function handleDelete(id) {
    if (!confirm('למחוק את המשימה?')) return
    try { await deleteTask(id); loadTasks() }
    catch (err) { alert(err.message) }
  }

  function openAdd() {
    setForm(EMPTY_FORM); setEditId(null); setFormError(''); setModal('form')
  }

  function openEdit(task) {
    setForm({
      title: task.title || '', description: task.description || '',
      priority: task.priority || 1, due_date: task.due_date || '',
      status: task.status || 'Available',
      user_id: task.user_id ?? '', project_id: task.project_id || '',
    })
    setEditId(task.id); setFormError(''); setModal('form')
  }

  function closeModal() { setModal(null); setFormError('') }

  async function handleSubmit(e) {
    e.preventDefault(); setFormError('')
    try {
      const body = {
        ...form,
        priority:   Number(form.priority),
        user_id:    form.user_id === '' ? null : Number(form.user_id),
        project_id: Number(form.project_id),
      }
      if (editId) await updateTask(editId, body)
      else         await addTask(body)
      closeModal(); loadTasks()
    } catch (err) { setFormError(err.message) }
  }

  const isAssignedToMe = (task) => task.user_id === user.id

  return (
    <div className="page">
      <div className="page-header">
        <h2>משימות</h2>
        {lvl >= 3 && (
          <button className="btn btn-primary" onClick={openAdd}>+ הוסף משימה</button>
        )}
      </div>

      {/* ── בחירת תצוגה ── */}
      <div className="view-tabs">
        {lvl >= 1 && (
          <button className={`view-tab ${viewMode === 'search' ? 'active' : ''}`} onClick={() => setViewMode('search')}>
            🔍 חיפוש וסינון
          </button>
        )}
        {lvl >= 2 && (
          <button className={`view-tab ${viewMode === 'my' ? 'active' : ''}`} onClick={() => setViewMode('my')}>
            👤 המשימות שלי
          </button>
        )}
        {lvl >= 2 && (
          <button className={`view-tab ${viewMode === 'all' ? 'active' : ''}`} onClick={() => setViewMode('all')}>
            📋 כל המשימות
          </button>
        )}
      </div>

      {/* ── פאנל סינון (search mode) ── */}
      {viewMode === 'search' && (
        <form className="filter-bar" onSubmit={applyFilters}>
          <div className="form-group" style={{ flex: 2 }}>
            <label>כותרת</label>
            <input placeholder="חפש לפי כותרת..." value={filters.title}
              onChange={e => setFilters(p => ({ ...p, title: e.target.value }))} />
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label>סטטוס</label>
            <select value={filters.status} onChange={e => setFilters(p => ({ ...p, status: e.target.value }))}>
              <option value="">הכל</option>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label>עדיפות</label>
            <select value={filters.priority} onChange={e => setFilters(p => ({ ...p, priority: e.target.value }))}>
              <option value="">הכל</option>
              {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="filter-actions">
            <button type="submit" className="btn btn-primary">חפש</button>
            <button type="button" className="btn btn-warning" onClick={resetFilters}>נקה</button>
          </div>
        </form>
      )}

      {/* ── טבלה ── */}
      <div className="table-wrapper">
        {loading ? (
          <div className="empty-state">טוען...</div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">אין משימות להצגה</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>כותרת</th>
                {lvl >= 2 && <th>פרויקט</th>}
                <th>עדיפות</th>
                <th>תאריך יעד</th>
                <th>סטטוס</th>
                <th>משתמש משובץ</th>
                {lvl >= 2 && <th>פעולות</th>}
              </tr>
            </thead>
            <tbody>
              {tasks.map(task => (
                <tr key={task.id}>
                  <td>{task.id}</td>
                  <td><strong>{task.title}</strong>{task.description && <div className="task-desc">{task.description}</div>}</td>
                  {lvl >= 2 && <td>{getProjectName(task.project_id)}</td>}
                  <td><span className={`priority-badge p${task.priority}`}>{task.priority}</span></td>
                  <td>{task.due_date}</td>
                  <td><StatusBadge status={task.status} /></td>
                  <td>{task.user_id ?? <span style={{color:'#aaa'}}>לא שובץ</span>}</td>
                  {lvl >= 2 && (
                    <td>
                      <div className="actions-cell">
                        {/* מפתח — קח לעבודה (משימה פנויה ללא שיבוץ) */}
                        {lvl === 2 && task.status === 'Available' && !task.user_id && (
                          <button className="btn btn-info btn-sm" onClick={() => handleAssign(task)}>קח לעבודה</button>
                        )}
                        {/* מפתח — התחל (משובץ אליו, סטטוס Available) */}
                        {lvl === 2 && isAssignedToMe(task) && task.status === 'Available' && (
                          <button className="btn btn-info btn-sm" onClick={() => handleStatusUpdate(task, 'In Progress')}>התחל</button>
                        )}
                        {/* מפתח — סיים (משובץ אליו, In Progress) */}
                        {lvl === 2 && isAssignedToMe(task) && task.status === 'In Progress' && (
                          <button className="btn btn-success btn-sm" onClick={() => handleStatusUpdate(task, 'Completed')}>סיים</button>
                        )}
                        {/* מנהל — אשר */}
                        {lvl >= 3 && task.status === 'Completed' && (
                          <button className="btn btn-approve btn-sm" onClick={() => handleApprove(task)}>✔ אשר</button>
                        )}
                        {/* מנהל — עריכה ומחיקה */}
                        {lvl >= 3 && (
                          <>
                            <button className="btn btn-warning btn-sm" onClick={() => openEdit(task)}>עריכה</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(task.id)}>מחיקה</button>
                          </>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── מודל הוספה/עריכה (מנהל בלבד) ── */}
      {modal === 'form' && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>{editId ? 'עריכת משימה' : 'הוספת משימה חדשה'}</h3>
            {formError && <div className="error-msg">{formError}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>כותרת</label>
                <input name="title" required value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>תיאור</label>
                <textarea name="description" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                <div className="form-group">
                  <label>עדיפות (1-5)</label>
                  <input type="number" min="1" max="5" required value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>תאריך יעד</label>
                  <input type="date" required value={form.due_date} onChange={e => setForm(p => ({ ...p, due_date: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label>סטטוס</label>
                <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                  {STATUSES_ADMIN.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>פרויקט</label>
                <select required value={form.project_id} onChange={e => setForm(p => ({ ...p, project_id: e.target.value }))}>
                  <option value="">בחר פרויקט</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              {editId && (
                <div className="form-group">
                  <label>ID משתמש משובץ (אופציונלי)</label>
                  <input type="number" value={form.user_id} onChange={e => setForm(p => ({ ...p, user_id: e.target.value }))} />
                </div>
              )}
              <div className="modal-actions">
                <button type="button" className="btn btn-danger" onClick={closeModal}>ביטול</button>
                <button type="submit" className="btn btn-primary">{editId ? 'שמור שינויים' : 'הוסף משימה'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
