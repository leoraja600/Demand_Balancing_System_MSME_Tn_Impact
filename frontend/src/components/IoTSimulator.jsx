import React, { useState } from 'react';
import axios from 'axios';
import { Cpu, ArrowDown, ArrowUp, Warehouse, Info } from 'lucide-react';

const IoTSimulator = ({ API_BASE, products }) => {
    const [loading, setLoading] = useState(false);
    const [lastTrigger, setLastTrigger] = useState(null);

    const triggerSensor = async (sku, change) => {
        setLoading(true);
        try {
            const res = await axios.post(`${API_BASE}/iot/sensor`, { sku, change });
            setLastTrigger({ sku, change, res: res.data });
        } catch (err) {
            console.error("IoT Gateway Error", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card animate-fade-in" style={{
            background: 'var(--bg-main)',
            border: '2px dashed var(--primary)',
            padding: '2rem'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ background: 'var(--primary)', color: 'white', padding: '0.75rem', borderRadius: '12px' }}>
                    <Cpu size={24} />
                </div>
                <div>
                    <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Smart Warehouse: IoT Sensor Hub</h3>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>Simulate real-time weight changes on your physical warehouse shelves.</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                {products.length === 0 && <p>No products detected for sensor pairing.</p>}
                {products.map(p => (
                    <div key={p.id} className="card" style={{ background: 'white', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <div style={{ fontWeight: 700 }}>{p.name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>SKU: {p.sku}</div>
                            </div>
                            <Warehouse size={18} color="var(--primary-light)" />
                        </div>

                        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem' }}>
                            <button
                                disabled={loading}
                                className="btn btn-secondary"
                                style={{ flex: 1, color: 'var(--danger)', borderColor: 'var(--danger)' }}
                                onClick={() => triggerSensor(p.sku, -1)}
                            >
                                <ArrowDown size={14} /> Lift Item
                            </button>
                            <button
                                disabled={loading}
                                className="btn btn-secondary"
                                style={{ flex: 1, color: 'var(--success)', borderColor: 'var(--success)' }}
                                onClick={() => triggerSensor(p.sku, 1)}
                            >
                                <ArrowUp size={14} /> Restock
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {lastTrigger && (
                <div className="animate-fade-in" style={{
                    marginTop: '2rem',
                    padding: '1rem',
                    background: 'rgba(59, 130, 246, 0.1)',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    fontSize: '0.85rem',
                    borderLeft: '4px solid var(--primary)'
                }}>
                    <Info size={16} color="var(--primary)" />
                    <div>
                        <strong>Sensor Event Logged:</strong> {lastTrigger.change > 0 ? 'Added' : 'Removed'} {Math.abs(lastTrigger.change)} unit(s) of <strong>{lastTrigger.sku}</strong> via industrial gateway.
                    </div>
                </div>
            )}
        </div>
    );
};

export default IoTSimulator;
