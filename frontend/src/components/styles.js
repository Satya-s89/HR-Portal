export const formStyles = {
  field: { marginBottom: 16 },
  label: { display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6, letterSpacing: '0.3px', textTransform: 'uppercase' },
  input: {
    display: 'block', width: '100%', padding: '11px 14px',
    border: '1.5px solid #e2e8f0', borderRadius: 10,
    fontSize: 14, color: '#0f172a', background: '#fff',
    boxSizing: 'border-box', fontFamily: 'Inter, sans-serif',
  },
  submitBtn: {
    width: '100%', padding: '13px',
    background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
    color: '#fff', border: 'none', borderRadius: 10,
    fontSize: 14, fontWeight: 700, cursor: 'pointer', marginTop: 8,
    boxShadow: '0 4px 12px rgba(99,102,241,0.3)',
  },
  row2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
};

export const tableStyles = {
  wrap: { background: '#fff', borderRadius: 14, border: '1px solid #f1f5f9', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
  thead: { padding: '10px 24px', background: '#f8fafc', fontSize: 11, fontWeight: 700, color: '#94a3b8', letterSpacing: '0.6px', textTransform: 'uppercase', borderBottom: '1px solid #f1f5f9', display: 'grid', alignItems: 'center' },
  row: { padding: '14px 24px', borderBottom: '1px solid #f8fafc', fontSize: 14, alignItems: 'center', display: 'grid', transition: 'background 0.1s' },
  empty: { padding: '48px 24px', textAlign: 'center', color: '#94a3b8', fontSize: 14 },
  badge: { padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, letterSpacing: '0.3px', display: 'inline-block' },
  empCell: { display: 'flex', alignItems: 'center', gap: 10, fontWeight: 500 },
  avatar: { width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
};
