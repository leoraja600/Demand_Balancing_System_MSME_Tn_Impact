import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    CreditCard,
    Plus,
    ExternalLink,
    ArrowUpRight,
    Clock,
    CheckCircle,
    FileText,
    TrendingUp,
    MoreVertical
} from 'lucide-react';

const Purchases = ({ API_BASE, lastGlobalUpdate }) => {
    const [purchases, setPurchases] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [products, setProducts] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);

    const [newPO, setNewPO] = useState({
        supplier_id: '',
        product_id: '',
        quantity: 0,
        unit_price: 0,
        status: 'Draft'
    });

    useEffect(() => {
        fetchData();
    }, [lastGlobalUpdate]);

    const fetchData = async () => {
        try {
            const [sRes, pRes, poRes] = await Promise.all([
                axios.get(`${API_BASE}/suppliers`),
                axios.get(`${API_BASE}/products`),
                axios.get(`${API_BASE}/purchases`)
            ]);
            setSuppliers(sRes.data);
            setProducts(pRes.data);
            setPurchases(poRes.data);
            setLoading(false);
        } catch (e) {
            console.error(e);
            setLoading(false);
        }
    };

    const handleCreatePO = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_BASE}/purchases`, {
                supplier_id: parseInt(newPO.supplier_id),
                product_id: parseInt(newPO.product_id),
                quantity: parseFloat(newPO.quantity),
                unit_price: parseFloat(newPO.unit_price)
            });
            setShowModal(false);
            fetchData();
        } catch (err) {
            alert("Error creating purchase order.");
        }
    };

    const markAsDelivered = async (id) => {
        try {
            await axios.patch(`${API_BASE}/purchases/${id}/deliver`);
            fetchData();
        } catch (err) {
            alert("Error receiving shipment.");
        }
    };

    return (
        <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <div>
                    <h3 className="card-title"><CreditCard size={22} color="var(--primary)" /> Procurement Portal</h3>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Issue purchase orders and track external supply flows.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <Plus size={18} /> New Purchase Order
                </button>
            </div>

            <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                <div className="card">
                    <div className="stat-label">Total Outflow</div>
                    <div className="stat-value">$12,450</div>
                    <div className="stat-change" style={{ color: 'var(--danger)' }}>
                        <ArrowUpRight size={14} /> 12% from last month
                    </div>
                </div>
                <div className="card">
                    <div className="stat-label">Active POs</div>
                    <div className="stat-value">8</div>
                    <div className="stat-change" style={{ color: 'var(--success)' }}>
                        <Clock size={14} /> 3 arriving today
                    </div>
                </div>
                <div className="card">
                    <div className="stat-label">Savings Realized</div>
                    <div className="stat-value" style={{ color: 'var(--success)' }}>$2,100</div>
                    <div className="stat-change">Bulk order optimizations</div>
                </div>
            </div>

            <div className="card">
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>PO Number</th>
                                <th>Supplier / Origin</th>
                                <th>Asset Details</th>
                                <th>Commitment</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {purchases.map(po => (
                                <tr key={po.id}>
                                    <td>
                                        <div style={{ fontWeight: 700 }}>#PO-24-{po.id.toString().padStart(4, '0')}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Date: {po.order_date.split('T')[0]}</div>
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{po.supplier?.name || `ID: ${po.supplier_id}`}</div>
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{po.product?.name || `ID: ${po.product_id}`}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Qty: {po.quantity} units</div>
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>₹{(po.quantity * po.unit_price).toLocaleString()}</div>
                                    </td>
                                    <td>
                                        <span className={`badge ${po.status === 'delivered' ? 'badge-success' :
                                            po.status === 'sent' ? 'badge-info' : 'badge-warning'
                                            }`}>
                                            {po.status}
                                        </span>
                                    </td>
                                    <td>
                                        {po.status !== 'delivered' ? (
                                            <button
                                                className="btn btn-primary"
                                                style={{ padding: '0.4rem 0.6rem', fontSize: '0.75rem', borderRadius: '8px' }}
                                                onClick={() => markAsDelivered(po.id)}
                                            >
                                                Inventory Received
                                            </button>
                                        ) : (
                                            <div style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                <CheckCircle size={14} /> Stock In
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '500px' }}>
                        <div className="card-title">Generate Purchase Order</div>
                        <form onSubmit={handleCreatePO}>
                            <div className="form-group">
                                <label className="form-label">Select Vendor</label>
                                <select required value={newPO.supplier_id} onChange={e => setNewPO({ ...newPO, supplier_id: e.target.value })}>
                                    <option value="">Select supplier...</option>
                                    {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Item to Procure</label>
                                <select required value={newPO.product_id} onChange={e => setNewPO({ ...newPO, product_id: e.target.value })}>
                                    <option value="">Select item...</option>
                                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label className="form-label">Target Quantity</label>
                                    <input type="number" required value={newPO.quantity} onChange={e => setNewPO({ ...newPO, quantity: e.target.value })} />
                                </div>
                                <div>
                                    <label className="form-label">Negociated Unit Rate ($)</label>
                                    <input type="number" step="0.01" required value={newPO.unit_price} onChange={e => setNewPO({ ...newPO, unit_price: e.target.value })} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Confirm Purchase</button>
                            </div>
                        </form>
                    </div>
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

export default Purchases;
