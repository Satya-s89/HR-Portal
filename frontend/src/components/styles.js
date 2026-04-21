export const formStyles = {
  field: { marginBottom: 16 },
  label: { display: 'block', fontSize: 11, fontWeight: 700, color: '#6b7280', marginBottom: 7, letterSpacing: '0.4px', textTransform: 'uppercase' },
  input: {
    display: 'block', width: '100%', padding: '11px 14px',
    border: '1.5px solid #eaecf0', borderRadius: 10,
    fontSize: 13.5, color: '#1a1d2e', background: '#fff',
    boxSizing: 'border-box', fontFamily: 'Inter, sans-serif',
  },
  submitBtn: {
    width: '100%', padding: '13px',
    background: '#111827',
    color: '#fff', border: 'none', borderRadius: 10,
    fontSize: 14, fontWeight: 700, cursor: 'pointer', marginTop: 8,
    boxShadow: '0 4px 14px rgba(0,0,0,0.2)',
    fontFamily: 'Inter, sans-serif',
  },
  row2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
};

export const tableStyles = {
  wrap: { background: '#fff', borderRadius: 16, border: '1px solid #f0f0f5', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' },
  thead: { padding: '10px 22px', background: '#fafafa', fontSize: 11, fontWeight: 700, color: '#9ca3af', letterSpacing: '0.6px', textTransform: 'uppercase', borderBottom: '1px solid #f0f0f5', display: 'grid', alignItems: 'center' },
  row: { padding: '13px 22px', borderBottom: '1px solid #f9f9fb', fontSize: 13.5, alignItems: 'center', display: 'grid', transition: 'background 0.1s' },
  empty: { padding: '48px 24px', textAlign: 'center', color: '#9ca3af', fontSize: 13 },
  badge: { padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, display: 'inline-block' },
  empCell: { display: 'flex', alignItems: 'center', gap: 10, fontWeight: 500 },
  avatar: { width: 32, height: 32, borderRadius: 9, background: '#111827', color: '#fff', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
};

