import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { LogoFull } from './Logo';

const AC = ['#6c63ff','#059669','#9333ea','#dc2626','#d97706','#0891b2'];
function ac(n){let h=0;for(const c of(n||''))h=c.charCodeAt(0)+h*31;return AC[Math.abs(h)%AC.length];}

export default function Navbar() {
  const { user, logout, navigate, currentPage, notifications, unreadCount, markNotificationsRead } = useApp();
  const [userOpen,  setUserOpen]  = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const userRef  = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const h = e => {
      if (userRef.current  && !userRef.current.contains(e.target))  setUserOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const patientLinks = [
    { label:'Home',         page:'home',            icon:'🏠' },
    { label:'Dashboard',    page:'dashboard',        icon:'📊' },
    { label:'Appointments', page:'my-appointments',  icon:'📅' },
    { label:'Find Doctors', page:'doctors',          icon:'🔍' },
    { label:'Profile',      page:'profile',          icon:'👤' },
  ];
  const doctorLinks = [
    { label:'Dashboard',    page:'doctor-dashboard', icon:'📊' },
    { label:'Appointments', page:'my-appointments',  icon:'📅' },
    { label:'Profile',      page:'profile',          icon:'👤' },
  ];

  const links = user ? (user.role==='doctor' ? doctorLinks : patientLinks) : [];

  return (
    <>
      {/* ── SIDEBAR ──────────────────────────────────────────────── */}
      <aside style={{
        position: 'fixed',
        top: 0, left: 0,
        width: 64,
        height: '100vh',
        background: '#0f172a',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '16px 0',
        gap: 4,
        zIndex: 200,
        boxShadow: '2px 0 8px rgba(0,0,0,0.15)',
      }}>
        {/* Logo icon */}
        <div
          onClick={() => navigate('home')}
          style={{ width:40, height:40, background:'linear-gradient(135deg,#10b981,#059669)', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', marginBottom:16, flexShrink:0, boxShadow:'0 4px 12px rgba(16,185,129,0.4)' }}
        >
          <svg width="22" height="22" viewBox="0 0 48 48" fill="none">
            <rect x="2"  y="2"  width="18" height="18" rx="5" fill="rgba(255,255,255,0.9)"/>
            <rect x="28" y="2"  width="18" height="18" rx="5" fill="rgba(255,255,255,0.7)"/>
            <rect x="2"  y="28" width="18" height="18" rx="5" fill="rgba(255,255,255,0.7)"/>
            <rect x="28" y="28" width="18" height="18" rx="5" fill="rgba(255,255,255,0.9)"/>
            <path d="M18 16 C18 20 22 20 24 24 C26 28 30 28 30 32" stroke="rgba(255,255,255,0.5)" strokeWidth="3" strokeLinecap="round" fill="none"/>
          </svg>
        </div>

        {/* Nav icons */}
        {links.map(l => (
          <button
            key={l.page}
            onClick={() => navigate(l.page)}
            title={l.label}
            style={{
              width: 42, height: 42,
              borderRadius: 11,
              border: 'none',
              background: currentPage===l.page ? 'rgba(108,99,255,0.9)' : 'transparent',
              color: currentPage===l.page ? 'white' : 'rgba(255,255,255,0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
              cursor: 'pointer',
              transition: 'all 0.15s',
              flexShrink: 0,
            }}
            onMouseEnter={e => { if(currentPage!==l.page) { e.currentTarget.style.background='rgba(255,255,255,0.08)'; e.currentTarget.style.color='white'; }}}
            onMouseLeave={e => { if(currentPage!==l.page) { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='rgba(255,255,255,0.4)'; }}}
          >
            {l.icon}
          </button>
        ))}

        {/* Bottom: settings + logout */}
        <div style={{ marginTop:'auto', display:'flex', flexDirection:'column', gap:4 }}>
          <button
            title="Sign Out"
            onClick={logout}
            style={{ width:42, height:42, borderRadius:11, border:'none', background:'transparent', color:'rgba(255,255,255,0.3)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, cursor:'pointer' }}
            onMouseEnter={e => { e.currentTarget.style.background='rgba(239,68,68,0.15)'; e.currentTarget.style.color='#ef4444'; }}
            onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='rgba(255,255,255,0.3)'; }}
          >
            🚪
          </button>
        </div>
      </aside>

      {/* ── TOP NAV ──────────────────────────────────────────────── */}
      <nav style={{
        position: 'fixed',
        top: 0, left: 64, right: 0,
        height: 64,
        background: 'rgba(255,255,255,0.97)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid #e8eaed',
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        gap: 16,
        zIndex: 100,
        boxSizing: 'border-box',
      }}>
        {/* Logo text */}
        <div style={{ cursor:'pointer', flexShrink:0 }} onClick={() => navigate('home')}>
          <LogoFull size={30}/>
        </div>

        {/* Tab links */}
        <div style={{ display:'flex', gap:2, marginLeft:8 }}>
          {links.map(l => (
            <button
              key={l.page}
              onClick={() => navigate(l.page)}
              style={{
                padding: '7px 14px',
                borderRadius: 8,
                border: 'none',
                background: currentPage===l.page ? '#eef2ff' : 'transparent',
                color: currentPage===l.page ? '#6c63ff' : '#6b7280',
                fontSize: 13,
                fontWeight: currentPage===l.page ? 700 : 500,
                cursor: 'pointer',
                fontFamily: 'inherit',
                transition: 'all 0.15s',
                whiteSpace: 'nowrap',
              }}
            >
              {l.label}
            </button>
          ))}
        </div>

        {/* Right side */}
        <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:10 }}>
          {/* Notifications */}
          <div style={{ position:'relative' }} ref={notifRef}>
            <button
              onClick={() => { setNotifOpen(!notifOpen); setUserOpen(false); if(!notifOpen) markNotificationsRead(); }}
              style={{ width:36, height:36, borderRadius:10, border:'1px solid #e8eaed', background:'white', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', fontSize:16, position:'relative' }}
            >
              🔔
              {unreadCount > 0 && (
                <span style={{ position:'absolute', top:-2, right:-2, width:16, height:16, background:'#6c63ff', color:'white', borderRadius:'50%', fontSize:9, fontWeight:800, display:'flex', alignItems:'center', justifyContent:'center', border:'2px solid white' }}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            {notifOpen && (
              <div style={{ position:'absolute', top:'calc(100% + 8px)', right:0, background:'white', border:'1px solid #e8eaed', borderRadius:14, boxShadow:'0 20px 40px rgba(0,0,0,0.1)', width:320, zIndex:300, overflow:'hidden' }}>
                <div style={{ padding:'14px 18px', borderBottom:'1px solid #f1f5f9', display:'flex', justifyContent:'space-between', alignItems:'center', background:'#f8fafc' }}>
                  <span style={{ fontWeight:700, fontSize:14, color:'#0f172a' }}>Notifications</span>
                  {unreadCount > 0 && <span style={{ background:'#eef2ff', color:'#6c63ff', padding:'2px 8px', borderRadius:99, fontSize:11, fontWeight:700 }}>{unreadCount} new</span>}
                </div>
                {notifications.length === 0 ? (
                  <div style={{ padding:'28px 18px', textAlign:'center', color:'#94a3b8', fontSize:13 }}>All caught up! 🎉</div>
                ) : notifications.slice(0,6).map(n => (
                  <div key={n.id} style={{ padding:'11px 18px', borderBottom:'1px solid #f8fafc', background: n.read ? 'white' : '#fafbff', borderLeft: n.read ? 'none' : '3px solid #6c63ff', cursor:'pointer' }}>
                    <div style={{ fontSize:12, color:'#374151', lineHeight:1.5 }}>{n.message}</div>
                    <div style={{ fontSize:10, color:'#94a3b8', marginTop:3 }}>{n.time}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* User chip */}
          <div style={{ position:'relative' }} ref={userRef}>
            <button
              onClick={() => { setUserOpen(!userOpen); setNotifOpen(false); }}
              style={{ display:'flex', alignItems:'center', gap:8, padding:'5px 10px 5px 5px', borderRadius:10, border:'1px solid #e8eaed', background:'white', cursor:'pointer', transition:'all 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.background='#f8fafc'}
              onMouseLeave={e => e.currentTarget.style.background='white'}
            >
              <div style={{ width:30, height:30, borderRadius:8, background:ac(user?.name||''), display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:12, fontWeight:800, flexShrink:0 }}>
                {user?.avatar}
              </div>
              <div style={{ textAlign:'left' }}>
                <div style={{ fontSize:12, fontWeight:700, color:'#0f172a', lineHeight:1.2 }}>{user?.name?.split(' ')[0]}</div>
                <div style={{ fontSize:10, color:'#94a3b8', textTransform:'capitalize' }}>{user?.role}</div>
              </div>
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" style={{ color:'#94a3b8', flexShrink:0 }}>
                <path d="M2 3.5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>

            {userOpen && (
              <div style={{ position:'absolute', top:'calc(100% + 8px)', right:0, background:'white', border:'1px solid #e8eaed', borderRadius:14, boxShadow:'0 20px 40px rgba(0,0,0,0.1)', minWidth:200, zIndex:300, overflow:'hidden' }}>
                <div style={{ padding:'12px 16px', background:'#f8fafc', borderBottom:'1px solid #f1f5f9' }}>
                  <div style={{ fontSize:13, fontWeight:700, color:'#0f172a' }}>{user?.name}</div>
                  <div style={{ fontSize:11, color:'#94a3b8', marginTop:1 }}>{user?.email}</div>
                </div>
                {[
                  { icon:'👤', label:'My Profile',    action:()=>{ navigate('profile'); setUserOpen(false); } },
                  { icon:'📊', label:'Dashboard',      action:()=>{ navigate(user?.role==='doctor'?'doctor-dashboard':'dashboard'); setUserOpen(false); } },
                  { icon:'📅', label:'Appointments',   action:()=>{ navigate('my-appointments'); setUserOpen(false); } },
                ].map(item => (
                  <button key={item.label} onClick={item.action} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 16px', fontSize:13, color:'#374151', cursor:'pointer', border:'none', background:'none', width:'100%', textAlign:'left', fontFamily:'inherit', fontWeight:500 }}
                    onMouseEnter={e => e.currentTarget.style.background='#f8fafc'}
                    onMouseLeave={e => e.currentTarget.style.background='none'}
                  >
                    <span>{item.icon}</span>{item.label}
                  </button>
                ))}
                <div style={{ height:1, background:'#f1f5f9', margin:'4px 0' }}/>
                <button onClick={() => { logout(); setUserOpen(false); }} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 16px', fontSize:13, color:'#ef4444', cursor:'pointer', border:'none', background:'none', width:'100%', textAlign:'left', fontFamily:'inherit', fontWeight:500 }}
                  onMouseEnter={e => e.currentTarget.style.background='#fff1f2'}
                  onMouseLeave={e => e.currentTarget.style.background='none'}
                >
                  <span>🚪</span> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>
    </>
  );
}
