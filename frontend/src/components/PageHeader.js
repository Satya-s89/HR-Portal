export default function PageHeader({ title, onAdd, addLabel = '+ Add', canAdd = true, subtitle }) {
  return (
    <div style={s.header}>
      <div>
        <h2 style={s.title}>{title}</h2>
        {subtitle && <p style={s.subtitle}>{subtitle}</p>}
      </div>
      {canAdd && (
        <button onClick={onAdd} style={s.btn}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
            <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
          </svg>
          {addLabel}
        </button>
      )}
    </div>
  );
}

const s = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { fontSize: 20, fontWeight: 700, color: '#0f172a', letterSpacing: '-0.3px' },
  subtitle: { fontSize: 13, color: '#64748b', marginTop: 3 },
  btn: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '10px 18px', background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
    color: '#fff', border: 'none', borderRadius: 10,
    fontSize: 13.5, fontWeight: 600, cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(99,102,241,0.35)',
  },
};
