import { PlusIcon } from '@heroicons/react/24/outline';

export default function PageHeader({ title, onAdd, addLabel = 'Add', canAdd = true, subtitle }) {
  return (
    <div style={s.wrap}>
      <div>
        <h2 style={s.title}>{title}</h2>
        {subtitle && <p style={s.sub}>{subtitle}</p>}
      </div>
      {canAdd && (
        <button onClick={onAdd} style={s.btn}>
          <PlusIcon style={{ width: 15, height: 15 }} />
          {addLabel}
        </button>
      )}
    </div>
  );
}

const s = {
  wrap: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  title: { fontSize: 18, fontWeight: 800, color: '#1a1d2e', letterSpacing: '-0.3px' },
  sub: { fontSize: 12, color: '#9ca3af', marginTop: 3 },
  btn: { display: 'flex', alignItems: 'center', gap: 7, padding: '10px 18px', background: '#111827', color: '#fff', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' },
};

