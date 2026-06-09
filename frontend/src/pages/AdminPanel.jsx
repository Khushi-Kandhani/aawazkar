import { useState, useEffect } from 'react'
import { getReports, updateStatus, login as adminLogin } from '../api'

const initialIssues = [
    { id: 1, title: 'Pothole on Shahrae Faisal', area: 'Gulshan', type: 'road', priority: 'High', status: 'Pending', description: 'Major pothole causing traffic jams near the main road.' },
    { id: 2, title: 'Garbage overflow near Tariq Road', area: 'Saddar', type: 'sanitation', priority: 'Medium', status: 'In Progress', description: 'Trash pile blocking the pedestrian walkway.' },
    { id: 3, title: 'Street light broken Clifton', area: 'Clifton', type: 'electricity', priority: 'Low', status: 'Resolved', description: 'Dark alleyway due to non-functional street lamps.' },
    { id: 4, title: 'Water shortage North Nazimabad', area: 'North Nazimabad', type: 'water', priority: 'Critical', status: 'Pending', description: 'No water supply for the past 48 hours.' },
    { id: 5, title: 'Sewerage leakage PECHS', area: 'PECHS', type: 'sanitation', priority: 'High', status: 'Pending', description: 'Gutter water overflowing onto the main commercial strip.' },
    { id: 6, title: 'Flooding near Lyari', area: 'Lyari', type: 'flood', priority: 'Critical', status: 'In Progress', description: 'Monsoon drainage backwash causing street floods.' },
    { id: 7, title: 'No street lights Korangi', area: 'Korangi', type: 'electricity', priority: 'Low', status: 'Pending', description: 'Entire block dark after 7 PM.' },
    { id: 8, title: 'Broken road Gulshan Chowrangi', area: 'Gulshan', type: 'road', priority: 'Medium', status: 'Resolved', description: 'Surface erosion causing vehicle damage.' }
]

const priorityColor = { Critical: 'badge-red', High: 'badge-yellow', Medium: 'badge-blue', Low: 'badge-gray' }
const statusColor = { Pending: 'badge-red', 'In Progress': 'badge-yellow', Resolved: 'badge-green' }

export default function AdminPanel({ lang }) {
    const ur = lang === 'ur'
    const [issues, setIssues] = useState(initialIssues)
    const [filter, setFilter] = useState('All')
    const [selected, setSelected] = useState(null)
    const [loggedIn, setLoggedIn] = useState(false)
    const [creds, setCreds] = useState({ user: '', pass: '' })
    const [error, setError] = useState('')

    useEffect(() => {
        if (loggedIn) {
            getReports()
                .then(res => setIssues(res.data))
                .catch(() => console.error('Using mock local data arrays.'))
        }
    }, [loggedIn])

    async function handleLogin(e) {
        e.preventDefault()
        try {
            await adminLogin(creds.user, creds.pass)
            setLoggedIn(true)
            setError('')
        } catch {
            setError(ur ? 'غلط معلومات' : 'Invalid credentials')
        }
    }

    async function handleStatusUpdate(id, status) {
        try {
            await updateStatus(id, status)
            const res = await getReports()
            setIssues(res.data)
            if (selected && selected.id === id) {
                setSelected({ ...selected, status })
            }
        } catch {
            setIssues(prev => prev.map(item => item.id === id ? { ...item, status } : item))
            if (selected && selected.id === id) {
                setSelected(prev => prev ? { ...prev, status } : null)
            }
        }
    }

    const filtered = filter === 'All' ? issues : issues.filter(i => i.status === filter)

    if (!loggedIn) {
        return (
            <div style={{ maxWidth: 400, margin: '60px auto', padding: 20 }}>
                <div className="card" style={{ textAlign: 'center', padding: 24, borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>🔐</div>
                    <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>
                        {ur ? 'ایڈمن لاگ ان' : 'Admin Portal'}
                    </h2>
                    <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <input 
                            type="text" 
                            placeholder={ur ? 'صارف کا نام' : 'Username'} 
                            style={{ padding: 8, borderRadius: 4, border: '1px solid var(--border)' }}
                            value={creds.user}
                            onChange={e => setCreds({ ...creds, user: e.target.value })}
                        />
                        <input 
                            type="password" 
                            placeholder={ur ? 'پاس ورڈ' : 'Password'} 
                            style={{ padding: 8, borderRadius: 4, border: '1px solid var(--border)' }}
                            value={creds.pass}
                            onChange={e => setCreds({ ...creds, pass: e.target.value })}
                        />
                        {error && <p style={{ color: 'var(--red)', fontSize: 12, margin: 0 }}>{error}</p>}
                        <button type="submit" style={{ padding: 10, borderRadius: 4, background: 'var(--primary)', color: 'white', border: 'none', cursor: 'pointer' }}>
                            {ur ? 'لاگ ان کریں' : 'Login'}
                        </button>
                    </form>
                </div>
            </div>
        )
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontSize: 22, fontWeight: 700 }}>{ur ? 'ایڈمن کنٹرول پینل' : 'Admin Control Center'}</h2>
                    <p style={{ color: 'var(--muted)', fontSize: 14 }}>{ur ? 'شکایات کا انتظام سنبھالیں' : 'Review community reports and deploy utility services'}</p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    {['All', 'Pending', 'In Progress', 'Resolved'].map(statusOption => (
                        <button 
                            key={statusOption}
                            onClick={() => setFilter(statusOption)}
                            style={{ padding: '6px 12px', borderRadius: 4, cursor: 'pointer', border: '1px solid var(--border)', background: filter === statusOption ? 'var(--primary)' : 'transparent', color: filter === statusOption ? 'white' : 'inherit' }}
                        >
                            {statusOption}
                        </button>
                    ))}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1fr' : '1fr', gap: 24 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {filtered.map(issue => (
                        <div 
                            key={issue.id || issue._id} 
                            onClick={() => setSelected(issue)}
                            style={{ padding: 16, borderRadius: 8, border: '1px solid var(--border)', cursor: 'pointer', background: selected?.id === issue.id ? 'var(--accent-light)' : 'transparent' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ fontWeight: 600 }}>{issue.title}</span>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <span className={`badge ${priorityColor[issue.priority]}`}>{issue.priority}</span>
                                    <span className={`badge ${statusColor[issue.status]}`}>{issue.status}</span>
                                </div>
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 8 }}>
                                {issue.area} • ID: {issue.id || issue._id}
                            </div>
                        </div>
                    ))}
                </div>

                {selected && (
                    <div className="card" style={{ padding: 20, borderRadius: 8, border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 16, height: 'fit-content' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>{ur ? 'شکایت کی تفصیلات' : 'Issue Dossier'}</h3>
                            <button onClick={() => setSelected(null)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 16 }}>✕</button>
                        </div>
                        <div>
                            <label style={{ fontSize: 12, color: 'var(--muted)' }}>{ur ? 'عنوان' : 'Title'}</label>
                            <div style={{ fontWeight: 600, fontSize: 16, marginTop: 2 }}>{selected.title}</div>
                        </div>
                        <div>
                            <label style={{ fontSize: 12, color: 'var(--muted)' }}>{ur ? 'تفصیل' : 'Description'}</label>
                            <p style={{ margin: '2px 0 0 0', fontSize: 14 }}>{selected.description || (ur ? 'کوئی تفصیل نہیں دی گئی۔' : 'No expanded description provided.')}</p>
                        </div>
                        <div>
                            <label style={{ fontSize: 12, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>{ur ? 'حیثیت تبدیل کریں' : 'Update Operations Status'}</label>
                            <select 
                                value={selected.status} 
                                onChange={(e) => handleStatusUpdate(selected.id || selected._id, e.target.value)}
                                style={{ padding: 8, borderRadius: 4, width: '100%', border: '1px solid var(--border)', background: 'transparent' }}
                            >
                                <option value="Pending">Pending</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Resolved">Resolved</option>
                            </select>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
