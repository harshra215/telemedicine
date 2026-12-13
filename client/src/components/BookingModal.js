import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const AC = ['#6c63ff','#059669','#9333ea','#dc2626','#d97706','#0891b2'];
function ac(n){let h=0;for(const c of(n||''))h=c.charCodeAt(0)+h*31;return AC[Math.abs(h)%AC.length];}

export default function BookingModal({ doctor, onClose, onBooked }) {
  const { authFetch, addToast } = useApp();
  const [slots,   setSlots]   = useState([]);
  const [day,     setDay]     = useState(0);
  const [time,    setTime]    = useState('');
  const [type,    setType]    = useState('video');
  const [notes,   setNotes]   = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    authFetch(`/doctors/${doctor.id}/slots`)
      .then(d => { setSlots(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [doctor.id, authFetch]);

  const handleBook = async () => {
    if (!time) { addToast('Please select a time slot', 'warning'); return; }
    setBooking(true);
    try {
      const apt = await authFetch('/appointments', {
        method: 'POST',
        body: JSON.stringify({ doctorId:doctor.id, date:slots[day]?.date, time, type, notes }),
      });
      addToast(`Booked with ${doctor.name}!`, 'success');
      onBooked(apt);
    } catch (err) {
      addToast(err.message, 'error');
    } finally { setBooking(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal">
        {/* Header */}
        <div className="modal-header">
          <div style={{ display:'flex', gap:12, alignItems:'center' }}>
            <div style={{ width:44, height:44, borderRadius:12, background:ac(doctor.name), display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:16, flexShrink:0 }}>
              {doctor.avatar}
            </div>
            <div>
              <div className="modal-title">Book Appointment</div>
              <div className="modal-sub">{doctor.name} · {doctor.specialty} · <strong style={{ color:'var(--brand)' }}>${doctor.fee}</strong></div>
            </div>
          </div>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', fontSize:20, color:'var(--text-2)', padding:'4px', borderRadius:8, lineHeight:1 }}>✕</button>
        </div>

        <div className="modal-body">
          {/* Consultation type */}
          <div className="form-group">
            <label className="form-label">Consultation Type</label>
            <div style={{ display:'flex', gap:10 }}>
              {[
                { value:'video', label:'🎥 Video Call',  desc:'Face-to-face online' },
                { value:'chat',  label:'💬 Chat',         desc:'Text-based consult'  },
              ].map(t => (
                <div key={t.value} onClick={()=>setType(t.value)} style={{
                  flex:1, padding:'12px 14px', borderRadius:12, cursor:'pointer',
                  border:`2px solid ${type===t.value?'var(--brand)':'var(--border)'}`,
                  background: type===t.value ? 'var(--brand-light)' : 'white',
                  transition:'all 0.15s',
                }}>
                  <div style={{ fontWeight:700, fontSize:13, color: type===t.value?'var(--brand)':'var(--text)' }}>{t.label}</div>
                  <div style={{ fontSize:11, color:'var(--text-3)', marginTop:3 }}>{t.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {loading ? (
            <div style={{ display:'flex', justifyContent:'center', padding:36 }}><div className="spinner"/></div>
          ) : (
            <>
              {/* Date */}
              <div className="form-group">
                <label className="form-label">Select Date</label>
                <div style={{ display:'flex', gap:7, overflowX:'auto', paddingBottom:4 }}>
                  {slots.map((d,i) => (
                    <button key={d.date} onClick={()=>{ setDay(i); setTime(''); }} style={{
                      padding:'8px 14px', borderRadius:9, flexShrink:0, fontFamily:'inherit',
                      border:`2px solid ${day===i?'var(--brand)':'var(--border)'}`,
                      background: day===i ? 'var(--brand)' : 'white',
                      color: day===i ? 'white' : 'var(--text-2)',
                      cursor:'pointer', fontWeight:700, fontSize:12, transition:'all 0.12s',
                    }}>
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time slots */}
              {slots[day] && (
                <div className="form-group">
                  <label className="form-label">
                    Available Slots — {slots[day].label}
                    <span style={{ color:'var(--text-3)', fontWeight:400, marginLeft:6 }}>
                      ({slots[day].slots.filter(s=>s.available).length} open)
                    </span>
                  </label>
                  <div className="slots-grid">
                    {slots[day].slots.map(s => (
                      <button key={s.time}
                        className={`slot-btn ${!s.available?'booked':time===s.time?'selected':''}`}
                        onClick={()=>s.available&&setTime(s.time)}
                        disabled={!s.available}
                      >
                        {s.time}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Notes */}
          <div className="form-group">
            <label className="form-label">
              Reason / Notes <span style={{ color:'var(--text-3)', fontWeight:400 }}>(optional)</span>
            </label>
            <textarea className="form-textarea" placeholder="Describe your symptoms…" value={notes} onChange={e=>setNotes(e.target.value)}/>
          </div>

          {/* Summary */}
          {time && (
            <div style={{ background:'var(--brand-light)', border:'1px solid #c7d2fe', borderRadius:12, padding:'14px 18px' }}>
              <div style={{ fontWeight:700, fontSize:13, color:'var(--brand)', marginBottom:10 }}>📋 Booking Summary</div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, fontSize:13 }}>
                {[['Doctor',doctor.name],['Date',slots[day]?.label],['Time',time],['Type',type],['Fee',`$${doctor.fee}`]].map(([k,v])=>(
                  <React.Fragment key={k}>
                    <span style={{ color:'var(--text-2)' }}>{k}</span>
                    <span style={{ fontWeight:700, color: k==='Fee'?'var(--brand)':'var(--text)', textTransform:'capitalize' }}>{v}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleBook} disabled={!time||booking}>
            {booking ? <><span className="spinner spinner-sm" style={{marginRight:6}}/> Booking…</> : `✅ Confirm & Pay $${doctor.fee}`}
          </button>
        </div>
      </div>
    </div>
  );
}
