import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import BookingModal from '../components/BookingModal';

const SPECS = ['all','General Physician','Cardiologist','Dermatologist','Psychiatrist','Pediatrician','Orthopedic Surgeon'];
const COLORS = ['#6c63ff','#059669','#9333ea','#dc2626','#d97706','#0891b2','#ec4899'];
function ac(n){let h=0;for(const c of(n||''))h=c.charCodeAt(0)+h*31;return COLORS[Math.abs(h)%COLORS.length];}
function Stars({rating}){return(<div className="stars">{[1,2,3,4,5].map(i=><span key={i} className={`star ${i<=Math.round(rating)?'filled':'empty'}`}>★</span>)}</div>);}

export default function Doctors() {
  const { navigate, user, addToast } = useApp();
  const [docs, setDocs]           = useState([]);
  const [loading, setLd]          = useState(true);
  const [search, setSearch]       = useState('');
  const [spec, setSpec]           = useState('all');
  const [avail, setAvail]         = useState(false);
  const [booking, setBooking]     = useState(null);

  useEffect(()=>{
    setLd(true);
    const p = new URLSearchParams();
    if(search)      p.set('search',search);
    if(spec!=='all')p.set('specialty',spec);
    if(avail)       p.set('available','true');
    const apiBase = window.location.hostname === 'localhost'
      ? 'http://localhost:5000'
      : `http://${window.location.hostname}:5000`;
    fetch(`${apiBase}/api/doctors?${p}`)
      .then(r=>r.json()).then(d=>{setDocs(d);setLd(false);}).catch(()=>setLd(false));
  },[search,spec,avail]);

  const book = doc => {
    if(!user){navigate('select-role');addToast('Please log in to book','info');return;}
    setBooking(doc);
  };

  return (
    <div style={{padding:'28px 32px',maxWidth:1240,margin:'0 auto'}}>
      {/* Header */}
      <div style={{marginBottom:24}}>
        <h1 className="page-title">Find a Doctor</h1>
        <p className="page-sub">Browse our network of verified specialists and book instantly</p>
      </div>

      {/* Filter bar */}
      <div className="card card-pad" style={{marginBottom:20,padding:'16px 20px'}}>
        <div style={{display:'flex',gap:12,flexWrap:'wrap',alignItems:'center'}}>
          <div className="search-bar" style={{flex:'1 1 220px'}}>
            <span style={{color:'var(--text-3)',fontSize:15}}>🔍</span>
            <input placeholder="Search doctors or specialties…" value={search} onChange={e=>setSearch(e.target.value)}/>
          </div>
          <select className="form-select" style={{width:200}} value={spec} onChange={e=>setSpec(e.target.value)}>
            {SPECS.map(s=><option key={s} value={s}>{s==='all'?'All Specialties':s}</option>)}
          </select>
          <label style={{display:'flex',alignItems:'center',gap:7,cursor:'pointer',fontSize:13,fontWeight:600,color:'var(--text-2)',userSelect:'none'}}>
            <input type="checkbox" checked={avail} onChange={e=>setAvail(e.target.checked)} style={{width:15,height:15,accentColor:'var(--brand)',cursor:'pointer'}}/>
            Available Now
          </label>
          <span style={{fontSize:12,color:'var(--text-3)',marginLeft:'auto'}}>
            {loading?'Loading…':<><strong style={{color:'var(--text)'}}>{docs.length}</strong> doctor{docs.length!==1?'s':''}</>}
          </span>
        </div>
      </div>

      {/* Specialty pills */}
      <div style={{display:'flex',gap:7,marginBottom:20,flexWrap:'wrap'}}>
        {SPECS.map(s=>(
          <button key={s} onClick={()=>setSpec(s)}
            className={`btn btn-sm ${spec===s?'btn-primary':'btn-ghost'}`}>
            {s==='all'?'All':s}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{display:'flex',justifyContent:'center',padding:80}}><div className="spinner" style={{width:48,height:48}}/></div>
      ) : docs.length===0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3 style={{fontSize:17,fontWeight:700,color:'var(--text-2)',marginBottom:6}}>No doctors found</h3>
          <p style={{fontSize:13,color:'var(--text-3)'}}>Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid-2" style={{gap:18}}>
          {docs.map(doc=>(
            <div key={doc.id} className="doctor-card fade-up">
              <div style={{display:'flex',gap:14,alignItems:'flex-start',marginBottom:14}}>
                <div className="avatar avatar-lg avatar-sq" style={{background:ac(doc.name),flexShrink:0}}>{doc.avatar}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
                    <div>
                      <div style={{fontWeight:800,fontSize:15,color:'var(--text)',marginBottom:2}}>{doc.name}</div>
                      <div style={{fontSize:12,fontWeight:700,color:'var(--brand)',marginBottom:2}}>{doc.specialty}</div>
                      <div style={{fontSize:11,color:'var(--text-3)'}}>{doc.education}</div>
                    </div>
                    <div style={{textAlign:'right',flexShrink:0}}>
                      <div style={{fontSize:20,fontWeight:800,color:'var(--text)'}}>${doc.fee}</div>
                      <div style={{fontSize:11,color:'var(--text-3)'}}>/ visit</div>
                    </div>
                  </div>
                  <div style={{display:'flex',alignItems:'center',gap:7,marginTop:7}}>
                    <Stars rating={doc.rating}/>
                    <span style={{fontSize:12,fontWeight:700,color:'var(--text)'}}>{doc.rating}</span>
                    <span style={{fontSize:11,color:'var(--text-3)'}}>({doc.reviewCount})</span>
                  </div>
                </div>
              </div>

              <div style={{display:'flex',gap:14,flexWrap:'wrap',marginBottom:10}}>
                <span style={{fontSize:12,color:'var(--text-2)'}}>🏥 <strong>{doc.experience}y</strong> exp</span>
                <span style={{fontSize:12,color:'var(--text-2)'}}>🌐 {doc.languages.join(', ')}</span>
                <span style={{display:'flex',alignItems:'center',gap:5,marginLeft:'auto'}}>
                  <span style={{width:7,height:7,borderRadius:'50%',background:doc.available?'#22c55e':'#f59e0b',display:'inline-block'}}/>
                  <span style={{fontSize:11,fontWeight:700,color:doc.available?'#15803d':'#d97706'}}>
                    {doc.available?`Available ${doc.nextAvailable}`:`Next: ${doc.nextAvailable}`}
                  </span>
                </span>
              </div>

              <p style={{fontSize:12,color:'var(--text-2)',lineHeight:1.6,marginBottom:14,display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'}}>
                {doc.bio}
              </p>

              <div style={{display:'flex',gap:9}}>
                <button className="btn btn-primary" style={{flex:1}} onClick={()=>book(doc)}>📅 Book Appointment</button>
                <button className="btn btn-ghost btn-sm" onClick={()=>book(doc)}>View Profile</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {booking && (
        <BookingModal doctor={booking} onClose={()=>setBooking(null)} onBooked={()=>{setBooking(null);navigate('my-appointments');}}/>
      )}
    </div>
  );
}
