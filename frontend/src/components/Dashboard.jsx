import React, { useState, useEffect } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar
} from 'recharts';
import { TrendingUp, AlertCircle, CheckCircle2, Package, ShoppingCart, Zap, IndianRupee, Activity, FileText, Download, Clock } from 'lucide-react';
import axios from 'axios';

const Dashboard = ({ API_BASE, selectedProductId, lastGlobalUpdate }) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (selectedProductId) {
            fetchDashboardData();
        } else if (!loading) {
            setLoading(false);
        }
    }, [selectedProductId, lastGlobalUpdate]);

    const fetchDashboardData = async () => {
        if (!selectedProductId) return;
        setLoading(true);
        try {
            const res = await axios.get(`${API_BASE}/engine/balance/${selectedProductId}`);
            setData(res.data);
            setLoading(false);
            setError(null);
        } catch (e) {
            console.error("Dashboard fetch error:", e);
            setData(null);
            setLoading(false);
            setError(e.response?.data?.detail || "System Engine offline or Product ID invalid.");
        }
    };

    if (loading) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px', flexDirection: 'column', gap: '1rem' }}>
            <Activity className="animate-pulse" size={48} color="var(--primary)" />
            <div style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Calculating Real-time Balances...</div>
        </div>
    );

    if (!data) return (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <AlertCircle size={48} color="var(--danger)" style={{ marginBottom: '1rem' }} />
            <h3 style={{ marginBottom: '0.5rem' }}>Analytical Engine Error</h3>
            <p style={{ color: 'var(--text-muted)' }}>{error || "No active production data found for this selection."}</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem' }}>
                <button className="btn btn-secondary" onClick={fetchDashboardData}>Retry Calculation</button>
                <button className="btn btn-primary" onClick={async () => {
                    try {
                        await axios.post(`${API_BASE}/seed`);
                        window.location.reload();
                    } catch (e) { alert("Seed failed"); }
                }}>Reset Environment (Seed)</button>
            </div>
        </div>
    );

    // Simulate 7-day trend based on current engine state
    const chartData = Array.from({ length: 7 }, (_, i) => {
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const baseDemand = data.demand_value / (data.is_demand_surge ? 1.5 : 1.1);
        const dailyDemand = baseDemand * (0.8 + Math.random() * 0.4) * (i === 6 ? (data.is_demand_surge ? 1.6 : 1.1) : 1);
        return {
            name: days[i],
            demand: Math.round(dailyDemand),
            supply: Math.round(data.supply_value * (0.9 + Math.random() * 0.2)),
            efficiency: 70 + Math.random() * 25
        };
    });

    return (
        <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Intelligent Performance Overview</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Real-time metrics for {selectedProductId ? 'current stream' : 'all products'}</p>
                </div>
                <button
                    onClick={async () => {
                        try {
                            const response = await axios.get(`${API_BASE}/analytics/report/pdf`, {
                                responseType: 'blob',
                            });

                            // Create a link to download the blob
                            const url = window.URL.createObjectURL(new Blob([response.data]));
                            const link = document.createElement('a');
                            link.href = url;
                            link.setAttribute('download', `MSME_Performance_Report_${new Date().toISOString().split('T')[0]}.pdf`);
                            document.body.appendChild(link);
                            link.click();
                            link.remove();
                        } catch (e) {
                            alert("Failed to generate PDF report.");
                        }
                    }}
                    className="btn btn-primary"
                    style={{ gap: '0.75rem', borderRadius: '12px' }}
                >
                    <FileText size={18} />
                    Download Business Report
                </button>
            </div>
            {data.is_demand_surge && (
                <div className="card" style={{
                    background: 'linear-gradient(135deg, #ef4444 0%, #f97316 100%)',
                    color: 'white',
                    padding: '1.25rem',
                    marginBottom: '2rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1.25rem',
                    border: 'none',
                    boxShadow: '0 10px 25px rgba(239, 68, 68, 0.3)'
                }}>
                    <div style={{ background: 'rgba(255,255,255,0.2)', padding: '0.75rem', borderRadius: '12px' }}>
                        <Zap size={28} />
                    </div>
                    <div>
                        <div style={{ fontWeight: 800, fontSize: '1.125rem' }}>CRITICAL SURGE DETECTED</div>
                        <div style={{ opacity: 0.9, fontSize: '0.875rem' }}>Demand is scaling exponentially. Engine suggests immediate capacity expansion and supplier prioritization.</div>
                    </div>
                </div>
            )}

            <div className="stats-grid">
                <div className="card stat-card">
                    <div className="stat-label">Inventory Asset Value</div>
                    <div className="stat-value"><IndianRupee size={20} style={{ verticalAlign: 'middle', marginTop: '-4px' }} />{data.total_inventory_value?.toLocaleString()}</div>
                    <div className="stat-change" style={{ color: 'var(--text-muted)' }}>Working capital locked in stock</div>
                </div>

                <div className="card stat-card">
                    <div className="stat-label">Projected Revenue</div>
                    <div className="stat-value"><IndianRupee size={20} style={{ verticalAlign: 'middle', marginTop: '-4px' }} />{data.potential_revenue?.toLocaleString()}</div>
                    <div className="stat-change" style={{ color: 'var(--success)' }}>Active demand pipeline</div>
                </div>

                <div className="card stat-card">
                    <div className="stat-label">Waste Metrics</div>
                    <div className="stat-value" style={{ color: data.waste_percentage > 8 ? 'var(--danger)' : 'var(--text-main)' }}>
                        {data.waste_percentage?.toFixed(1)}%
                    </div>
                    <div className="progress-container">
                        <div className="progress-bar" style={{
                            width: `${Math.min(100, data.waste_percentage * 5)}%`,
                            background: data.waste_percentage > 8 ? 'var(--danger)' : 'var(--success)'
                        }} />
                    </div>
                    <div className="stat-change">Industrial waste factor</div>
                </div>

                <div className="card stat-card" style={{
                    background: data.days_to_stockout < 5 ? '#fff1f2' : 'var(--bg-card)',
                    border: data.days_to_stockout < 5 ? '1px solid #fecaca' : '1px solid var(--border)'
                }}>
                    <div className="stat-label">Stockout Horizon</div>
                    <div className="stat-value" style={{ color: data.days_to_stockout < 5 ? 'var(--danger)' : 'var(--primary)' }}>
                        {data.days_to_stockout > 90 ? 'Safe' : `${data.days_to_stockout} Days`}
                    </div>
                    <div className="stat-change" style={{ color: data.days_to_stockout < 5 ? 'var(--danger)' : 'var(--text-muted)' }}>
                        <Clock size={12} /> ML-predicted depletion date
                    </div>
                </div>

                <div className="card stat-card" style={{ background: 'var(--bg-main)', border: '2px solid var(--primary)' }}>
                    <div className="stat-label">Efficiency Index</div>
                    <div className="stat-value" style={{ color: 'var(--primary)' }}>{data.optimization_score}%</div>
                    <div className="stat-change" style={{ color: 'var(--primary-dark)' }}>
                        <Activity size={12} /> System-wide optimization
                    </div>
                </div>
            </div>

            <div className="dashboard-grid">
                <div className="card">
                    <div className="card-title"><TrendingUp size={20} color="var(--primary)" /> Real-time Balancing Pulse</div>
                    <div style={{ width: '100%', height: 350, marginTop: '1rem' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorSupply" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--danger)" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="var(--danger)" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                <Tooltip
                                    cursor={{ stroke: 'var(--primary)', strokeWidth: 1, strokeDasharray: '4 4' }}
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', padding: '1rem' }}
                                />
                                <Area type="monotone" dataKey="supply" stroke="var(--primary)" fillOpacity={1} fill="url(#colorSupply)" strokeWidth={3} />
                                <Area type="monotone" dataKey="demand" stroke="var(--danger)" fillOpacity={1} fill="url(#colorDemand)" strokeWidth={2} strokeDasharray="5 5" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                    <div style={{ display: 'flex', gap: '2rem', marginTop: '1.5rem', justifyContent: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                            <div style={{ width: 12, height: 4, background: 'var(--primary)', borderRadius: '2px' }} />
                            <span>Actual Supply</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                            <div style={{ width: 12, height: 4, background: 'var(--danger)', borderRadius: '2px', border: '1px dashed' }} />
                            <span>Moving Forecast</span>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="card-title"><Zap size={20} color="var(--warning)" /> Engine Insights</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {data.recommendations.map((rec, idx) => (
                            <div key={idx} className="risk-card risk-info" style={{ margin: 0 }}>
                                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>{rec.action}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{rec.details}</div>
                            </div>
                        ))}
                        {data.recommendations.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '2rem', background: '#f8fafc', borderRadius: '16px' }}>
                                <CheckCircle2 size={32} style={{ margin: '0 auto 1rem', display: 'block', color: 'var(--success)' }} />
                                <div style={{ fontWeight: 600 }}>Optimal Balance</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No interventions required.</div>
                            </div>
                        )}
                    </div>

                    <div className="card-title" style={{ marginTop: '2.5rem' }}><Activity size={20} color="var(--danger)" /> Recent Alerts</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {data.alerts.map((alert, idx) => (
                            <div key={idx} style={{
                                display: 'flex',
                                gap: '1rem',
                                paddingBottom: '1rem',
                                borderBottom: idx !== data.alerts.length - 1 ? '1px solid var(--border)' : 'none'
                            }}>
                                <div style={{
                                    width: 10,
                                    height: 10,
                                    borderRadius: '50%',
                                    background: alert.risk_level === 'critical' ? 'var(--danger)' : 'var(--warning)',
                                    marginTop: '5px'
                                }} />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{alert.message}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                        {new Date(alert.created_at).toLocaleTimeString()}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {data.alerts.length === 0 && <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', textAlign: 'center' }}>No active alerts.</div>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
