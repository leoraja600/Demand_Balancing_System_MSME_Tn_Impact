import React from 'react';
import {
    ShoppingBag,
    ExternalLink,
    ArrowUpRight,
    Search,
    Package,
    Globe,
    Zap,
    Briefcase
} from 'lucide-react';

const Marketplace = () => {
    const markets = [
        {
            name: 'Amazon Business',
            link: 'https://business.amazon.com',
            description: 'Massive selection of raw materials and office equipment with bulk pricing.',
            icon: '📦',
            color: '#FF9900'
        },
        {
            name: 'Alibaba.com',
            link: 'https://www.alibaba.com',
            description: 'Global wholesale trade for manufacturers and raw material sourcing.',
            icon: '🌏',
            color: '#FF6600'
        },
        {
            name: 'IndiaMART',
            link: 'https://www.indiamart.com',
            description: 'B2B marketplace for MSMEs to find local manufacturers and vendors.',
            icon: '🏢',
            color: '#5e0324'
        },
        {
            name: 'TME.eu',
            link: 'https://www.tme.eu',
            description: 'Electronic components and automated manufacturing parts sourcing.',
            icon: '🔌',
            color: '#004fac'
        },
        {
            name: 'Grainger',
            link: 'https://www.grainger.com',
            description: 'MRO (Maintenance, Repair, and Operations) supplies for industrial use.',
            icon: '🛠️',
            color: '#cc0000'
        },
        {
            name: 'Uline',
            link: 'https://www.uline.com',
            description: 'Shipping supplies, lockers, and industrial equipment specialized for warehouses.',
            icon: '🚛',
            color: '#004a99'
        }
    ];

    const openLink = (url) => {
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    return (
        <div className="animate-fade-in">
            <div style={{ marginBottom: '3rem' }}>
                <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Globe size={24} color="var(--primary)" /> Smart Sourcing Hub
                </h3>
                <p style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>
                    Access global supply networks directly from your dashboard. These partners are integrated into our lead-time balancing logic.
                </p>
            </div>

            <div className="card" style={{
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                border: '1px solid var(--border)',
                padding: '2rem',
                marginBottom: '3rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ background: 'var(--primary)', color: 'white', padding: '1rem', borderRadius: '16px', boxShadow: '0 8px 16px rgba(59, 130, 246, 0.2)' }}>
                        <Search size={24} />
                    </div>
                    <div>
                        <div style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--text-main)' }}>Price Comparison Active</div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Engine is currently monitoring 12 external SKU price points for drift detection.</div>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <span className="badge badge-success">Optimized</span>
                    <span className="badge badge-info">Real-time</span>
                </div>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '2.5rem'
            }}>
                {markets.map((m, idx) => (
                    <div
                        key={idx}
                        className="card"
                        onClick={() => openLink(m.link)}
                        style={{
                            padding: '2rem',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                            border: '1px solid var(--border)',
                            background: '#ffffff',
                            position: 'relative',
                            overflow: 'hidden'
                        }}
                    >
                        <div style={{
                            position: 'absolute',
                            top: '-20px',
                            right: '-20px',
                            fontSize: '5rem',
                            opacity: 0.05,
                            pointerEvents: 'none'
                        }}>
                            {m.icon}
                        </div>

                        <div style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>{m.icon}</div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h4 style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--text-main)' }}>{m.name}</h4>
                            <ArrowUpRight size={20} color="var(--text-muted)" />
                        </div>

                        <p style={{
                            fontSize: '0.9rem',
                            color: 'var(--text-muted)',
                            lineHeight: 1.6,
                            marginBottom: '2rem'
                        }}>
                            {m.description}
                        </p>

                        <div style={{
                            padding: '0.75rem',
                            borderRadius: '12px',
                            background: `${m.color}15`,
                            color: m.color,
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            textAlign: 'center',
                            border: `1px solid ${m.color}30`
                        }}>
                            Check Availability →
                        </div>
                    </div>
                ))}
            </div>

            <div style={{ marginTop: '4rem', textAlign: 'center', padding: '3rem', background: 'var(--bg-main)', borderRadius: '24px' }}>
                <Zap size={32} color="var(--warning)" style={{ marginBottom: '1rem' }} />
                <h4 style={{ fontWeight: 800, color: 'var(--text-main)' }}>Market API Integration</h4>
                <p style={{ maxWidth: '600px', margin: '1rem auto', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    Are you a vendor? Use our MSME-Connect API to link your live inventory levels directly to this dashboard for automated procurement.
                </p>
                <button className="btn btn-secondary">Get API Credentials</button>
            </div>

            <style jsx>{`
                .card:hover {
                    transform: translateY(-8px);
                    box-shadow: 0 20px 40px rgba(0,0,0,0.08);
                    border-color: var(--primary-light);
                }
            `}</style>
        </div>
    );
};

export default Marketplace;
