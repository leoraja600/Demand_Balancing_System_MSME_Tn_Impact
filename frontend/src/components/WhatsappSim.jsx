import React, { useState } from 'react';
import axios from 'axios';
import { Send, MessageSquare, Bot, User, X } from 'lucide-react';

const WhatsappSim = ({ API_BASE, onClose }) => {
    const [message, setMessage] = useState('');
    const [chat, setChat] = useState([
        { role: 'system', text: 'MSME WhatsApp Assistant Online. Try: "Order 50 Eco Notebooks", "Log 5 waste for notebook" or "Set capacity to 1000"' }
    ]);
    const [loading, setLoading] = useState(false);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!message.trim()) return;

        const userMsg = message;
        setMessage('');
        setChat(prev => [...prev, { role: 'user', text: userMsg }]);
        setLoading(true);

        try {
            const res = await axios.post(`${API_BASE}/whatsapp`, { message: userMsg });
            setChat(prev => [...prev, { role: 'assistant', text: res.data.response }]);
        } catch (err) {
            setChat(prev => [...prev, { role: 'assistant', text: "Error connecting to WhatsApp Gateway." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card animate-fade-in" style={{
            position: 'fixed', bottom: '20px', right: '20px', width: '380px', height: '550px',
            zIndex: 2000, display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden',
            boxShadow: '0 20px 50px rgba(0,0,0,0.2)', border: '1px solid var(--border)'
        }}>
            <div style={{
                background: '#075e54', color: 'white', padding: '1rem',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#128c7e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Bot size={24} />
                    </div>
                    <div>
                        <div style={{ fontWeight: 700 }}>WhatsApp MSME</div>
                        <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>Online Business Bot</div>
                    </div>
                </div>
                <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
                    <X size={20} />
                </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', background: '#e5ddd5' }}>
                {chat.map((msg, i) => (
                    <div key={i} style={{
                        alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                        maxWidth: '85%', padding: '0.75rem 1rem', borderRadius: '12px',
                        background: msg.role === 'user' ? '#dcf8c6' : 'white',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                        fontSize: '0.9rem', position: 'relative'
                    }}>
                        {msg.text}
                        <div style={{ fontSize: '0.65rem', color: '#999', textAlign: 'right', marginTop: '4px' }}>
                            {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                    </div>
                ))}
                {loading && (
                    <div style={{ alignSelf: 'flex-start', background: 'white', padding: '0.5rem 1rem', borderRadius: '12px', fontSize: '0.8rem' }}>
                        Typing...
                    </div>
                )}
            </div>

            <form onSubmit={handleSend} style={{ padding: '1rem', background: '#f0f0f0', display: 'flex', gap: '0.5rem' }}>
                <input
                    placeholder="Type a command..."
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    style={{ flex: 1, border: 'none', borderRadius: '25px', padding: '0.75rem 1.25rem', outline: 'none' }}
                />
                <button type="submit" style={{
                    width: 45, height: 45, borderRadius: '50%', background: '#075e54',
                    color: 'white', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                }}>
                    <Send size={20} />
                </button>
            </form>
        </div>
    );
};

export default WhatsappSim;
