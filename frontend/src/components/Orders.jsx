import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Clock, CheckCircle, ShoppingBag, Hash, Calendar } from 'lucide-react';

const Orders = ({ API_BASE, lastGlobalUpdate }) => {
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [newOrder, setNewOrder] = useState({ product_id: '', quantity: 0, priority: 'normal', unit_price: 0 });

    useEffect(() => {
        fetchOrders();
        fetchProducts();
    }, [lastGlobalUpdate]);

    const fetchOrders = async () => {
        try {
            const res = await axios.get(`${API_BASE}/orders`);
            setOrders(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    const fetchProducts = async () => {
        try {
            const res = await axios.get(`${API_BASE}/products`);
            setProducts(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    const handleAddOrder = async (e) => {
        e.preventDefault();
        if (!newOrder.product_id) {
            alert("Please select a product SKU.");
            return;
        }
        try {
            await axios.post(`${API_BASE}/orders`, {
                product_id: parseInt(newOrder.product_id),
                quantity: parseFloat(newOrder.quantity),
                priority: newOrder.priority,
                unit_price: parseFloat(newOrder.unit_price)
            });
            setShowModal(false);
            setNewOrder({ product_id: '', quantity: 0, priority: 'normal', unit_price: 0 });
            fetchOrders();
        } catch (err) {
            const msg = err.response?.data?.detail || "System rejected order creation. Ensure quantities are numeric.";
            alert(`Error: ${msg}`);
        }
    };

    const fulfillOrder = async (id) => {
        try {
            await axios.patch(`${API_BASE}/orders/${id}/fulfill`);
            fetchOrders();
            alert("Order Fulfilling... Inventory dispatched.");
        } catch (err) {
            alert(err.response?.data?.detail || "Error fulfilling order.");
        }
    };

    return (
        <div className="card animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <div>
                    <h3 className="card-title"><ShoppingBag size={22} color="var(--primary)" /> Demand Pipeline</h3>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Manage incoming client requests and production priorities.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <Plus size={18} /> New Shipment Order
                </button>
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '450px' }}>
                        <div className="card-title">Register Client Order</div>
                        <form onSubmit={handleAddOrder}>
                            <div className="form-group">
                                <label className="form-label">Select Product SKU</label>
                                <select
                                    required
                                    value={newOrder.product_id}
                                    onChange={e => setNewOrder({ ...newOrder, product_id: e.target.value })}
                                >
                                    <option value="">Choose item...</option>
                                    {products.map(p => (
                                        <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label className="form-label">Order Quantity</label>
                                    <input
                                        type="number"
                                        required
                                        value={newOrder.quantity}
                                        onChange={e => setNewOrder({ ...newOrder, quantity: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Unit Price (₹)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        value={newOrder.unit_price}
                                        onChange={e => setNewOrder({ ...newOrder, unit_price: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Fulfillment Priority</label>
                                <select
                                    value={newOrder.priority}
                                    onChange={e => setNewOrder({ ...newOrder, priority: e.target.value })}
                                >
                                    <option value="normal">Standard (Normal)</option>
                                    <option value="urgent">Express (Urgent)</option>
                                    <option value="bulk">Wholesale (Bulk)</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Confirm Order</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Order Reference</th>
                            <th>Total Volume</th>
                            <th>Financial Value</th>
                            <th>Status</th>
                            <th>Lead Priority</th>
                            <th>ETA / Due</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <tr key={order.id}>
                                <td>
                                    <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{order.product?.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                        <Hash size={12} /> ORD-77{order.id.toString().padStart(3, '0')}
                                    </div>
                                </td>
                                <td>
                                    <div style={{ fontWeight: 600 }}>{order.quantity} Units</div>
                                </td>
                                <td>
                                    <div style={{ fontWeight: 700, color: 'var(--primary)' }}>${(order.quantity * order.unit_price).toLocaleString()}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>@ ${order.unit_price}/u</div>
                                </td>
                                <td>
                                    <span className={`badge ${order.status === 'pending' ? 'badge-warning' : 'badge-success'}`}>
                                        {order.status}
                                    </span>
                                </td>
                                <td>
                                    <div style={{
                                        color: order.priority === 'urgent' ? 'var(--danger)' : 'var(--text-muted)',
                                        fontWeight: 700,
                                        fontSize: '0.75rem',
                                        textTransform: 'uppercase'
                                    }}>
                                        {order.priority}
                                    </div>
                                </td>
                                <td>
                                    {order.status === 'pending' ? (
                                        <button
                                            className="btn btn-primary"
                                            style={{ padding: '0.4rem 0.6rem', fontSize: '0.75rem', borderRadius: '8px' }}
                                            onClick={() => fulfillOrder(order.id)}
                                        >
                                            Dispatch Order
                                        </button>
                                    ) : (
                                        <div style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                                            <CheckCircle size={16} /> FULFILLED
                                        </div>
                                    )}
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

export default Orders;
