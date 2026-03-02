import React, { useState } from 'react';
import {
    Settings as SettingsIcon,
    Database,
    Bell,
    Globe,
    Shield,
    RefreshCcw,
    Trash2,
    Save,
    Building
} from 'lucide-react';
import axios from 'axios';

const Settings = ({ API_BASE }) => {
    const [config, setConfig] = useState({
        businessName: 'MSME Supply Chain Hub',
        currency: 'USD',
        timezone: 'GMT +5:30',
        alertSensitivity: 'Medium',
        autoReorder: true,
        emailNotifications: false
    });

    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        setLoading(true);
        // Simulate saving global config
        setTimeout(() => {
            setLoading(false);
            alert("System configuration updated successfully.");
        }, 800);
    };

    const handleReset = async () => {
        if (window.confirm("CRITICAL: This will wipe all current transactions and reset to sample data. Continue?")) {
            try {
                await axios.post(`${API_BASE}/seed`);
                alert("Database re-initialized.");
                window.location.reload();
            } catch (err) {
                alert("Reset failed.");
            }
        }
    };

    return (
        <div className="card animate-fade-in" style={{ maxWidth: '900px', margin: '0 auto' }}>
            <div style={{ marginBottom: '2.5rem' }}>
                <h3 className="card-title"><SettingsIcon size={22} color="var(--primary)" /> System Configuration</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Manage global parameters, regional settings, and database maintenance.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
                {/* Left Column: Business & Regional */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <section>
                        <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', fontSize: '1rem' }}>
                            <Building size={18} color="var(--info)" /> Business Profile
                        </h4>
                        <div className="form-group">
                            <label className="form-label">Enterprise Name</label>
                            <input value={config.businessName} onChange={e => setConfig({ ...config, businessName: e.target.value })} />
                        </div>
                        <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label className="form-label">Currency Symbol</label>
                                <select value={config.currency} onChange={e => setConfig({ ...config, currency: e.target.value })}>
                                    <option value="USD">USD ($)</option>
                                    <option value="INR">INR (₹)</option>
                                    <option value="EUR">EUR (€)</option>
                                    <option value="GBP">GBP (£)</option>
                                </select>
                            </div>
                            <div>
                                <label className="form-label">Local Timezone</label>
                                <select value={config.timezone} onChange={e => setConfig({ ...config, timezone: e.target.value })}>
                                    <option>GMT +5:30 (IST)</option>
                                    <option>GMT +0:00 (UTC)</option>
                                    <option>GMT -5:00 (EST)</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', fontSize: '1rem' }}>
                            <Bell size={18} color="var(--warning)" /> Intelligence Sensitivity
                        </h4>
                        <div className="form-group">
                            <label className="form-label">Alert Trigger Logic</label>
                            <select value={config.alertSensitivity} onChange={e => setConfig({ ...config, alertSensitivity: e.target.value })}>
                                <option>Conservative (Low)</option>
                                <option>Balanced (Medium)</option>
                                <option>Aggressive (High)</option>
                            </select>
                            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                                Higher sensitivity alerts you sooner for potential stockouts.
                            </p>
                        </div>
                    </section>
                </div>

                {/* Right Column: Features & Maintenance */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <section>
                        <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', fontSize: '1rem' }}>
                            <Globe size={18} color="var(--success)" /> Automation Features
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                                <span style={{ fontSize: '0.875rem' }}>Auto-create Purchase Orders</span>
                                <input type="checkbox" checked={config.autoReorder} onChange={e => setConfig({ ...config, autoReorder: e.target.checked })} />
                            </label>
                            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                                <span style={{ fontSize: '0.875rem' }}>Daily Email Slack Reports</span>
                                <input type="checkbox" checked={config.emailNotifications} onChange={e => setConfig({ ...config, emailNotifications: e.target.checked })} />
                            </label>
                        </div>
                    </section>

                    <section style={{ marginTop: 'auto' }}>
                        <div className="card" style={{ background: '#fff1f2', border: '1px solid #fecaca', padding: '1.25rem' }}>
                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', fontSize: '0.9rem', color: '#b91c1c' }}>
                                <Database size={18} /> Maintenance Zone
                            </h4>
                            <p style={{ fontSize: '0.75rem', color: '#991b1b', marginBottom: '1.25rem' }}>
                                Destroy current data and revert the system to its initial state.
                            </p>
                            <button className="btn" onClick={handleReset} style={{
                                width: '100%', backgroundColor: '#ef4444', color: 'white',
                                border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                            }}>
                                <Trash2 size={16} /> Factory Reset Database
                            </button>
                        </div>
                    </section>
                </div>
            </div>
            <div style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid var(--border)' }}>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', fontSize: '1rem' }}>
                    <Shield size={18} color="var(--primary)" /> Security & Access Control
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
                    <div>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Registered System Users</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {['admin (Administrator)', 'supervisor_1 (Manager)', 'factory_staff (Staff)'].map((u, i) => (
                                <div key={i} style={{
                                    padding: '0.75rem 1rem',
                                    background: '#f8fafc',
                                    borderRadius: '8px',
                                    fontSize: '0.875rem',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    border: '1px solid var(--border)'
                                }}>
                                    <span>{u}</span>
                                    {i > 0 && <Trash2 size={14} color="var(--danger)" style={{ cursor: 'pointer' }} />}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Provision New Access</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <input placeholder="New Username" style={{ fontSize: '0.8rem' }} />
                            <select style={{ fontSize: '0.8rem' }}>
                                <option>Level: Staff</option>
                                <option>Level: Manager</option>
                                <option>Level: Administrator</option>
                            </select>
                            <button className="btn btn-secondary" style={{ fontSize: '0.8rem' }}>Generate Invite Link</button>
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" onClick={handleSave} disabled={loading} style={{ padding: '0.75rem 2rem' }}>
                    <Save size={18} /> {loading ? 'Applying...' : 'Save Configuration'}
                </button>
            </div>
        </div>
    );
};

export default Settings;
