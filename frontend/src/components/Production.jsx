import React, { useState } from 'react';
import axios from 'axios';
import { Settings, Play, Pause, Activity, Cpu, Hammer, Zap, X } from 'lucide-react';

const Production = ({ API_BASE, lastGlobalUpdate }) => {
    const [capData, setCapData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [config, setConfig] = useState({
        daily_capacity_units: 500,
        utilized_units: 0,
        machine_count: 8,
        labor_cost_per_day: 150
    });

    React.useEffect(() => {
        fetchCapacity();
    }, [lastGlobalUpdate]);

    const fetchCapacity = async () => {
        try {
            const res = await axios.get(`${API_BASE}/capacity`);
            setCapData(res.data);
            setConfig({
                daily_capacity_units: res.data.daily_capacity_units,
                utilized_units: res.data.utilized_units,
                machine_count: res.data.machine_count,
                labor_cost_per_day: res.data.labor_cost_per_day
            });
            setLoading(false);
        } catch (e) {
            console.error(e);
            setLoading(false);
        }
    };

    const logProduction = async (productId, quantity) => {
        try {
            await axios.post(`${API_BASE}/production/batch?product_id=${productId}&quantity=${quantity}`);
            alert(`Batch of ${quantity} units logged to inventory!`);
        } catch (err) { alert("Error recording batch output."); }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_BASE}/capacity`, {
                daily_capacity_units: parseInt(config.daily_capacity_units),
                utilized_units: parseInt(config.utilized_units),
                machine_count: parseInt(config.machine_count),
                labor_cost_per_day: parseFloat(config.labor_cost_per_day)
            });
            setShowModal(false);
            fetchCapacity();
        } catch (err) { alert("Error updating capacity profile."); }
    };

    if (loading) return (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
            <Activity className="animate-pulse" size={48} color="var(--primary)" />
        </div>
    );
    if (!capData) return <div className="card">No capacity profile found.</div>;

    const utilizationPercent = ((capData.utilized_units / capData.daily_capacity_units) * 100).toFixed(1);

    return (
        <div className="card animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <div>
                    <h3 className="card-title"><Cpu size={22} color="var(--primary)" /> Production Orchestration</h3>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Real-time machine utilization and automated labor costing.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <Settings size={18} /> Line Config
                </button>
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '450px' }}>
                        <div className="card-title" style={{ display: 'flex', justifyContent: 'space-between' }}>
                            Line Configuration
                            <X size={20} style={{ cursor: 'pointer' }} onClick={() => setShowModal(false)} />
                        </div>
                        <form onSubmit={handleUpdate}>
                            <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label className="form-label">Peak Daily Capacity</label>
                                    <input type="number" value={config.daily_capacity_units} onChange={e => setConfig({ ...config, daily_capacity_units: e.target.value })} />
                                </div>
                                <div>
                                    <label className="form-label">Current Load (Units)</label>
                                    <input type="number" value={config.utilized_units} onChange={e => setConfig({ ...config, utilized_units: e.target.value })} />
                                </div>
                            </div>
                            <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label className="form-label">Active Machines</label>
                                    <input type="number" value={config.machine_count} onChange={e => setConfig({ ...config, machine_count: e.target.value })} />
                                </div>
                                <div>
                                    <label className="form-label">Daily Labor Budget ($)</label>
                                    <input type="number" step="0.01" value={config.labor_cost_per_day} onChange={e => setConfig({ ...config, labor_cost_per_day: e.target.value })} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Apply Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="stats-grid">
                <div className="card" style={{ padding: '1.5rem', background: 'var(--bg-main)', border: '1px solid var(--border)' }}>
                    <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Zap size={14} color="var(--primary)" /> Daily Capacity</div>
                    <div className="stat-value">{capData.daily_capacity_units.toLocaleString()} <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>Units</span></div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Theoretical Max Peak</div>
                </div>
                <div className="card" style={{ padding: '1.5rem', background: 'var(--bg-main)', border: '1px solid var(--border)' }}>
                    <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Activity size={14} color="var(--success)" /> Load factor</div>
                    <div className="stat-value" style={{ color: utilizationPercent > 90 ? 'var(--danger)' : 'var(--text-main)' }}>
                        {utilizationPercent}%
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>{capData.utilized_units} units in queue</div>
                </div>
                <div className="card" style={{ padding: '1.5rem', background: 'var(--bg-main)', border: '1px solid var(--border)' }}>
                    <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Hammer size={14} color="var(--warning)" /> Daily Overhead</div>
                    <div className="stat-value">${capData.labor_cost_per_day?.toFixed(2)}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Across {capData.machine_count} active lines</div>
                </div>
            </div>

            <div className="table-container" style={{ marginTop: '3rem' }}>
                <h4 className="card-title" style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Line Efficiency Matrix</h4>
                <table>
                    <thead>
                        <tr>
                            <th>Machine / Line</th>
                            <th>Active Operation</th>
                            <th>OEE Score</th>
                            <th>Status</th>
                            <th>Control</th>
                        </tr>
                    </thead>
                    <tbody>
                        {[...Array(capData.machine_count)].map((_, i) => (
                            <tr key={i}>
                                <td>
                                    <div style={{ fontWeight: 700 }}>MAC-LINE-0{i + 1}</div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Station #{100 + i}</div>
                                </td>
                                <td>
                                    <div style={{ fontSize: '0.875rem' }}>{i % 2 === 0 ? 'Primary Fabrication' : 'Final Assembly & QC'}</div>
                                </td>
                                <td>
                                    <div style={{ fontWeight: 600 }}>{85 + Math.floor(Math.random() * 12)}%</div>
                                    <div className="progress-bar" style={{ height: '4px', width: '60px', marginTop: '4px' }}>
                                        <div className="progress-fill" style={{ width: `${85 + Math.random() * 12}%`, background: 'var(--success)' }}></div>
                                    </div>
                                </td>
                                <td>
                                    <span className={`badge ${i < 6 ? 'badge-success' : 'badge-warning'}`}>
                                        {i < 6 ? 'Operational' : 'Maintenance'}
                                    </span>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button
                                            className="btn btn-primary"
                                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', borderRadius: '8px' }}
                                            onClick={() => logProduction(1, 50)}
                                        >
                                            <Play size={14} /> Log Batch (50u)
                                        </button>
                                        <button className="btn btn-secondary" style={{ padding: '0.4rem', borderRadius: '8px' }}>
                                            <Pause size={14} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <style jsx>{`
                .modal-overlay {
                    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(4px);
                    display: flex; align-items: center; justify-content: center; z-index: 2000;
                }
            `}</style>
        </div>
    );
};

export default Production;
