import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import API from '../api'
import MovieCard from '../components/MovieCard'
import Modal from '../components/Modal'
import MovieForm from '../components/MovieForm'

function SnackForm({ initial = {}, onCancel, onSubmit }){
  const [form, setForm] = useState({
    name: initial.name || '',
    description: initial.description || '',
    price: initial.price ?? '',
    image: initial.image || '',
    category: initial.category || 'popcorn',
    available: initial.available ?? true
  })

  function handleChange(field, value){
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function submit(e){
    e.preventDefault()
    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      image: form.image,
      category: form.category,
      available: !!form.available
    }
    onSubmit(payload)
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
        <input
          type="text"
          value={form.name}
          onChange={e=>handleChange('name', e.target.value)}
          required
          className="w-full px-4 py-3 rounded-lg bg-white border border-gray-300 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Small Popcorn"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
        <textarea
          value={form.description}
          onChange={e=>handleChange('description', e.target.value)}
          rows={3}
          className="w-full px-4 py-3 rounded-lg bg-white border border-gray-300 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Freshly popped, buttery goodness"
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
          <input
            type="number"
            step="0.01"
            value={form.price}
            onChange={e=>handleChange('price', e.target.value)}
            required
            className="w-full px-4 py-3 rounded-lg bg-white border border-gray-300 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="5.99"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
          <select
            value={form.category}
            onChange={e=>handleChange('category', e.target.value)}
            className="w-full px-4 py-3 rounded-lg bg-white border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="popcorn">Popcorn</option>
            <option value="drinks">Drinks</option>
            <option value="candy">Candy</option>
            <option value="combo">Combo</option>
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Image URL</label>
        <input
          type="url"
          value={form.image}
          onChange={e=>handleChange('image', e.target.value)}
          className="w-full px-4 py-3 rounded-lg bg-white border border-gray-300 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="https://..."
        />
      </div>
      <div className="flex items-center justify-between">
        <label className="inline-flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={form.available}
            onChange={e=>handleChange('available', e.target.checked)}
            className="rounded"
          />
          Available
        </label>
        <div className="flex gap-3">
          <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-50">Cancel</button>
          <button type="submit" className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold">Save</button>
        </div>
      </div>
    </form>
  )
}
export default function AdminPanel(){
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [q, setQ] = useState('')
  const [snacks, setSnacks] = useState([])
  const [snacksLoading, setSnacksLoading] = useState(true)
  const [snackOpen, setSnackOpen] = useState(false)
  const [snackEditing, setSnackEditing] = useState(null)
  const [snackQ, setSnackQ] = useState('')
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function fetchMovies(){
    setLoading(true)
    try {
      const res = await API.get('/movies?admin=true' + (q ? '&q=' + encodeURIComponent(q) : ''))
      setMovies(res.data)
    } catch (err) {
      console.error('Error fetching movies:', err)
    }
    setLoading(false)
  }

  useEffect(()=> { fetchMovies() }, [q])

  async function fetchSnacks(){
    setSnacksLoading(true)
    try {
      const res = await API.get('/snacks/all')
      const data = res.data
      const filtered = snackQ ? data.filter(s => s.name.toLowerCase().includes(snackQ.toLowerCase())) : data
      setSnacks(filtered)
    } catch (err) {
      console.error('Error fetching snacks:', err)
    }
    setSnacksLoading(false)
  }

  useEffect(()=> { fetchSnacks() }, [snackQ])

  async function handleCreate(payload){
    try {
      await API.post('/movies', payload)
      setOpen(false)
      fetchMovies()
    } catch (err) {
      alert('Error creating movie: ' + (err.response?.data?.error || err.message))
    }
  }

  async function handleUpdate(id, payload){
    try {
      await API.put('/movies/' + id, payload)
      setEditing(null)
      setOpen(false)
      fetchMovies()
    } catch (err) {
      alert('Error updating movie: ' + (err.response?.data?.error || err.message))
    }
  }

  async function handleDelete(id){
    if(!confirm('Delete this movie?')) return
    try {
      await API.delete('/movies/' + id)
      fetchMovies()
    } catch (err) {
      alert('Error deleting movie: ' + (err.response?.data?.error || err.message))
    }
  }

  function openNew(){
    setEditing(null)
    setOpen(true)
  }

  function openEdit(movie){
    setEditing(movie)
    setOpen(true)
  }

  function openSnackNew(){
    setSnackEditing(null)
    setSnackOpen(true)
  }

  function openSnackEdit(snack){
    setSnackEditing(snack)
    setSnackOpen(true)
  }

  function onSearch(e){
    e.preventDefault()
    fetchMovies()
  }

  function onSnackSearch(e){
    e.preventDefault()
    fetchSnacks()
  }

  async function handleSnackCreate(payload){
    try {
      await API.post('/snacks', payload)
      setSnackOpen(false)
      fetchSnacks()
    } catch (err) {
      alert('Error creating snack: ' + (err.response?.data?.error || err.message))
    }
  }

  async function handleSnackUpdate(id, payload){
    try {
      await API.put('/snacks/' + id, payload)
      setSnackEditing(null)
      setSnackOpen(false)
      fetchSnacks()
    } catch (err) {
      alert('Error updating snack: ' + (err.response?.data?.error || err.message))
    }
  }

  async function handleSnackDelete(id){
    if(!confirm('Delete this snack?')) return
    try {
      await API.delete('/snacks/' + id)
      fetchSnacks()
    } catch (err) {
      alert('Error deleting snack: ' + (err.response?.data?.error || err.message))
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white/90 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-gray-600 text-sm">{user?.email}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/')}
                className="px-4 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
              >
                View Website
              </button>
              <button
                onClick={logout}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Movie Management</h2>
              <p className="text-gray-600">Manage your movie catalog</p>
            </div>
            <button
              onClick={openNew}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-lg transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              + Add New Movie
            </button>
          </div>

          {/* Search */}
          <form onSubmit={onSearch} className="max-w-md">
            <div className="relative">
              <input
                value={q}
                onChange={e=>setQ(e.target.value)}
                placeholder="Search movies..."
                className="w-full px-4 py-3 pl-10 pr-4 rounded-lg bg-white border border-gray-300 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </form>
        </div>

        {/* Movies Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-gray-600">Loading movies...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {movies.length === 0 ? (
              <div className="col-span-full text-center py-20">
                <div className="text-6xl mb-4">🎬</div>
                <p className="text-gray-600 text-xl mb-4">No movies found</p>
                <button
                  onClick={openNew}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-lg"
                >
                  Add Your First Movie
                </button>
              </div>
            ) : movies.map(m=>(
              <MovieCard key={m._id} movie={m} onEdit={openEdit} onDelete={handleDelete} isAdmin={true} />
            ))}
          </div>
        )}
      </div>

      {/* Snack Management */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Snack Management</h2>
            <p className="text-gray-600">Manage snacks and drinks</p>
          </div>
          <button
            onClick={openSnackNew}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-lg transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            + Add New Snack
          </button>
        </div>

        <form onSubmit={onSnackSearch} className="max-w-md mb-6">
          <div className="relative">
            <input
              value={snackQ}
              onChange={e=>setSnackQ(e.target.value)}
              placeholder="Search snacks..."
              className="w-full px-4 py-3 pl-10 pr-4 rounded-lg bg-white border border-gray-300 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </form>

        {snacksLoading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-gray-600">Loading snacks...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {snacks.length === 0 ? (
              <div className="col-span-full text-center py-20">
                <div className="text-6xl mb-4">🍿</div>
                <p className="text-gray-600 text-xl mb-4">No snacks found</p>
                <button
                  onClick={openSnackNew}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-lg"
                >
                  Add Your First Snack
                </button>
              </div>
            ) : snacks.map(s=> (
              <div key={s._id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="aspect-video bg-gray-100">
                  {s.image ? (
                    <img src={s.image} alt={s.name} className="w-full h-full object-cover" onError={(e)=>{e.currentTarget.src='https://placehold.co/600x400?text=Snack'}} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">🍿</div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="text-gray-900 font-semibold line-clamp-1">{s.name}</h3>
                  {s.description && <p className="text-gray-600 text-sm line-clamp-2 mt-1">{s.description}</p>}
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-yellow-600 font-bold">${s.price.toFixed(2)}</span>
                    <div className="flex gap-2">
                      <button onClick={()=>openSnackEdit(s)} className="px-3 py-1 rounded bg-white border border-gray-300 text-gray-700 hover:bg-gray-50">Edit</button>
                      <button onClick={()=>handleSnackDelete(s._id)} className="px-3 py-1 rounded bg-red-600 hover:bg-red-700 text-white">Delete</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={snackOpen} onClose={()=>setSnackOpen(false)}>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">{snackEditing ? 'Edit Snack' : 'Add New Snack'}</h2>
        <SnackForm
          initial={snackEditing || {}}
          onCancel={()=>{ setSnackOpen(false); setSnackEditing(null); }}
          onSubmit={(payload)=> {
            if (snackEditing) handleSnackUpdate(snackEditing._id, payload)
            else handleSnackCreate(payload)
          }}
        />
      </Modal>

      <Modal open={open} onClose={()=>setOpen(false)}>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">{editing ? 'Edit Movie' : 'Add New Movie'}</h2>
        <MovieForm
          initial={editing || {}}
          onCancel={()=>{ setOpen(false); setEditing(null); }}
          onSubmit={(payload)=> {
            if(editing) handleUpdate(editing._id, payload)
            else handleCreate(payload)
          }}
        />
      </Modal>
    </div>
  )
}
