import { useState, useEffect } from 'react'
import { getReports, getStats, upvoteReport } from '../api'

const statusColor = { Pending: 'badge-red', 'In Progress': 'badge-yellow', Resolved: 'badge-green' }

const areaList = ['Gulshan', 'Saddar', 'Clifton', 'North Nazimabad', 'Liaquatabad', 'Defence']

export default function Dashboard({ lang }) {
    const ur = lang === 'ur'
    const [issues, setIssues] = useState([])
    const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, resolved: 0 })
    const [loading, setLoading] = useState(true)

    async function load() {
        try {
            const [r, s] = await Promise.all([getReports(), getStats()])
            setIssues(r.data)
            setStats(s.data)
        } catch {
            console.error('API not available, using mock data')
        } finally {
            setLoading(false)
        }
    }

    // FIXED: Safely scoped routine to eliminate cascading re-render loops
    useEffect(() => {
        let isMounted = true;
        
        const fetchDashboardData = async () => {
            if (isMounted) {
                await load();
            }
        };

        fetchDashboardData();

        return () => {
            isMounted = false;
        };
    }, []);

    async function handleUpvote(id) {
        await upvoteReport(id)
        load()
    }

    const resolved = stats.resolved
    const total = stats.total
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0

    const areaStats = areaList.map(area => ({
        area,
        count: issues.filter(i => i.area === area).length,
    })).filter(a => a.count > 0).sort((a, b) => b.count - a.count).slice(0, 5)

    const maxCount = areaStats[0]?.count || 1

    if (loading) {
        return <div style={{ padding: 20, textAlign: 'center' }}>{ur ? 'لوڈ ہو رہا ہے...' : 'Loading...'}</div>
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: 20 }}>
            <div>
                <h2 style={{ fontSize: 22, fontWeight: 700 }}>{ur ? 'عوامی ڈیش بورڈ' : 'Public Dashboard'}</h2>
                <p style={{ color: 'var(--muted)', fontSize: 14 }}>
                    {ur ? 'اپنے علاقے کے مسائل اور ان پر پیشرفت دیکھیں' : 'Track local community issues and resolution progress'}
                </p>
            </div>

            {/* Metrics Overview Cards Section */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                <div className="card" style={{ padding: 16, borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 14, color: 'var(--muted)' }}>{ur ? 'کل شکایات' : 'Total Reports'}</div>
                    <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>{stats.total}</div>
                </div>
                <div className="card" style={{ padding: 16, borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 14, color: 'var(--muted)' }}>{ur ? 'زیر التوا' : 'Pending'}</div>
                    <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4, color: 'var(--red)' }}>{stats.pending}</div>
                </div>
                <div className="card" style={{ padding: 16, borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 14, color: 'var(--muted)' }}>{ur ? 'کام جاری ہے' : 'In Progress'}</div>
                    <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4, color: 'var(--yellow)' }}>{stats.inProgress}</div>
                </div>
                <div className="card" style={{ padding: 16, borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 14, color: 'var(--muted)' }}>{ur ? 'حل شدہ' : 'Resolved'}</div>
                    <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4, color: 'var(--green)' }}>{stats.resolved}</div>
                </div>
            </div>

            {/* Area Breakdown & Main Layout view */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
                {/* Active Issues List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <h3 style={{ fontSize: 18, fontWeight: 600 }}>{ur ? 'حالیہ شکایات' : 'Recent Issues'}</h3>
                    {issues.length === 0 ? (
                        <p style={{ color: 'var(--muted)' }}>{ur ? 'کوئی شکایات نہیں ملیں' : 'No reports found.'}</p>
                    ) : (
                        issues.map(issue => (
                            <div key={issue._id || issue.id} className="card" style={{ padding: 16, borderRadius: 8, border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 12 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                                    <span style={{ fontWeight: 600 }}>{issue.title}</span>
                                    <span className={`badge ${statusColor[issue.status] || 'badge-gray'}`}>{issue.status}</span>
                                </div>
                                <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0 }}>{issue.description}</p>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: 'var(--muted)' }}>
                                    <span>{issue.area}</span>
                                    <button onClick={() => handleUpvote(issue._id || issue.id)} style={{ padding: '4px 8px', borderRadius: 4, cursor: 'pointer', background: 'var(--primary)', color: 'white', border: 'none' }}>
                                        ▲ {issue.upvotes || 0}
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Hotspots Breakdown */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <h3 style={{ fontSize: 18, fontWeight: 600 }}>{ur ? 'متاثرہ علاقے' : 'Top Hotspots'}</h3>
                    <div className="card" style={{ padding: 20, borderRadius: 8, border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div>
                            <div style={{ fontSize: 14, color: 'var(--muted)' }}>{ur ? 'حل کرنے کی شرح' : 'Resolution Rate'}</div>
                            <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{resolutionRate}%</div>
                        </div>
                        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: 0 }} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {areaStats.map(stat => (
                                <div key={stat.area} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                                        <span>{stat.area}</span>
                                        <span style={{ fontWeight: 600 }}>{stat.count}</span>
                                    </div>
                                    <div style={{ height: 8, background: 'var(--border)', borderRadius: 4, overflow: 'hidden' }}>
                                        <div style={{ height: '100%', width: `${(stat.count / maxCount) * 100}%`, background: 'var(--primary)' }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
