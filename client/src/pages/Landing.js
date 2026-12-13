import React from 'react';
import { useApp } from '../context/AppContext';

const features = [
  { icon:'🎥', title:'HD Video Calls',         desc:'Crystal-clear consultations with board-certified doctors from home.', bg:'#eef2ff', ic:'#6c63ff' },
  { icon:'💬', title:'Secure Chat',             desc:'Encrypted messaging with your doctor before and after visits.',       bg:'#f0fdf4', ic:'#059669' },
  { icon:'📋', title:'Digital Prescriptions',   desc:'Receive e-prescriptions instantly after every consultation.',         bg:'#faf5ff', ic:'#9333ea' },
  { icon:'🗓️', title:'Instant Scheduling',       desc:'Book any slot in seconds with real-time availability.',              bg:'#fffbeb', ic:'#d97706' },
  { icon:'🔒', title:'HIPAA Compliant',          desc:'End-to-end encrypted. Your health data stays private.',              bg:'#fff1f2', ic:'#e11d48' },
  { icon:'⚡', title:'24 / 7 Access',            desc:'Qualified physicians available nights, weekends, and holidays.',     bg:'#ecfeff', ic:'#0891b2' },
];

const specialties = [
  { icon:'🩺', name:'General'      },
  { icon:'❤️', name:'Cardiology'   },
  { icon:'🧠', name:'Neurology'    },
  { icon:'🦷', name:'Dental'       },
  { icon:'👁️', name:'Ophthalmology'},
  { icon:'🦴', name:'Orthopedics'  },
  { icon:'🧬', name:'Dermatology'  },
  { icon:'🧘', name:'Psychiatry'   },
  { icon:'👶', name:'Pediatrics'   },
  { icon:'🩻', name:'Radiology'    },
];

const steps = [
  { n:'1', title:'Create Account',   desc:'Sign up free in 60 seconds. No credit card.' },
  { n:'2', title:'Find a Doctor',    desc:'Browse verified specialists by specialty and rating.' },
  { n:'3', title:'Book a Slot',      desc:'Pick the date and time that works for you.' },
  { n:'4', title:'Start Consulting', desc:'Join the video call and get your prescription.' },
];

const testimonials = [
  { name:'Amanda K.',  av:'AK', role:'Patient', text:'Got a prescription in 20 minutes. The doctor was incredibly thorough.', r:5, color:'#6c63ff' },
  { name:'Robert M.',  av:'RM', role:'Patient', text:'Best telemedicine experience I have ever had. Highly recommend.',       r:5, color:'#059669' },
  { name:'Linda S.',   av:'LS', role:'Patient', text:'Saved me hours at a clinic. Will use DocConnect again and again.',      r:5, color:'#9333ea' },
];

export default function Landing() {
  const { navigate, user } = useApp();

  return (
    <div>
      {/* ── HERO ──────────────────────────────────────────────── */}
      <section className="hero">
        {/* blobs */}
        <div className="hero-blob" style={{width:500,height:500,background:'rgba(108,99,255,0.18)',top:-150,left:-100}}/>
        <div className="hero-blob" style={{width:400,height:400,background:'rgba(6,182,212,0.1)',bottom:-100,right:-60}}/>

        <div style={{position:'relative',zIndex:1,maxWidth:1100,margin:'0 auto'}}>
          <div className="section-label" style={{margin:'0 auto 20px',width:'fit-content',background:'rgba(255,255,255,0.12)',color:'rgba(255,255,255,0.9)',borderColor:'transparent'}}>
            ⭐ Trusted by 50,000+ patients
          </div>

          <h1 className="hero-title" style={{color:'white'}}>
            See a Doctor Online<br/>
            <span className="hl">In Minutes, Not Hours</span>
          </h1>

          <p className="hero-sub">
            Connect with board-certified doctors via secure HD video call.<br/>
            Get prescriptions, diagnoses, and expert advice — without leaving home.
          </p>

          <div className="hero-actions">
            <button
              className="btn btn-accent btn-xl"
              style={{borderRadius:999,boxShadow:'0 8px 24px rgba(232,255,71,0.3)'}}
              onClick={()=>navigate(user?'doctors':'select-role')}
            >
              {user ? '🔍 Find a Doctor' : '🚀 Get Started Free'}
            </button>
            <button
              className="btn btn-xl"
              style={{background:'rgba(255,255,255,0.12)',color:'white',border:'2px solid rgba(255,255,255,0.3)',borderRadius:999,backdropFilter:'blur(8px)'}}
              onClick={()=>navigate('doctors')}
            >
              👨‍⚕️ Browse Doctors
            </button>
          </div>

          <div className="hero-stats">
            {[
              {num:'500+',   label:'Verified Doctors'},
              {num:'50K+',   label:'Patients Served'},
              {num:'4.9★',   label:'Average Rating'},
              {num:'< 5 min',label:'Wait Time'},
            ].map(s=>(
              <div key={s.label} className="hero-stat">
                <div className="hero-stat-num" style={{color:'white'}}>{s.num}</div>
                <div className="hero-stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SPECIALTIES ───────────────────────────────────────── */}
      <section style={{padding:'72px 32px',background:'white'}}>
        <div style={{maxWidth:1100,margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:44}}>
            <div className="section-label" style={{margin:'0 auto 14px'}}>🩺 Specialties</div>
            <h2 className="section-title">Browse by Specialty</h2>
            <p className="section-sub">Find the right specialist for every health need</p>
          </div>
          <div className="spec-grid">
            {specialties.map((s,i)=>(
              <div key={s.name} className="spec-card fade-up" style={{animationDelay:`${i*35}ms`}} onClick={()=>navigate('doctors')}>
                <span style={{fontSize:28}}>{s.icon}</span>
                <span style={{fontSize:12,fontWeight:700,color:'var(--text-2)'}}>{s.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ──────────────────────────────────────────── */}
      <section style={{padding:'80px 32px',background:'var(--bg)'}}>
        <div style={{maxWidth:1100,margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:52}}>
            <div className="section-label" style={{margin:'0 auto 14px'}}>✨ Features</div>
            <h2 className="section-title">Everything You Need</h2>
            <p className="section-sub">Complete healthcare experience, one platform</p>
          </div>
          <div className="grid-3" style={{gap:20}}>
            {features.map(f=>(
              <div key={f.title} className="feature-card" style={{background:f.bg,border:'1px solid transparent'}}>
                <div style={{width:52,height:52,borderRadius:14,background:f.ic,display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,color:'white',marginBottom:18}}>{f.icon}</div>
                <div style={{fontWeight:700,fontSize:15,marginBottom:8,color:'var(--text)'}}>{f.title}</div>
                <div style={{fontSize:13,color:'var(--text-2)',lineHeight:1.65}}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────────── */}
      <section style={{padding:'80px 32px',background:'white'}}>
        <div style={{maxWidth:1100,margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:52}}>
            <div className="section-label" style={{margin:'0 auto 14px'}}>🗺️ Process</div>
            <h2 className="section-title">How It Works</h2>
            <p className="section-sub">Get quality medical care in four simple steps</p>
          </div>
          <div className="grid-4" style={{gap:16}}>
            {steps.map(s=>(
              <div key={s.n} style={{textAlign:'center',padding:'28px 20px',background:'var(--bg)',borderRadius:20,border:'1px solid var(--border)'}}>
                <div className="step-num">{s.n}</div>
                <div style={{fontWeight:700,fontSize:15,marginBottom:8,color:'var(--text)'}}>{s.title}</div>
                <div style={{fontSize:13,color:'var(--text-2)',lineHeight:1.65}}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ──────────────────────────────────────── */}
      <section style={{padding:'80px 32px',background:'var(--bg)'}}>
        <div style={{maxWidth:1100,margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:52}}>
            <div className="section-label" style={{margin:'0 auto 14px'}}>💬 Reviews</div>
            <h2 className="section-title">What Patients Say</h2>
            <p className="section-sub">Real stories from real people</p>
          </div>
          <div className="grid-3" style={{gap:20}}>
            {testimonials.map(t=>(
              <div key={t.name} className="card card-pad fade-up" style={{padding:28}}>
                <div style={{display:'flex',gap:1,marginBottom:14}}>
                  {[...Array(t.r)].map((_,i)=><span key={i} style={{color:'#fbbf24',fontSize:16}}>★</span>)}
                </div>
                <p style={{fontSize:14,color:'var(--text-2)',lineHeight:1.75,marginBottom:20}}>"{t.text}"</p>
                <div style={{display:'flex',alignItems:'center',gap:12}}>
                  <div className="avatar avatar-sm" style={{background:t.color}}>{t.av}</div>
                  <div>
                    <div style={{fontWeight:700,fontSize:13}}>{t.name}</div>
                    <div style={{fontSize:11,color:'var(--text-3)'}}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────── */}
      <section style={{padding:'90px 32px',background:'linear-gradient(135deg,#1e1b4b,#4338ca,#6c63ff)',textAlign:'center',position:'relative',overflow:'hidden'}}>
        <div style={{position:'absolute',width:400,height:400,background:'rgba(255,255,255,0.04)',borderRadius:'50%',top:-100,right:-100}}/>
        <div style={{position:'relative',zIndex:1}}>
          <h2 style={{fontFamily:"'Sora',sans-serif",color:'white',fontSize:'clamp(1.6rem,3.5vw,2.5rem)',fontWeight:800,marginBottom:14,letterSpacing:'-0.02em'}}>
            Ready to See a Doctor Today?
          </h2>
          <p style={{color:'rgba(255,255,255,0.65)',fontSize:17,marginBottom:36,maxWidth:460,margin:'0 auto 36px'}}>
            Join 50,000+ patients who choose DocConnect for trusted, convenient healthcare.
          </p>
          <button
            className="btn btn-accent btn-xl"
            style={{borderRadius:999,boxShadow:'0 8px 24px rgba(232,255,71,0.25)'}}
            onClick={()=>navigate(user?'doctors':'select-role')}
          >
            {user ? '📅 Book a Consultation' : "🚀 Get Started — It's Free"}
          </button>
        </div>
      </section>

      {/* ── FOOTER ────────────────────────────────────────────── */}
      <footer>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:10,marginBottom:10}}>
          <div style={{width:34,height:34,background:'var(--brand)',borderRadius:9,display:'flex',alignItems:'center',justifyContent:'center',fontSize:17}}>🩺</div>
          <span style={{fontFamily:"'Sora',sans-serif",fontSize:17,fontWeight:800,color:'white'}}>DocConnect</span>
        </div>
        <p style={{fontSize:13,marginBottom:6}}>Quality healthcare, delivered digitally.</p>
        <p style={{fontSize:11,color:'#475569'}}>© 2026 DocConnect · Privacy Policy · Terms of Service</p>
      </footer>
    </div>
  );
}
