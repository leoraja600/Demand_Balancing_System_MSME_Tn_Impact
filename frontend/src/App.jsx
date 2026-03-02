import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart3,
  Package,
  ShoppingCart,
  Truck,
  Users,
  AlertTriangle,
  Settings,
  Bell,
  LayoutDashboard,
  Factory,
  CheckCircle2,
  Info,
  MessageSquare,
  CreditCard,
  Globe
} from 'lucide-react';
import axios from 'axios';

// Components
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Orders from './components/Orders';
import Suppliers from './components/Suppliers';
import Production from './components/Production';
import SettingsView from './components/Settings';
import Purchases from './components/Purchases';
import Marketplace from './components/Marketplace';
import WhatsappSim from './components/WhatsappSim';
import Login from './components/Login';
import IoTSimulator from './components/IoTSimulator';
import { Cpu } from 'lucide-react';

const API_BASE = "http://localhost:8000";

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [alerts, setAlerts] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showWhatsapp, setShowWhatsapp] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const [lastGlobalUpdate, setLastGlobalUpdate] = useState(Date.now());

  // Configure global axios interceptor for JWT
  useEffect(() => {
    const interceptor = axios.interceptors.request.use(config => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
    return () => axios.interceptors.request.eject(interceptor);
  }, []);

  const addNotification = (msg, type = 'info', source = 'system') => {
    const id = Date.now();
    setNotifications(prev => [{ id, msg, type, source }, ...prev].slice(0, 5));
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 6000);
  };

  const fetchData = useCallback(async (prodId) => {
    try {
      const prodRes = await axios.get(`${API_BASE}/products`);
      setProducts(prodRes.data);

      const currentId = prodId || selectedProductId || prodRes.data[0]?.id;
      const exists = prodRes.data.some(p => p.id === currentId);

      if (!exists && prodRes.data.length > 0) {
        setSelectedProductId(prodRes.data[0].id);
      } else if (currentId && !selectedProductId) {
        setSelectedProductId(currentId);
      }

      if (currentId && exists) {
        const res = await axios.get(`${API_BASE}/engine/balance/${currentId}`);
        setAlerts(res.data.alerts || []);
        setLastGlobalUpdate(Date.now());
      }
    } catch (err) {
      console.error("Data fetch failed", err);
    }
  }, [selectedProductId, API_BASE]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated, fetchData]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const socket = new WebSocket('ws://localhost:8000/ws');
    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const source = data.payload?.source === 'whatsapp' ? 'whatsapp' : 'system';

        switch (data.type) {
          case 'SYSTEM_BALANCING_UPDATE':
            const { source, context, product_id, new_state } = data.payload;
            addNotification(
              `${context || 'System Update'}: Product ${product_id}`,
              new_state.risk_level === 'critical' ? 'warning' : 'info',
              source
            );
            // If the user is currently looking at this product on the dashboard, 
            // the dashboard itself will re-render if we trigger a global fetch
            fetchData();
            break;
          default:
            fetchData();
        }
      } catch (e) {
        console.warn("Non-JSON WS Message:", event.data);
      }
    };

    return () => socket.close();
  }, [fetchData]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'purchases', label: 'Purchases', icon: CreditCard },
    { id: 'marketplace', label: 'Marketplace', icon: Globe },
    { id: 'production', label: 'Production', icon: Factory },
    { id: 'suppliers', label: 'Suppliers', icon: Truck },
    { id: 'sensors', label: 'IoT Sensors', icon: Cpu },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  if (!isAuthenticated) return <Login API_BASE={API_BASE} onLoginSuccess={() => setIsAuthenticated(true)} />;

  return (
    <div className="app-container">
      {/* Notifications Portal */}
      <div style={{
        position: 'fixed',
        top: 20,
        right: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        zIndex: 1001,
        maxWidth: '320px'
      }}>
        {notifications.map(n => (
          <div key={n.id} className="card animate-fade-in" style={{
            padding: '1rem',
            borderLeft: `5px solid ${n.source === 'whatsapp' ? '#25D366' : `var(--${n.type})`}`,
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            background: 'white',
            boxShadow: '0 10px 30px rgba(0,0,0,0.12)'
          }}>
            {n.source === 'whatsapp' ? (
              <div style={{ background: '#25D366', padding: '6px', borderRadius: '8px', color: 'white' }}>
                <MessageSquare size={16} />
              </div>
            ) : (
              n.type === 'success' ? <CheckCircle2 size={18} color="var(--success)" /> : <Info size={18} color={`var(--${n.type})`} />
            )}
            <div>
              <span style={{ fontSize: '0.875rem', fontWeight: 700, display: 'block' }}>
                {n.source === 'whatsapp' ? 'WhatsApp Remote Update' : n.source === 'iot' ? 'IoT Sensor Event' : 'System Alert'}
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{n.msg}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <BarChart3 size={32} />
          <span>BalanceEngine</span>
        </div>

        <nav>
          {navItems.map(item => (
            <button
              key={item.id}
              className={`nav-link ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
              style={{ background: 'none', border: 'none', width: '100%', cursor: 'pointer', textAlign: 'left' }}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div style={{ marginTop: 'auto' }}>
          {/* Settings moved to main nav items for consistency */}
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <h1>{navItems.find(i => i.id === activeTab)?.label}</h1>

            {activeTab === 'dashboard' && (
              <select
                value={selectedProductId || ''}
                onChange={(e) => setSelectedProductId(parseInt(e.target.value))}
                style={{
                  width: 'auto',
                  padding: '0.5rem 1rem',
                  fontWeight: 600,
                  borderRadius: '12px'
                }}
              >
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => addNotification("Monitoring Active", "info")}>
              <Bell size={24} color="var(--text-muted)" />
              {alerts.length > 0 && (
                <span style={{
                  position: 'absolute',
                  top: -2,
                  right: -2,
                  background: 'var(--danger)',
                  color: 'white',
                  borderRadius: '50%',
                  width: 16,
                  height: 16,
                  fontSize: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  border: '2px solid white'
                }}>
                  {alerts.length}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: '12px',
                background: 'linear-gradient(135deg, var(--primary), var(--info))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}>
                <Users size={20} />
              </div>
              <div className="user-info">
                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>Admin Portal</div>
                <div
                  onClick={() => {
                    localStorage.removeItem('token');
                    window.location.reload();
                  }}
                  style={{ color: 'var(--danger)', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 700 }}
                >
                  Log Out
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="animate-fade-in content-area">
          {activeTab === 'dashboard' && <Dashboard API_BASE={API_BASE} selectedProductId={selectedProductId} lastGlobalUpdate={lastGlobalUpdate} />}
          {activeTab === 'inventory' && <Inventory API_BASE={API_BASE} lastGlobalUpdate={lastGlobalUpdate} />}
          {activeTab === 'orders' && <Orders API_BASE={API_BASE} lastGlobalUpdate={lastGlobalUpdate} />}
          {activeTab === 'purchases' && <Purchases API_BASE={API_BASE} lastGlobalUpdate={lastGlobalUpdate} />}
          {activeTab === 'marketplace' && <Marketplace />}
          {activeTab === 'production' && <Production API_BASE={API_BASE} lastGlobalUpdate={lastGlobalUpdate} />}
          {activeTab === 'suppliers' && <Suppliers API_BASE={API_BASE} lastGlobalUpdate={lastGlobalUpdate} />}
          {activeTab === 'sensors' && <IoTSimulator API_BASE={API_BASE} products={products} />}
          {activeTab === 'settings' && <SettingsView API_BASE={API_BASE} />}
        </div>
      </main>

      {/* WhatsApp Simulator Toggle */}
      {!showWhatsapp && (
        <button
          onClick={() => setShowWhatsapp(true)}
          style={{
            position: 'fixed', bottom: '30px', right: '30px',
            width: '60px', height: '60px', borderRadius: '50%',
            background: '#25D366', color: 'white', border: 'none',
            boxShadow: '0 8px 16px rgba(37, 211, 102, 0.4)',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1999
          }}>
          <MessageSquare size={30} />
        </button>
      )}

      {showWhatsapp && <WhatsappSim API_BASE={API_BASE} onClose={() => setShowWhatsapp(false)} />}
    </div>
  );
}

export default App;
