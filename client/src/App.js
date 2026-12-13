import React, { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import Landing from './pages/Landing';
import { RoleSelectPage, LoginPage, RegisterPage } from './pages/Auth';
import Doctors from './pages/Doctors';
import Appointments from './pages/Appointments';
import { LogoFull, LogoIcon } from './components/Logo';
import './styles.css';

/* ─── helpers ──────────────────────────────────────────────────── */
const AC = ['#6c63ff','#059669','#9333ea','#dc2626','#d97706','#0891b2','#ec4899'];
function ac(n){let h=0;for(const c of(n||''))h=c.charCodeAt(0)+h*31;return AC[Math.abs(h)%AC.length];}

/* ─── Mini Calendar ─────────────────────────────────────────────── */
function MiniCalendar({ aptDates = new Set(), accent = '#6c63ff' }) {
  const now       = new Date();
  const year      = now.getFullYear();
  const month     = now.getMonth();
  const monthName = now.toLocaleString('default', { month: 'long' });
  const days      = new Date(year, month + 1, 0).getDate();
  const firstDay  = new Date(year, month, 1).getDay();
  const today     = now.getDate();

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
        <span style={{ fontWeight:700, fontSize:14, color:'#0f172a' }}>📅 Calendar</span>
        <span style={{ fontSize:11, color:'#94a3b8', fontWeight:600 }}>{monthName} {year}</span>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:2, marginBottom:4 }}>
        {['S','M','T','W','T','F','S'].map((d,i)=>(
          <div key={i} style={{ textAlign:'center', fontSize:10, fontWeight:700, color:'#94a3b8', padding:'3px 0' }}>{d}</div>
        ))}
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:2 }}>
        {Array.from({length:firstDay}).map((_,i)=><div key={`e${i}`}/>)}
        {Array.from({length:days}).map((_,i)=>{
          const d = i+1;
          const isToday = d === today;
          const hasApt  = aptDates.has(d);
          return (
            <div key={d} style={{
              textAlign:'center', padding:'5px 2px', borderRadius:7,
              fontSize:12, fontWeight: isToday ? 800 : 500, cursor:'pointer',
              background: isToday ? accent : hasApt ? accent+'18' : 'transparent',
              color: isToday ? 'white' : hasApt ? accent : '#374151',
              position:'relative',
            }}>
              {d}
              {hasApt && !isToday && (
                <div style={{ width:3, height:3, background:accent, borderRadius:'50%', margin:'1px auto 0' }}/>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Patient Dashboard (FRONX layout) ─────────────────────────── */
function PatientDashboard() {
  const { user, authFetch, navigate } = useApp();
  const [apts,    setApts]  = useState([]);
  const [loading, setLd]    = useState(true);

  useEffect(() => {
    authFetch('/appointments').then(setApts).catch(()=>{}).finally(()=>setLd(false));
  }, [authFetch]);

  const today    = new Date().toISOString().split('T')[0];
  const upcoming = apts.filter(a => a.status==='confirmed' && a.date>=today);
  const completed= apts.filter(a => a.status==='completed');
  const nextApt  = upcoming[0];
  const aptDates = new Set(apts.map(a => parseInt(a.date.split('-')[2])));

  const stats = [
    { label:'Total Visits',   value:apts.length,     color:'#6c63ff', light:'#eef2ff', icon:'🩺' },
    { label:'Upcoming',       value:upcoming.length,  color:'#059669', light:'#f0fdf4', icon:'📅' },
    { label:'Completed',      value:completed.length, color:'#9333ea', light:'#faf5ff', icon:'✓'  },
    { label:'Prescriptions',  value:apts.filter(a=>a.prescription).length, color:'#d97706', light:'#fffbeb', icon:'💊' },
  ];

  const availDoctors = [
    { name:'Dr. Sarah Mitchell', spec:'General Physician', id:'d1' },
    { name:'Dr. James Patel',    spec:'Cardiologist',      id:'d2' },
    { name:'Dr. Priya Sharma',   spec:'Pediatrician',      id:'d5' },
    { name:'Dr. Emily Chen',     spec:'Dermatologist',     id:'d3' },
  ];

  return (
    <div style={{ background:'#f0f4f8', minHeight:'calc(100vh - 68px)', padding:'24px 28px', boxSizing:'border-box' }}>
      {/* Top greeting */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22, flexWrap:'wrap', gap:10 }}>
        <div>
          <h1 style={{ fontFamily:"'Sora',sans-serif", fontSize:22, fontWeight:800, color:'#0f172a', letterSpacing:'-0.02em', marginBottom:4 }}>
            {new Date().getHours()<12?'Good Morning':new Date().getHours()<17?'Good Afternoon':'Good Evening'}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p style={{ fontSize:13, color:'#64748b' }}>Here's your health overview for today</p>
        </div>
        <button onClick={()=>navigate('doctors')} style={{ background:'linear-gradient(135deg,#6c63ff,#5a52e0)', color:'white', border:'none', borderRadius:12, padding:'11px 24px', fontWeight:700, fontSize:14, cursor:'pointer', fontFamily:'inherit', boxShadow:'0 4px 14px rgba(108,99,255,0.3)', whiteSpace:'nowrap' }}>
          + Book Consultation
        </button>
      </div>

      {/* Stats row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:20 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background:'white', borderRadius:14, padding:'16px 18px', display:'flex', alignItems:'center', gap:12, border:'1px solid #e8eaed', boxShadow:'0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ width:44, height:44, borderRadius:12, background:s.light, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>{s.icon}</div>
            <div>
              <div style={{ fontFamily:"'Sora',sans-serif", fontSize:24, fontWeight:800, color:s.color, lineHeight:1 }}>{loading?'—':s.value}</div>
              <div style={{ fontSize:11, color:'#94a3b8', fontWeight:600, marginTop:2 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main 3-col grid */}
      <div style={{ display:'grid', gridTemplateColumns:'280px 1fr 300px', gap:16, alignItems:'start' }}>

        {/* LEFT — Today's Appointment + Available Doctors */}
        <div style={{ background:'white', borderRadius:18, border:'1px solid #e8eaed', overflow:'hidden', boxShadow:'0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ padding:'16px 18px 0', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <div style={{ width:26, height:26, background:'#eef2ff', borderRadius:7, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13 }}>📋</div>
              <span style={{ fontWeight:700, fontSize:13, color:'#0f172a' }}>Today's Appointment</span>
            </div>
            <span style={{ color:'#94a3b8', cursor:'pointer', fontSize:18 }}>···</span>
          </div>

          {/* Doctor hero card */}
          {!loading && nextApt ? (
            <div style={{ margin:'14px 14px 0' }}>
              <div style={{ borderRadius:14, overflow:'hidden', background:'linear-gradient(160deg,#1e3a5f 0%,#2563eb 60%,#4f8ef7 100%)', minHeight:220, position:'relative', display:'flex', flexDirection:'column', justifyContent:'flex-end' }}>
                {/* Doctor illustration placeholder */}
                <div style={{ position:'absolute', top:0, left:0, right:0, bottom:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <div style={{ width:120, height:160, background:'rgba(255,255,255,0.08)', borderRadius:16, display:'flex', alignItems:'center', justifyContent:'center', fontSize:72 }}>👨‍⚕️</div>
                </div>
                <div style={{ background:'rgba(0,0,0,0.35)', backdropFilter:'blur(8px)', padding:'14px 16px', position:'relative', zIndex:1 }}>
                  <div style={{ color:'white', fontWeight:800, fontSize:15, fontFamily:"'Sora',sans-serif" }}>{nextApt.doctorName}</div>
                  <div style={{ color:'rgba(255,255,255,0.7)', fontSize:11, marginTop:2 }}>{nextApt.specialty}</div>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:10 }}>
                    <div style={{ background:'rgba(255,255,255,0.15)', borderRadius:7, padding:'4px 10px', fontSize:12, color:'white', fontWeight:600, display:'flex', alignItems:'center', gap:5 }}>
                      <span style={{ width:7, height:7, background:'#ef4444', borderRadius:'50%', display:'inline-block' }}/>
                      {nextApt.time}
                    </div>
                    <button onClick={()=>navigate('video',{roomId:nextApt.roomId,appointment:nextApt})}
                      style={{ background:'#ef4444', color:'white', border:'none', borderRadius:8, padding:'6px 14px', fontSize:12, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
                      🎥 Join Call
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ margin:'14px', textAlign:'center', padding:'30px 0', color:'#94a3b8' }}>
              <div style={{ fontSize:36, marginBottom:8 }}>📭</div>
              <p style={{ fontSize:12, marginBottom:10 }}>No upcoming appointments</p>
              <button onClick={()=>navigate('doctors')} style={{ background:'#6c63ff', color:'white', border:'none', borderRadius:8, padding:'7px 16px', fontSize:12, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>Book Now</button>
            </div>
          )}

          {/* Available Doctors */}
          <div style={{ padding:'14px 18px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
              <div style={{ display:'flex', alignItems:'center', gap:7 }}>
                <div style={{ width:26, height:26, background:'#f0fdf4', borderRadius:7, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13 }}>👨‍⚕️</div>
                <span style={{ fontWeight:700, fontSize:13, color:'#0f172a' }}>Available Doctor</span>
              </div>
              <button onClick={()=>navigate('doctors')} style={{ background:'none', border:'none', color:'#6c63ff', fontSize:11, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>View All ›</button>
            </div>
            {availDoctors.map(d => (
              <div key={d.id} style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 0', borderBottom:'1px solid #f8fafc' }}>
                <div style={{ width:36, height:36, borderRadius:10, background:ac(d.name), display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:13, fontWeight:700, flexShrink:0 }}>
                  {d.name.split(' ').map(n=>n[0]).join('').slice(0,2)}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:600, fontSize:12, color:'#0f172a', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{d.name}</div>
                  <div style={{ fontSize:10, color:'#94a3b8' }}>{d.spec}</div>
                </div>
                <button onClick={()=>navigate('doctors')} style={{ background:'#0f172a', color:'white', border:'none', borderRadius:7, padding:'5px 11px', fontSize:10, fontWeight:700, cursor:'pointer', fontFamily:'inherit', whiteSpace:'nowrap' }}>
                  Book a Call
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* CENTER — Wellness + Health Insights */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {/* Wellness Progress */}
          <div style={{ background:'white', borderRadius:18, border:'1px solid #e8eaed', padding:'18px 20px', boxShadow:'0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <div style={{ width:26, height:26, background:'#eef2ff', borderRadius:7, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13 }}>📊</div>
                <span style={{ fontWeight:700, fontSize:14, color:'#0f172a' }}>Wellness Progress</span>
              </div>
              <button onClick={()=>navigate('my-appointments')} style={{ background:'none', border:'none', color:'#6c63ff', fontSize:12, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>View All ›</button>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:24 }}>
              {/* Donut placeholder */}
              <div style={{ width:90, height:90, borderRadius:'50%', background:'conic-gradient(#6c63ff 0% 60%, #10b981 60% 80%, #f59e0b 80% 93%, #e8eaed 93% 100%)', flexShrink:0, position:'relative', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <div style={{ width:62, height:62, borderRadius:'50%', background:'white', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
                  <div style={{ fontFamily:"'Sora',sans-serif", fontSize:14, fontWeight:800, color:'#0f172a', lineHeight:1 }}>{loading?'—':apts.length * 1240}</div>
                  <div style={{ fontSize:9, color:'#94a3b8', marginTop:1 }}>Actions</div>
                </div>
              </div>
              <div style={{ flex:1, display:'flex', flexDirection:'column', gap:10 }}>
                {[
                  { label:'Consultations', val:apts.length,              color:'#6c63ff' },
                  { label:'Appointments',  val:upcoming.length,           color:'#10b981' },
                  { label:'Prescriptions', val:apts.filter(a=>a.prescription).length, color:'#f59e0b' },
                  { label:'Completed',     val:completed.length,          color:'#64748b' },
                ].map(r => (
                  <div key={r.label} style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <div style={{ width:8, height:8, borderRadius:'50%', background:r.color, flexShrink:0 }}/>
                    <span style={{ flex:1, fontSize:12, color:'#64748b' }}>{r.label}</span>
                    <span style={{ fontWeight:700, fontSize:12, color:'#0f172a' }}>{loading?'—':r.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Consultations */}
          <div style={{ background:'white', borderRadius:18, border:'1px solid #e8eaed', padding:'18px 20px', boxShadow:'0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <div style={{ width:26, height:26, background:'#f0fdf4', borderRadius:7, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13 }}>🕐</div>
                <span style={{ fontWeight:700, fontSize:14, color:'#0f172a' }}>Recent Consultations</span>
              </div>
              <button onClick={()=>navigate('my-appointments')} style={{ background:'none', border:'none', color:'#6c63ff', fontSize:12, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>View All ›</button>
            </div>
            {loading ? <div style={{display:'flex',justifyContent:'center',padding:24}}><div className="spinner"/></div>
            : apts.length === 0 ? <div style={{textAlign:'center',padding:'20px 0',color:'#94a3b8',fontSize:13}}>No consultations yet</div>
            : apts.slice(0,4).map(apt => (
              <div key={apt.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 0', borderBottom:'1px solid #f8fafc' }}>
                <div style={{ width:38, height:38, borderRadius:10, background:ac(apt.doctorName), display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:13, fontWeight:700, flexShrink:0 }}>
                  {apt.doctorName?.split(' ').map(n=>n[0]).join('').slice(0,2)}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:600, fontSize:13, color:'#0f172a' }}>{apt.doctorName}</div>
                  <div style={{ fontSize:11, color:'#94a3b8', marginTop:1 }}>{apt.specialty} · {apt.date}</div>
                </div>
                <span style={{ background: apt.status==='confirmed'?'#eef2ff':apt.status==='completed'?'#f0fdf4':'#fee2e2', color:apt.status==='confirmed'?'#4f46e5':apt.status==='completed'?'#15803d':'#dc2626', padding:'3px 9px', borderRadius:99, fontSize:10, fontWeight:700, textTransform:'capitalize' }}>
                  {apt.status}
                </span>
              </div>
            ))}
          </div>

          {/* Health Insights */}
          <div style={{ background:'white', borderRadius:18, border:'1px solid #e8eaed', padding:'18px 20px', boxShadow:'0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
              <div style={{ width:26, height:26, background:'#fffbeb', borderRadius:7, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13 }}>💡</div>
              <span style={{ fontWeight:700, fontSize:14, color:'#0f172a' }}>Health Insights</span>
            </div>
            <p style={{ fontSize:12, color:'#64748b', marginBottom:14, lineHeight:1.6 }}>Articles to help you stay healthy and apply simple habits every day.</p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              {[
                { icon:'😴', title:'Sleep earlier on weekdays', desc:'Avg sleep dropped to 5h 40m. Hitting 7h improves recovery.', color:'#fffbeb' },
                { icon:'💧', title:'Increase hydration ~400ml', desc:'Low water on high-activity days. Helps stabilize heart rate.', color:'#ecfeff' },
              ].map(h => (
                <div key={h.title} style={{ background:h.color, borderRadius:12, padding:'12px 14px' }}>
                  <div style={{ fontSize:20, marginBottom:6 }}>{h.icon}</div>
                  <div style={{ fontWeight:700, fontSize:12, color:'#0f172a', marginBottom:4 }}>{h.title}</div>
                  <div style={{ fontSize:11, color:'#64748b', lineHeight:1.5 }}>{h.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT — Calendar + Sleep Quality */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div style={{ background:'white', borderRadius:18, border:'1px solid #e8eaed', padding:'18px 20px', boxShadow:'0 1px 3px rgba(0,0,0,0.05)' }}>
            <MiniCalendar aptDates={aptDates} accent="#6c63ff"/>
          </div>
          {/* Sleep Quality */}
          <div style={{ background:'white', borderRadius:18, border:'1px solid #e8eaed', padding:'18px 20px', boxShadow:'0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <div style={{ width:26, height:26, background:'#f0fdf4', borderRadius:7, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13 }}>🌙</div>
                <span style={{ fontWeight:700, fontSize:13, color:'#0f172a' }}>Sleep Quality</span>
              </div>
              <button style={{ background:'none', border:'none', color:'#6c63ff', fontSize:11, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>View Details ›</button>
            </div>
            <div style={{ display:'flex', alignItems:'flex-end', gap:3, height:40, marginBottom:12 }}>
              {[3,5,4,7,6,5,8,4,6,7,5,4,7,6,5,8,4,6].map((v,i) => (
                <div key={i} style={{ flex:1, height:`${v*12}%`, borderRadius:3, background: i%3===0?'#f59e0b':'#6c63ff', opacity:0.7+i*0.01, minHeight:4 }}/>
              ))}
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <div style={{ fontSize:11, color:'#94a3b8' }}>Sleep Quality</div>
              <div style={{ fontFamily:"'Sora',sans-serif", fontSize:20, fontWeight:800, color:'#0f172a' }}>65/100</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Doctor Dashboard ───────────────────────────────────────────── */
function DoctorDashboard() {
  const { user, authFetch, navigate } = useApp();
  const [apts,    setApts]  = useState([]);
  const [loading, setLd]    = useState(true);

  const load = useCallback(()=>{
    authFetch('/appointments').then(setApts).catch(()=>{}).finally(()=>setLd(false));
  },[authFetch]);
  useEffect(()=>{ load(); },[load]);

  const today     = new Date().toISOString().split('T')[0];
  const todayApts = apts.filter(a => a.date===today && a.status==='confirmed');
  const upcoming  = apts.filter(a => a.status==='confirmed');
  const completed = apts.filter(a => a.status==='completed');
  const earnings  = completed.reduce((s,a) => s+(a.fee||0), 0);
  const aptDates  = new Set(apts.map(a => parseInt(a.date.split('-')[2])));

  const stats = [
    { label:"Today's Patients", value:todayApts.length, color:'#6c63ff', light:'#eef2ff', icon:'👥' },
    { label:'Upcoming',         value:upcoming.length,  color:'#059669', light:'#f0fdf4', icon:'📅' },
    { label:'Completed',        value:completed.length, color:'#9333ea', light:'#faf5ff', icon:'✓'  },
    { label:'Earnings',         value:`$${earnings}`,   color:'#d97706', light:'#fffbeb', icon:'💰' },
  ];

  return (
    <div style={{ background:'#f0f4f8', minHeight:'calc(100vh - 68px)', padding:'28px 32px', maxWidth:'100%', boxSizing:'border-box' }}>
      {/* ── Top greeting ── */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontFamily:"'Sora',sans-serif", fontSize:22, fontWeight:800, color:'#0f172a', letterSpacing:'-0.02em', marginBottom:4 }}>
            Good {new Date().getHours()<12?'Morning':'Afternoon'}, {user?.name?.split(' ').slice(0,2).join(' ')} 👨‍⚕️
          </h1>
          <p style={{ fontSize:13, color:'#64748b' }}>
            You have <strong style={{color:'#0f172a'}}>{todayApts.length}</strong> appointment{todayApts.length!==1?'s':''} scheduled today
          </p>
        </div>
        <button onClick={()=>navigate('my-appointments')} style={{ background:'linear-gradient(135deg,#059669,#047857)', color:'white', border:'none', borderRadius:12, padding:'11px 24px', fontWeight:700, fontSize:14, cursor:'pointer', fontFamily:'inherit', boxShadow:'0 4px 14px rgba(5,150,105,0.3)', whiteSpace:'nowrap' }}>
          View Schedule
        </button>
      </div>

      {/* ── Stats row — 4 columns like FRONX ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background:'white', borderRadius:16, padding:'20px 22px', display:'flex', alignItems:'center', gap:16, border:'1px solid #e8eaed', boxShadow:'0 1px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ width:50, height:50, borderRadius:14, background:s.light, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0 }}>{s.icon}</div>
            <div>
              <div style={{ fontFamily:"'Sora',sans-serif", fontSize:28, fontWeight:800, color:s.color, lineHeight:1 }}>{loading?'—':s.value}</div>
              <div style={{ fontSize:12, color:'#94a3b8', fontWeight:600, marginTop:3 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Main 2-col: appointments list + calendar ── */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:20, alignItems:'start' }}>

        {/* Appointments */}
        <div style={{ background:'white', borderRadius:18, border:'1px solid #e8eaed', padding:'20px 24px', boxShadow:'0 1px 4px rgba(0,0,0,0.05)' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:18 }}>
            <div style={{ display:'flex', alignItems:'center', gap:9 }}>
              <div style={{ width:30, height:30, background:'#f0fdf4', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:15 }}>📋</div>
              <span style={{ fontWeight:700, fontSize:15, color:'#0f172a' }}>Upcoming Appointments</span>
            </div>
            <button onClick={()=>navigate('my-appointments')} style={{ background:'none', border:'none', color:'#6c63ff', fontSize:12, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>View All ›</button>
          </div>

          {loading ? (
            <div style={{ display:'flex', justifyContent:'center', padding:40 }}><div className="spinner"/></div>
          ) : upcoming.length===0 ? (
            <div style={{ textAlign:'center', padding:'48px 0', color:'#94a3b8' }}>
              <div style={{ fontSize:48, marginBottom:12, opacity:0.4 }}>📭</div>
              <p style={{ fontSize:14, marginBottom:16 }}>No upcoming appointments</p>
              <button onClick={()=>navigate('doctors')} style={{ background:'#6c63ff', color:'white', border:'none', borderRadius:9, padding:'8px 18px', fontSize:12, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>Find Patients</button>
            </div>
          ) : upcoming.map(apt => (
            <div key={apt.id} style={{ display:'flex', alignItems:'center', gap:14, padding:'13px 0', borderBottom:'1px solid #f8fafc' }}>
              <div style={{ width:42, height:42, borderRadius:11, background:ac(apt.patientName), display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:14, fontWeight:700, flexShrink:0 }}>
                {apt.patientName?.split(' ').map(n=>n[0]).join('').slice(0,2)}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontWeight:700, fontSize:14, color:'#0f172a' }}>{apt.patientName}</div>
                <div style={{ fontSize:12, color:'#94a3b8', marginTop:2 }}>{apt.date} · {apt.time} · <span style={{textTransform:'capitalize'}}>{apt.type}</span></div>
              </div>
              <span style={{ background:'#f0fdf4', color:'#15803d', padding:'4px 10px', borderRadius:99, fontSize:12, fontWeight:700, flexShrink:0 }}>${apt.fee}</span>
              <button onClick={()=>navigate('video',{roomId:apt.roomId,appointment:apt})}
                style={{ background:'linear-gradient(135deg,#059669,#047857)', color:'white', border:'none', borderRadius:9, padding:'7px 16px', fontSize:12, fontWeight:700, cursor:'pointer', fontFamily:'inherit', flexShrink:0, boxShadow:'0 2px 8px rgba(5,150,105,0.25)' }}>
                🎥 Start Call
              </button>
            </div>
          ))}
        </div>

        {/* Calendar + Quick Stats */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div style={{ background:'white', borderRadius:18, border:'1px solid #e8eaed', padding:'20px 22px', boxShadow:'0 1px 4px rgba(0,0,0,0.05)' }}>
            <MiniCalendar aptDates={aptDates} accent="#059669"/>
          </div>
          <div style={{ background:'white', borderRadius:18, border:'1px solid #e8eaed', padding:'18px 20px', boxShadow:'0 1px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ fontWeight:700, fontSize:14, color:'#0f172a', marginBottom:12 }}>📊 Quick Stats</div>
            {[
              { label:'Total appointments', val:apts.length },
              { label:'Completed sessions', val:completed.length },
              { label:'Total revenue',      val:`$${earnings}` },
              { label:'Avg fee / session',  val: completed.length>0 ? `$${Math.round(earnings/completed.length)}` : '—' },
            ].map(r => (
              <div key={r.label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 0', borderBottom:'1px solid #f8fafc' }}>
                <span style={{ fontSize:12, color:'#64748b' }}>{r.label}</span>
                <span style={{ fontSize:12, fontWeight:700, color:'#0f172a' }}>{r.val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Profile ────────────────────────────────────────────────────── */
function ProfilePage() {
  const { user } = useApp();
  if (!user) return null;
  const fields = user.role==='doctor'
    ? [{label:'Specialty',value:user.specialty||'General Physician'},{label:'Experience',value:user.experience?`${user.experience} years`:'—'},{label:'Education',value:user.education||'—'},{label:'Languages',value:(user.languages||[]).join(', ')||'—'},{label:'Fee',value:user.fee?`$${user.fee}`:'—'},{label:'Rating',value:user.rating?`${user.rating} ★`:'—'}]
    : [{label:'Phone',value:user.phone||'—'},{label:'Date of Birth',value:user.dob||'—'},{label:'Blood Group',value:user.bloodGroup||'—'}];
  return (
    <div style={{ padding:'28px 32px', maxWidth:780, margin:'0 auto' }}>
      <div style={{ background:'linear-gradient(135deg,#1e1b4b,#4338ca,#6c63ff)', borderRadius:20, padding:'32px 36px', color:'white', marginBottom:20, display:'flex', alignItems:'center', gap:24, position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', width:200, height:200, background:'rgba(255,255,255,0.05)', borderRadius:'50%', right:-40, top:-60 }}/>
        <div style={{ width:72, height:72, borderRadius:20, background:'rgba(255,255,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:30, flexShrink:0, border:'2px solid rgba(255,255,255,0.3)', fontWeight:700, color:'white' }}>{user.avatar}</div>
        <div>
          <div style={{ fontFamily:"'Sora',sans-serif", fontSize:22, fontWeight:800, marginBottom:4 }}>{user.name}</div>
          <div style={{ opacity:0.75, fontSize:14 }}>{user.role==='doctor'?'👨‍⚕️ Doctor':'👤 Patient'} · {user.email}</div>
          <div style={{ display:'flex', gap:8, marginTop:12 }}>
            <span style={{ background:'rgba(255,255,255,0.15)', padding:'4px 12px', borderRadius:999, fontSize:12, fontWeight:600 }}>✓ Verified</span>
            <span style={{ background:'rgba(255,255,255,0.15)', padding:'4px 12px', borderRadius:999, fontSize:12, fontWeight:600 }}>🔒 HIPAA</span>
          </div>
        </div>
      </div>
      <div style={{ background:'white', borderRadius:18, padding:28, border:'1px solid #e8eaed' }}>
        <h3 style={{ fontWeight:700, fontSize:14, color:'#0f172a', marginBottom:18 }}>Account Information</h3>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:14 }}>
          {[{label:'Full Name',value:user.name},{label:'Email',value:user.email},{label:'Role',value:user.role,cap:true},...fields].map(f=>(
            <div key={f.label} style={{ padding:'12px 14px', background:'#f8fafc', borderRadius:10, border:'1px solid #e8eaed' }}>
              <div style={{ fontSize:10, fontWeight:700, color:'#94a3b8', marginBottom:4, textTransform:'uppercase', letterSpacing:'0.07em' }}>{f.label}</div>
              <div style={{ fontWeight:600, color:'#0f172a', fontSize:13, textTransform:f.cap?'capitalize':undefined }}>{f.value}</div>
            </div>
          ))}
        </div>
        {user.bio && <div style={{ marginTop:18, paddingTop:18, borderTop:'1px solid #e8eaed' }}><div style={{ fontSize:10, fontWeight:700, color:'#94a3b8', marginBottom:7, textTransform:'uppercase' }}>Bio</div><p style={{ fontSize:13, color:'#374151', lineHeight:1.75 }}>{user.bio}</p></div>}
      </div>
    </div>
  );
}

/* ─── Video Room (Jitsi Meet via JaaS 8x8.vc) ───────────────────── */
function VideoRoom() {
  const { user, videoRoomData, navigate, addToast } = useApp();
  const { roomId, appointment } = videoRoomData || {};
  const jitsiContainer = useRef(null);
  const apiRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  // JaaS AppID from the integration code
  const JAAS_APP_ID = 'vpaas-magic-cookie-db0e133618e54e74a74b17e4b7f3b27a';

  // Build a stable room name from roomId
  const roomName = `${JAAS_APP_ID}/${roomId
    ? `docconnect-${roomId.replace(/-/g, '').slice(0, 16)}`
    : `docconnect-${Date.now()}`}`;

  const remoteName = appointment
    ? (user?.role === 'patient' ? appointment.doctorName : appointment.patientName)
    : 'Participant';

  useEffect(() => {
    // Load JaaS external API (8x8.vc)
    const scriptSrc = `https://8x8.vc/${JAAS_APP_ID}/external_api.js`;

    const existing = document.querySelector(`script[src="${scriptSrc}"]`);
    if (existing && window.JitsiMeetExternalAPI) {
      initJitsi();
      return;
    }

    const script = document.createElement('script');
    script.src = scriptSrc;
    script.async = true;
    script.onload = () => initJitsi();
    script.onerror = () => addToast('Failed to load video. Check internet.', 'error');
    document.head.appendChild(script);

    return () => {
      if (apiRef.current) {
        try { apiRef.current.dispose(); } catch {}
        apiRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initJitsi = () => {
    if (!jitsiContainer.current || apiRef.current) return;
    if (!window.JitsiMeetExternalAPI) { addToast('Video API not ready', 'error'); return; }

    const api = new window.JitsiMeetExternalAPI('8x8.vc', {
      roomName,
      width: '100%',
      height: '100%',
      parentNode: jitsiContainer.current,
      userInfo: {
        displayName: user?.name || 'User',
        email: user?.email || '',
      },
      configOverwrite: {
        startWithAudioMuted: false,
        startWithVideoMuted: false,
        enableWelcomePage: false,
        prejoinPageEnabled: true,
        disableDeepLinking: true,
        defaultLanguage: 'en',
        subject: appointment
          ? `DocConnect · ${appointment.doctorName} & ${appointment.patientName}`
          : 'DocConnect Consultation',
      },
      interfaceConfigOverwrite: {
        SHOW_JITSI_WATERMARK: false,
        SHOW_WATERMARK_FOR_GUESTS: false,
        SHOW_BRAND_WATERMARK: false,
        SHOW_POWERED_BY: false,
        DISPLAY_WELCOME_FOOTER: false,
        MOBILE_APP_PROMO: false,
        APP_NAME: 'DocConnect',
        DEFAULT_BACKGROUND: '#0d0d1a',
        DEFAULT_REMOTE_DISPLAY_NAME: remoteName,
      },
    });

    apiRef.current = api;
    setLoaded(true);

    api.on('videoConferenceLeft', () => {
      addToast('You left the consultation', 'info');
      navigate('my-appointments');
    });

    api.on('readyToClose', () => {
      navigate('my-appointments');
    });
  };

  const handleLeave = () => {
    if (apiRef.current) {
      try { apiRef.current.executeCommand('hangup'); } catch {}
    } else {
      navigate('my-appointments');
    }
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'#0d0d1a', display:'flex', flexDirection:'column', zIndex:999 }}>
      {/* Header */}
      <div style={{ height:56, background:'#13131f', borderBottom:'1px solid rgba(255,255,255,0.08)', display:'flex', alignItems:'center', padding:'0 20px', gap:14, flexShrink:0 }}>
        <LogoIcon size={28}/>
        <div>
          <div style={{ color:'white', fontWeight:700, fontSize:14 }}>
            {appointment ? `${appointment.doctorName} · ${appointment.specialty}` : 'Video Consultation'}
          </div>
          {appointment && (
            <div style={{ color:'rgba(255,255,255,0.45)', fontSize:11, marginTop:1 }}>
              {appointment.date} at {appointment.time}
            </div>
          )}
        </div>
        <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ display:'flex', alignItems:'center', gap:6 }}>
            <div style={{ width:7, height:7, borderRadius:'50%', background: loaded ? '#22c55e' : '#f59e0b', animation:'pulse 2s infinite' }}/>
            <span style={{ color:'rgba(255,255,255,0.5)', fontSize:12 }}>
              {loaded ? 'Live · JaaS Meet' : 'Connecting…'}
            </span>
          </div>
          <button
            onClick={handleLeave}
            style={{ background:'#ef4444', color:'white', border:'none', borderRadius:8, padding:'7px 16px', fontSize:12, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}
          >
            📞 Leave
          </button>
        </div>
      </div>

      {/* Loading overlay */}
      {!loaded && (
        <div style={{ position:'absolute', top:56, left:0, right:0, bottom:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16, zIndex:1 }}>
          <div className="spinner" style={{ width:48, height:48 }}/>
          <div style={{ color:'rgba(255,255,255,0.5)', fontSize:14 }}>Starting video consultation…</div>
          <div style={{ color:'rgba(255,255,255,0.3)', fontSize:12 }}>Powered by JaaS · 8x8.vc</div>
        </div>
      )}

      {/* Jitsi container */}
      <div ref={jitsiContainer} style={{ flex:1, overflow:'hidden' }}/>
    </div>
  );
}

/* ─── App Router ─────────────────────────────────────────────────── */
function AppRouter() {
  const { currentPage, user, loading, navigate } = useApp();

  if (loading) {
    return (
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh', flexDirection:'column', gap:20, background:'linear-gradient(135deg,#061a14,#0d2b22,#0f172a)' }}>
        <div style={{ animation:'float 2s ease-in-out infinite' }}><LogoIcon size={64}/></div>
        <div className="spinner"/>
        <div style={{ fontSize:14, color:'rgba(255,255,255,0.4)', fontWeight:600 }}>Loading Docconnect…</div>
      </div>
    );
  }

  if (currentPage==='video') return <VideoRoom/>;

  const guard = p => { if (!user) { navigate('select-role'); return <RoleSelectPage/>; } return p; };

  const isAuth   = ['select-role','login','login-patient','login-doctor','register','register-patient','register-doctor'].includes(currentPage);
  const isPublic = currentPage==='home' || (currentPage==='doctors' && !user);

  const page = (() => {
    switch(currentPage){
      case 'home':             return <Landing/>;
      case 'select-role':      return <RoleSelectPage/>;
      case 'login':            return <RoleSelectPage/>;
      case 'login-patient':    return <LoginPage role="patient"/>;
      case 'login-doctor':     return <LoginPage role="doctor"/>;
      case 'register':         return <RoleSelectPage/>;
      case 'register-patient': return <RegisterPage role="patient"/>;
      case 'register-doctor':  return <RegisterPage role="doctor"/>;
      case 'doctors':          return <Doctors/>;
      case 'my-appointments':  return guard(<Appointments/>);
      case 'dashboard':        return guard(<PatientDashboard/>);
      case 'doctor-dashboard': return guard(<DoctorDashboard/>);
      case 'profile':          return guard(<ProfilePage/>);
      default:                 return <Landing/>;
    }
  })();

  /* Auth pages — no nav at all */
  if (isAuth) return <><main>{page}</main><Toast/></>;

  /* Public pages — full-width topnav only */
  if (isPublic) return (
    <>
      <nav style={{ position:'sticky', top:0, zIndex:100, background:'rgba(255,255,255,0.96)', backdropFilter:'blur(16px)', borderBottom:'1px solid #e8eaed', display:'flex', alignItems:'center', padding:'0 32px', height:64, gap:20 }}>
        <div style={{ cursor:'pointer' }} onClick={()=>navigate('home')}><LogoFull size={32}/></div>
        <div style={{ display:'flex', gap:4, marginLeft:16 }}>
          {['home','doctors'].map(p=>(
            <button key={p} onClick={()=>navigate(p)} style={{ padding:'7px 14px', borderRadius:8, border:'none', background: currentPage===p?'#eef2ff':'none', fontSize:13, fontWeight:600, color:currentPage===p?'#6c63ff':'#6b7280', cursor:'pointer', fontFamily:'inherit', textTransform:'capitalize' }}>
              {p==='home'?'Home':'Find Doctors'}
            </button>
          ))}
        </div>
        <div style={{ marginLeft:'auto', display:'flex', gap:10 }}>
          {user ? (
            <>
              <button className="btn btn-ghost btn-sm" onClick={()=>navigate(user.role==='doctor'?'doctor-dashboard':'dashboard')}>Dashboard</button>
              <div className="avatar avatar-sm" style={{ background:'#6c63ff', cursor:'pointer' }} onClick={()=>navigate('profile')}>{user.avatar}</div>
            </>
          ) : (
            <>
              <button className="btn btn-ghost btn-sm" onClick={()=>navigate('select-role')}>Log In</button>
              <button className="btn btn-primary btn-sm" onClick={()=>navigate('select-role')}>Get Started</button>
            </>
          )}
        </div>
      </nav>
      <main>{page}</main>
      <Toast/>
    </>
  );

  /* Authenticated pages — sidebar + topnav shell */
  return (
    <div className="app-shell">
      <Navbar/>
      <div className="page-body">
        <main>{page}</main>
      </div>
      <Toast/>
    </div>
  );
}

export default function App() {
  return <AppProvider><AppRouter/></AppProvider>;
}
