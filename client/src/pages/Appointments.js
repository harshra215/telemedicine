import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import PrescriptionModal from '../components/PrescriptionModal';

const COLORS = ['#6c63ff','#059669','#9333ea','#dc2626','#d97706','#0891b2'];
function ac(n){let h=0;for(const c of(n||''))h=c.charCodeAt(0)+h*31;return COLORS[Math.abs(h)%COLORS.length];}

function StatusPill({status}){
  const map={confirmed:{bg:'#eef2ff',color:'#4f46e5'},completed:{bg:'#dcfce7',color:'#15803d'},cancelled:{bg:'#fee2e2',color:'#dc2626'}};
  const s=map[status]||{bg:'#f3f4f6',color:'#6b7280'};
  return <span style={{background:s.bg,color:s.color,padding:'3px 10px',borderRadius:999,fontSize:11,fontWeight:700,textTransform:'capitalize'}}>{status}</span>;
}

export default function Appointments() {
  const { authFetch, navigate, user, addToast } = useApp();
  const [apts,  setApts]       = useState([]);
  const [loading, setLd]       = useState(true);
  const [tab,   setTab]        = useState('upcoming');
  const [presc, setPresc]      = useState(null);

  const load = ()=>{ authFetch('/appointments').then(d=>{setApts(d);setLd(false);}).catch(()=>setLd(false)); };
  useEffect(()=>{load();},[]);

  const cancel = async id => {
    if(!window.confirm('Cancel this appointment?')) return;
    try{ await authFetch(`/appointments/${id}/cancel`,{method:'PUT'}); addToast('Cancelled','info'); load(); }
    catch(err){ addToast(err.message,'error'); }
  };

  const today    = new Date().toISOString().split('T')[0];
  const upcoming = apts.filter(a=>a.status==='confirmed'&&a.date>=today);
  const past     = apts.filter(a=>a.status==='completed'||(a.status==='confirmed'&&a.date<today));
  const cancelled= apts.filter(a=>a.status==='cancelled');
  const shown    = {upcoming,past,cancelled}[tab]||[];

  const tabs = [
    {key:'upcoming',  label:'Upcoming',  count:upcoming.length},
    {key:'past',      label:'Past',       count:past.length},
    {key:'cancelled', label:'Cancelled',  count:cancelled.length},
  ];

  return (
    <div style={{padding:'28px 32px',maxWidth:900,margin:'0 auto'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:24,flexWrap:'wrap',gap:12}}>
        <div>
          <h1 className="page-title">My Appointments</h1>
          <p className="page-sub">Manage your consultations and medical history</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={()=>navigate('doctors')}>+ New Appointment</button>
      </div>

      {/* Tabs */}
      <div className="tab-row" style={{marginBottom:20,maxWidth:420}}>
        {tabs.map(t=>(
          <button key={t.key} className={`tab-btn ${tab===t.key?'active':''}`} onClick={()=>setTab(t.key)}>
            {t.label}
            <span style={{marginLeft:5,background:tab===t.key?'var(--brand-light)':'#e5e7eb',color:tab===t.key?'var(--brand)':'#9ca3af',padding:'0 6px',borderRadius:99,fontSize:10,fontWeight:700}}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{display:'flex',justifyContent:'center',padding:80}}><div className="spinner"/></div>
      ) : shown.length===0 ? (
        <div className="empty-state">
          <div className="empty-icon">{tab==='upcoming'?'📅':'📋'}</div>
          <h3 style={{fontSize:17,fontWeight:700,color:'var(--text-2)',marginBottom:6}}>No {tab} appointments</h3>
          <p style={{fontSize:13,color:'var(--text-3)',marginBottom:16}}>{tab==='upcoming'?'Book a consultation to get started':'Nothing to show here yet'}</p>
          {tab==='upcoming'&&<button className="btn btn-primary btn-sm" onClick={()=>navigate('doctors')}>Find a Doctor</button>}
        </div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          {shown.map(apt=>{
            const name = user?.role==='patient'?apt.doctorName:apt.patientName;
            return (
              <div key={apt.id} className="apt-card fade-up">
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
                  <div style={{display:'flex',gap:12,alignItems:'center'}}>
                    <div className="avatar avatar-md avatar-sq" style={{background:ac(name)}}>{name?.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
                    <div>
                      <div style={{fontWeight:800,fontSize:14,color:'var(--text)'}}>{name}</div>
                      <div style={{fontSize:12,color:'var(--text-2)',marginTop:2}}>{apt.specialty}</div>
                    </div>
                  </div>
                  <StatusPill status={apt.status}/>
                </div>

                <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:10}}>
                  {[
                    {icon:'📅',label:new Date(apt.date+'T00:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})},
                    {icon:'⏰',label:apt.time},
                    {icon:apt.type==='video'?'🎥':'💬',label:apt.type+' Consultation'},
                    {icon:'💵',label:'$'+apt.fee},
                  ].map(d=>(
                    <span key={d.label} style={{display:'flex',alignItems:'center',gap:5,background:'var(--bg)',border:'1px solid var(--border)',borderRadius:999,padding:'4px 11px',fontSize:12,color:'var(--text-2)',fontWeight:500}}>
                      <span>{d.icon}</span><span>{d.label}</span>
                    </span>
                  ))}
                </div>

                {apt.notes&&(
                  <div style={{background:'#f8fafc',border:'1px solid var(--border)',borderRadius:8,padding:'8px 12px',fontSize:12,color:'var(--text-2)',marginBottom:8}}>
                    📝 {apt.notes}
                  </div>
                )}

                <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:4}}>
                  {apt.status==='confirmed'&&apt.type==='video'&&(
                    <button className="btn btn-primary btn-sm" onClick={()=>navigate('video',{roomId:apt.roomId,appointment:apt})}>🎥 Join Video Call</button>
                  )}
                  {apt.status==='confirmed'&&(
                    <button className="btn btn-danger btn-sm" onClick={()=>cancel(apt.id)}>Cancel</button>
                  )}
                  {apt.prescription&&(
                    <button className="btn btn-ghost btn-sm" onClick={()=>setPresc(apt)}>📋 Prescription</button>
                  )}
                  {user?.role==='doctor'&&apt.status==='confirmed'&&(
                    <button className="btn btn-ghost btn-sm" onClick={()=>setPresc({...apt,writing:true})}>✍ Write Rx</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {presc&&<PrescriptionModal appointment={presc} onClose={()=>setPresc(null)} onSaved={()=>{setPresc(null);load();}}/>}
    </div>
  );
}
