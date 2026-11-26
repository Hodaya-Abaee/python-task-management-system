const BASE = 'http://127.0.0.1:8000'

function getToken() {
  return localStorage.getItem('token')
}

async function request(method, path, body) {
  const token = getToken()
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const opts = { method, headers, credentials: 'include' }
  if (body !== undefined) opts.body = JSON.stringify(body)

  const res = await fetch(BASE + path, opts)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.detail || data.message || 'שגיאה בשרת')
  return data
}

// ── Auth ──
export const login  = (email, password) => request('POST', '/login',  { email, password })
export const signup = (body)             => request('POST', '/signup', body)
export const logout = ()                 => request('POST', '/logout')

// ── Users (lvl 3 only) ──
export const getUsers   = ()           => request('GET',    '/users/')
export const addUser    = (body)       => request('POST',   '/users/', body)
export const updateUser = (id, body)   => request('PUT',    `/users/${id}`, body)
export const deleteUser = (id)         => request('DELETE', `/users/${id}`)

// ── Projects (lvl 2+) ──
export const getProjects   = ()         => request('GET',    '/projects/')
export const addProject    = (body)     => request('POST',   '/projects/', body)
export const updateProject = (id, body) => request('PUT',    `/projects/${id}`, body)
export const deleteProject = (id)       => request('DELETE', `/projects/${id}`)

// ── Tasks ──
export const searchTasks = (params = {}) => {
  const qs = new URLSearchParams()
  if (params.status)   qs.append('status',   params.status)
  if (params.priority) qs.append('priority', params.priority)
  if (params.title)    qs.append('title',    params.title)
  return request('GET', `/tasks/search?${qs.toString()}`)
}
export const getAllTasks     = ()         => request('GET',    '/tasks/')
export const getTasksByUser  = (userId)  => request('GET',    `/tasks/user/${userId}`)
export const updateTask      = (id, body) => request('PUT',   `/tasks/${id}`, body)
export const addTask         = (body)    => request('POST',   '/tasks/', body)
export const deleteTask      = (id)      => request('DELETE', `/tasks/${id}`)
