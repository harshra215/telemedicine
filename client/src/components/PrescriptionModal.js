import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function PrescriptionModal({ appointment, onClose, onSaved }) {
  const { authFetch, addToast, user } = useApp();
  const isWriting = appointment.writing && user?.role === 'doctor';
  const [form, setForm] = useState({
    diagnosis: appointment.prescription?.diagnosis || '',
    medicines: appointment.prescription?.medicines || [{ name: '', dosage: '', duration: '' }],
    advice:    appointment.prescription?.advice    || '',
  });
  const [saving, setSaving] = useState(false);

  const addMed    = ()        => setForm({ ...form, medicines: [...form.medicines, { name: '', dosage: '', duration: '' }] });
  const removeMed = (i)       => setForm({ ...form, medicines: form.medicines.filter((_, idx) => idx !== i) });
  const updateMed = (i, f, v) => {
    const meds = [...form.medicines];
    meds[i] = { ...meds[i], [f]: v };
    setForm({ ...form, medicines: meds });
  };

  const save = async () => {
    if (!form.diagnosis) { addToast('Enter a diagnosis', 'warning'); return; }
    setSaving(true);
    try {
      await authFetch(`/appointments/${appointment.id}/prescription`, { method: 'POST', body: JSON.stringify(form) });
      addToast('Prescription saved!', 'success');
      onSaved();
    } catch (err) { addToast(err.message, 'error'); }
    finally { setSaving(false); }
  };

  const presc = appointment.prescription || form;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 580 }}>
        <div className="modal-header">
          <div>
            <div className="modal-title">{isWriting ? '✍ Write Prescription' : '📋 Prescription'}</div>
            <div className="modal-sub">{appointment.doctorName} → {appointment.patientName}</div>
          </div>
          <button className="btn btn-ghost btn-icon btn-icon-sm" onClick={onClose} style={{ fontSize: 16 }}>✕</button>
        </div>

        <div className="modal-body">
          {isWriting ? (
            <>
              <div className="form-group">
                <label className="form-label">Diagnosis *</label>
                <input className="form-input" placeholder="Primary diagnosis" value={form.diagnosis}
                  onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Medicines</label>
                {form.medicines.map((m, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr auto', gap: 8, marginBottom: 8 }}>
                    <input className="form-input" placeholder="Medicine name" value={m.name}     onChange={(e) => updateMed(i, 'name',     e.target.value)} />
                    <input className="form-input" placeholder="Dosage"        value={m.dosage}   onChange={(e) => updateMed(i, 'dosage',   e.target.value)} />
                    <input className="form-input" placeholder="Duration"      value={m.duration} onChange={(e) => updateMed(i, 'duration', e.target.value)} />
                    <button className="btn btn-danger btn-sm btn-icon" onClick={() => removeMed(i)} disabled={form.medicines.length === 1} style={{ width: 38, height: 38 }}>✕</button>
                  </div>
                ))}
                <button className="btn btn-ghost btn-sm" onClick={addMed} style={{ marginTop: 4 }}>+ Add Medicine</button>
              </div>
              <div className="form-group">
                <label className="form-label">Doctor's Advice</label>
                <textarea className="form-textarea" placeholder="Lifestyle advice, follow-up instructions…" value={form.advice}
                  onChange={(e) => setForm({ ...form, advice: e.target.value })} />
              </div>
            </>
          ) : (
            <div className="rx-card">
              {/* Header */}
              <div className="rx-header">
                <div style={{ width: 52, height: 52, background: 'linear-gradient(135deg,#6366f1,#4f46e5)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, flexShrink: 0 }}>💊</div>
                <div>
                  <div className="rx-title">Medical Prescription</div>
                  <div style={{ fontSize: 13, color: 'var(--gray-500)', marginTop: 3 }}>{appointment.doctorName} · {appointment.date}</div>
                </div>
                <div style={{ marginLeft: 'auto' }}>
                  <span className="badge badge-green">✓ Verified</span>
                </div>
              </div>

              {/* Diagnosis */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--gray-500)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Diagnosis</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--gray-900)', background: 'var(--gray-50)', padding: '10px 14px', borderRadius: 'var(--r)', border: '1px solid var(--gray-200)' }}>
                  {presc.diagnosis}
                </div>
              </div>

              {/* Medicines */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--gray-500)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Prescribed Medicines</div>
                {presc.medicines?.map((med, i) => (
                  <div key={i} className="rx-medicine-row">
                    <div className="rx-num">{i + 1}</div>
                    <div style={{ flex: 1 }}>
                      <div className="rx-med-name">{med.name}</div>
                      <div className="rx-med-details">{med.dosage} · {med.duration}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Advice */}
              {presc.advice && (
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 'var(--r-lg)', padding: '14px 18px' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#16a34a', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Doctor's Advice</div>
                  <div style={{ fontSize: 14, color: 'var(--gray-700)', lineHeight: 1.7 }}>{presc.advice}</div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
          {isWriting && (
            <button className="btn btn-secondary" onClick={save} disabled={saving}>
              {saving ? <><span className="spinner spinner-sm" /> Saving…</> : '💊 Save Prescription'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
