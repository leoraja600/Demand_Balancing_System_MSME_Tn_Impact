import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Mail, Phone, Calendar, IndianRupee, Award, Plus, Truck, Star, X } from 'lucide-react';

const Suppliers = ({ API_BASE, lastGlobalUpdate }) => {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [products, setProducts] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [newSupplier, setNewSupplier] = useState({
        name: '', contact: '', product_id: '', lead_time_days: 3, cost_per_unit: 0, reliability: 0.9
    });

    useEffect(() => {
        fetchSuppliers();
        fetchProducts();
    }, [lastGlobalUpdate]);

    const fetchSuppliers = async () => {
        try {
            const res = await axios.get(`${API_BASE}/suppliers`);
            setSuppliers(res.data);
            setLoading(false);
        } catch (e) {
            console.error(e);
            setLoading(false);
        }
    };

    const fetchProducts = async () => {
        try {
            const res = await axios.get(`${API_BASE}/products`);
            setProducts(res.data);
        } catch (e) { console.error(e); }
    };

    const handleAddSupplier = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_BASE}/suppliers`, {
                ...newSupplier,
                product_id: parseInt(newSupplier.product_id),
                lead_time_days: parseInt(newSupplier.lead_time_days),
                cost_per_unit: parseFloat(newSupplier.cost_per_unit),
                reliability: parseFloat(newSupplier.reliability)
            });
            setShowModal(false);
            setNewSupplier({ name: '', contact: '', product_id: '', lead_time_days: 3, cost_per_unit: 0, reliability: 0.9 });
            fetchSuppliers();
        } catch (err) { alert("Error adding supplier."); }
    };

    if (loading) return (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
            <div className="animate-pulse">Loading Partner Network...</div>
        </div>
    );

    return (
        <div className="card animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <div>
                    <h3 className="card-title"><Truck size={22} color="var(--primary)" /> Procurement Network</h3>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Reliability-based supplier management for lean MSME supply chains.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={18} /> Add Strategic Partner</button>
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '500px' }}>
                        <div className="card-title" style={{ display: 'flex', justifyContent: 'space-between' }}>
                            Update Supplier Registry
                            <X size={20} style={{ cursor: 'pointer' }} onClick={() => setShowModal(false)} />
                        </div>
                        <form onSubmit={handleAddSupplier}>
                            <div className="form-group">
                                <label className="form-label">Vendor Name</label>
                                <input required value={newSupplier.name} onChange={e => setNewSupplier({ ...newSupplier, name: e.target.value })} placeholder="e.g. Global Logistics" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Primary Contact (Email/Phone)</label>
                                <input required value={newSupplier.contact} onChange={e => setNewSupplier({ ...newSupplier, contact: e.target.value })} placeholder="contact@provider.com" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Associated Product</label>
                                <select required value={newSupplier.product_id} onChange={e => setNewSupplier({ ...newSupplier, product_id: e.target.value })}>
                                    <option value="">Select SKU...</option>
                                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label className="form-label">Lead Time (Days)</label>
                                    <input type="number" required value={newSupplier.lead_time_days} onChange={e => setNewSupplier({ ...newSupplier, lead_time_days: e.target.value })} />
                                </div>
                                <div>
                                    <label className="form-label">Unit Cost Basis ($)</label>
                                    <input type="number" step="0.01" required value={newSupplier.cost_per_unit} onChange={e => setNewSupplier({ ...newSupplier, cost_per_unit: e.target.value })} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Register Partner</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem' }}>
                {suppliers.map((s, idx) => (
                    <div key={idx} className="card" style={{ padding: '1.5rem', border: '1px solid var(--border)', background: '#ffffff', position: 'relative' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: '1.125rem', color: 'var(--text-main)' }}>{s.name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>ID: SUP-99{s.id}</div>
                            </div>
                            <span className={`badge ${s.reliability > 0.9 ? 'badge-success' : 'badge-warning'}`}>
                                {(s.reliability * 100).toFixed(0)}% Reliability
                            </span>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div style={{ background: 'var(--bg-main)', padding: '0.75rem', borderRadius: '12px' }}>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Avg. Lead Time</div>
                                <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem' }}>
                                    <Calendar size={14} color="var(--primary)" /> {s.lead_time_days} Days
                                </div>
                            </div>
                            <div style={{ background: 'var(--bg-main)', padding: '0.75rem', borderRadius: '12px' }}>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Unit Rate</div>
                                <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem' }}>
                                    <IndianRupee size={14} color="var(--success)" /> ₹{s.cost_per_unit?.toFixed(2)}
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)' }}>
                                <div style={{ width: 32, height: 32, borderRadius: '8px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Mail size={16} />
                                </div>
                                {s.contact}
                            </div>
                        </div>

                        <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Star size={16} fill={s.reliability > 0.9 ? "#fbbf24" : "none"} color="#fbbf24" />
                                <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>{s.product?.category || 'General'} Specialist</span>
                            </div>
                            <button className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '0.5rem 1rem' }}>Create PO</button>
                        </div>
                    </div>
                ))}
            </div>
            {suppliers.length === 0 && (
                <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
                    <Truck size={48} color="var(--border)" style={{ marginBottom: '1rem' }} />
                    <div style={{ fontWeight: 600, color: 'var(--text-muted)' }}>No Active Suppliers in Directory</div>
                </div>
            )}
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

export default Suppliers;
