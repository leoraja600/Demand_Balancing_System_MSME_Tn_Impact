import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, AlertTriangle, Package, Warehouse, Droplet } from 'lucide-react';

const Inventory = ({ API_BASE, lastGlobalUpdate }) => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showWasteModal, setShowWasteModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [wasteData, setWasteData] = useState({ quantity: '', reason: 'Production Error' });
    const [error, setError] = useState(null);
    const [newProduct, setNewProduct] = useState({
        name: '', sku: '', category: 'Raw Materials',
        stock: 0, threshold: 25, unit_cost: 0, holding_cost: 0
    });
    useEffect(() => {
        fetchInventory();
    }, [lastGlobalUpdate]);

    const fetchInventory = async () => {
        try {
            const res = await axios.get(`${API_BASE}/inventory`);
            setItems(res.data);
            setLoading(false);
        } catch (e) {
            console.error(e);
            setLoading(false);
        }
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            const pRes = await axios.post(`${API_BASE}/products`, {
                name: newProduct.name,
                sku: newProduct.sku,
                category: newProduct.category,
                unit_cost: parseFloat(newProduct.unit_cost),
                holding_cost: parseFloat(newProduct.holding_cost),
                reorder_point: parseFloat(newProduct.threshold)
            });

            await axios.post(`${API_BASE}/inventory`, {
                product_id: pRes.data.id,
                current_stock: parseFloat(newProduct.stock),
                low_stock_threshold: parseFloat(newProduct.threshold)
            });

            setShowModal(false);
            setNewProduct({ name: '', sku: '', category: 'Raw Materials', stock: 0, threshold: 25, unit_cost: 0, holding_cost: 0 });
            fetchInventory();
        } catch (err) {
            const msg = err.response?.data?.detail || "Error adding product. Check if SKU is already in use.";
            alert(msg);
        }
    };

    const handleLogWaste = (product) => {
        setSelectedProduct(product);
        setShowWasteModal(true);
    };

    const submitWasteLog = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_BASE}/wastes`, {
                product_id: selectedProduct.product_id,
                quantity: parseFloat(wasteData.quantity),
                reason: wasteData.reason
            });
            setShowWasteModal(false);
            setWasteData({ quantity: '', reason: 'Production Error' });
            fetchInventory();
        } catch (err) {
            alert("Error logging waste.");
        }
    };

    return (
        <div className="card animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <div>
                    <h3 className="card-title"><Warehouse size={22} color="var(--primary)" /> Stock Inventory</h3>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Real-time material tracking and waste segregation audit.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <Plus size={18} /> Add New SKU
                </button>
            </div>

            {/* Product Add Modal */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '550px' }}>
                        <div className="card-title">Register New Stock Item</div>
                        <form onSubmit={handleAdd}>
                            <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label className="form-label">Item Name</label>
                                    <input placeholder="e.g. Steel Coil" required value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} />
                                </div>
                                <div>
                                    <label className="form-label">SKU #</label>
                                    <input placeholder="ST-1002" required value={newProduct.sku} onChange={e => setNewProduct({ ...newProduct, sku: e.target.value })} />
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Category</label>
                                <select value={newProduct.category} onChange={e => setNewProduct({ ...newProduct, category: e.target.value })}>
                                    <option>Raw Materials</option>
                                    <option>Work in Progress</option>
                                    <option>Finished Goods</option>
                                    <option>Packaging</option>
                                </select>
                            </div>
                            <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label className="form-label">Unit Cost (₹)</label>
                                    <input type="number" step="0.01" required value={newProduct.unit_cost} onChange={e => setNewProduct({ ...newProduct, unit_cost: e.target.value })} />
                                </div>
                                <div>
                                    <label className="form-label">Hold Cost/Day (₹)</label>
                                    <input type="number" step="0.001" required value={newProduct.holding_cost} onChange={e => setNewProduct({ ...newProduct, holding_cost: e.target.value })} />
                                </div>
                            </div>
                            <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label className="form-label">Initial Stock</label>
                                    <input type="number" required value={newProduct.stock} onChange={e => setNewProduct({ ...newProduct, stock: e.target.value })} />
                                </div>
                                <div>
                                    <label className="form-label">Safety Threshold</label>
                                    <input type="number" required value={newProduct.threshold} onChange={e => setNewProduct({ ...newProduct, threshold: e.target.value })} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Confirm Creation</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Waste Log Modal */}
            {showWasteModal && (
                <div className="modal-overlay">
                    <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '400px' }}>
                        <div className="card-title"><Droplet size={20} color="var(--danger)" /> Log Shrinkage: {selectedProduct?.product?.name}</div>
                        <form onSubmit={submitWasteLog}>
                            <div className="form-group">
                                <label className="form-label">Quantity Lost</label>
                                <input type="number" required value={wasteData.quantity} onChange={e => setWasteData({ ...wasteData, quantity: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Reason for Waste</label>
                                <select value={wasteData.reason} onChange={e => setWasteData({ ...wasteData, reason: e.target.value })}>
                                    <option>Production Defect</option>
                                    <option>Expired / Degraded</option>
                                    <option>Physical Damage</option>
                                    <option>Storage Issue</option>
                                    <option>Transit Damage</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowWasteModal(false)}>Back</button>
                                <button type="submit" className="btn" style={{ flex: 1, backgroundColor: 'var(--danger)', color: 'white' }}>Log Waste</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Specification</th>
                            <th>Cost Basis</th>
                            <th>Stock Level</th>
                            <th>Safety Margin</th>
                            <th>Health</th>
                            <th>Operation</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map(item => (
                            <tr key={item.id}>
                                <td>
                                    <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{item.product?.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.product?.category} • {item.product?.sku}</div>
                                </td>
                                <td>
                                    <div style={{ fontWeight: 600 }}>${item.product?.unit_cost?.toFixed(2)}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>H: ${item.product?.holding_cost?.toFixed(3)}</div>
                                </td>
                                <td>
                                    <div style={{ fontWeight: 800, fontSize: '1rem' }}>{item.current_stock} <span style={{ fontSize: '0.7rem', fontWeight: 500 }}>UNITS</span></div>
                                </td>
                                <td>{item.low_stock_threshold}</td>
                                <td>
                                    <span className={`badge ${item.current_stock < item.low_stock_threshold ? 'badge-danger' : 'badge-success'}`}>
                                        {item.current_stock < item.low_stock_threshold ? 'Critical' : 'Stable'}
                                    </span>
                                </td>
                                <td>
                                    <button className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '0.5rem 0.75rem' }} onClick={() => handleLogWaste(item)}>
                                        <AlertTriangle size={14} /> Log Waste
                                    </button>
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
                    display: flex; align-items: center; justify-content: center; z-index: 1000;
                }
            `}</style>
        </div>
    );
};

export default Inventory;
