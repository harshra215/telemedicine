import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LogoIcon, LogoFull } from '../components/Logo';

/* ── Dark wrapper for auth screens ─────────────────────────────── */
function DarkWrap({ children }) {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg,#061a14 0%,#0d2b22 40%,#0f172a 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px 20px', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{position:'absolute',width:500,height:500,borderRadius:'50%',background:'rgba(16,185,129,0.07)',filter:'blur(80px)',top:-150,left:-100,pointerEvents:'none'}}/>
      <div style={{position:'absolute',width:400,height:400,borderRadius:'50%',background:'rgba(108,99,255,0.06)',filter:'blur(80px)',bottom:-100,right:-50,pointerEvents:'none'}}/>
      <div style={{position:'relative',zIndex:1,width:'100%',display:'flex',flexDirection:'column',alignItems:'center'}}>
        {children}
      </div>
    </div>
  );
}

function GlassCard({ children, maxWidth = 460 }) {
  return (
    <div style={{
      width:'100%', maxWidth,
      background:'rgba(255,255,255,0.05)',
      backdropFilter:'blur(24px)',
      WebkitBackdropFilter:'blur(24px)',
      border:'1px solid rgba(255,255,255,0.1)',
      borderRadius:24, padding:'36px 32px',
      boxShadow:'0 32px 64px rgba(0,0,0,0.5)',
    }}>
      {children}
    </div>
  );
}

function Err({ msg }) {
  if (!msg) return null;
  return (
    <div style={{background:'rgba(239,68,68,0.12)',border:'1px solid rgba(239,68,68,0.3)',color:'#fca5a5',padding:'11px 14px',borderRadius:10,fontSize:13,marginBottom:16,display:'flex',gap:8}}>
      <span>⚠</span><span>{msg}</span>
    </div>
  );
}

function DarkInput({ label, ...props }) {
  const [focus, setFocus] = useState(false);
  const accent = props['data-accent'] || '#10b981';
  return (
    <div style={{marginBottom:16}}>
      {label && <label style={{display:'block',fontSize:11,fontWeight:700,color:'rgba(255,255,255,0.5)',marginBottom:6,textTransform:'uppercase',letterSpacing:'0.07em'}}>{label}</label>}
      <input
        {...props}
        onFocus={e=>{setFocus(true); props.onFocus?.(e);}}
        onBlur={e=>{setFocus(false); props.onBlur?.(e);}}
        style={{
          width:'100%',padding:'11px 14px',
          background:'rgba(255,255,255,0.07)',
          border:`1.5px solid ${focus?accent:'rgba(255,255,255,0.1)'}`,
          borderRadius:10,fontSize:14,color:'white',outline:'none',
          fontFamily:'inherit',boxSizing:'border-box',
          boxShadow: focus ? `0 0 0 3px ${accent}20` : 'none',
          transition:'all 0.15s',
          ...props.style,
        }}
      />
    </div>
  );
}

/* ── ROLE SELECTOR ──────────────────────────────────────────────── */
export function RoleSelectPage() {
  const { navigate } = useApp();
  return (
    <DarkWrap>
      {/* Logo */}
      <div style={{marginBottom:40,textAlign:'center'}}>
        <div style={{display:'flex',justifyContent:'center',marginBottom:12}}>
          <LogoIcon size={56}/>
        </div>
        <div style={{fontFamily:"'Sora',sans-serif",fontSize:26,fontWeight:800,color:'white',letterSpacing:'-0.02em'}}>
          Doc<span style={{color:'#10b981'}}>connect</span>
        </div>
        <p style={{color:'rgba(255,255,255,0.4)',fontSize:13,marginTop:6}}>Quality healthcare, delivered digitally</p>
      </div>

      <div style={{width:'100%',maxWidth:600,textAlign:'center',marginBottom:32}}>
        <h2 style={{fontFamily:"'Sora',sans-serif",color:'white',fontSize:'clamp(1.3rem,3vw,1.8rem)',fontWeight:800,marginBottom:8,letterSpacing:'-0.02em'}}>
          How are you joining today?
        </h2>
        <p style={{color:'rgba(255,255,255,0.45)',fontSize:14}}>Choose your role to continue</p>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,width:'100%',maxWidth:600}}>
        {/* Patient */}
        <RoleCard
          icon="👤"
          title="Patient"
          desc="Book consultations, manage prescriptions and health records"
          accent="#6c63ff"
          accentLight="rgba(108,99,255,0.12)"
          btnText="Continue as Patient →"
          onClick={()=>navigate('login-patient')}
        />
        {/* Doctor */}
        <RoleCard
          icon="👨‍⚕️"
          title="Doctor"
          desc="Manage appointments, consult patients and write prescriptions"
          accent="#10b981"
          accentLight="rgba(16,185,129,0.1)"
          btnText="Continue as Doctor →"
          onClick={()=>navigate('login-doctor')}
        />
      </div>

      <p style={{color:'rgba(255,255,255,0.25)',fontSize:11,marginTop:28}}>
        © 2026 Docconnect · Secure & HIPAA Compliant
      </p>
    </DarkWrap>
  );
}

function RoleCard({ icon, title, desc, accent, accentLight, btnText, onClick }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={()=>setHover(true)}
      onMouseLeave={()=>setHover(false)}
      style={{
        cursor:'pointer',
        background: hover ? accentLight.replace('0.1','0.18').replace('0.12','0.2') : accentLight,
        border:`1.5px solid ${hover ? accent : accent+'50'}`,
        borderRadius:20,padding:'32px 22px',
        textAlign:'center',
        transition:'all 0.2s',
        transform: hover ? 'translateY(-4px)' : 'translateY(0)',
        boxShadow: hover ? `0 20px 40px ${accent}25` : 'none',
      }}
    >
      <div style={{width:68,height:68,background:`linear-gradient(135deg,${accent},${accent}cc)`,borderRadius:18,display:'flex',alignItems:'center',justifyContent:'center',fontSize:30,margin:'0 auto 16px',boxShadow:`0 8px 20px ${accent}40`}}>
        {icon}
      </div>
      <div style={{fontFamily:"'Sora',sans-serif",color:'white',fontSize:18,fontWeight:800,marginBottom:8}}>{title}</div>
      <div style={{color:'rgba(255,255,255,0.5)',fontSize:12,lineHeight:1.6,marginBottom:20}}>{desc}</div>
      <div style={{background:`linear-gradient(135deg,${accent},${accent}cc)`,color:'white',padding:'9px 18px',borderRadius:999,fontSize:12,fontWeight:700,display:'inline-block',boxShadow:`0 4px 12px ${accent}35`}}>
        {btnText}
      </div>
    </div>
  );
}

/* ── LOGIN ──────────────────────────────────────────────────────── */
export function LoginPage({ role }) {
  const { login, navigate } = useApp();
  const [form, setForm]       = useState({ email:'', password:'' });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const isDoctor = role === 'doctor';
  const accent   = isDoctor ? '#10b981' : '#6c63ff';

  const submit = async e => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const user = await login(form.email, form.password);
      if (user.role !== role) {
        setError(`This account is a ${user.role}, not a ${role}. Please use the correct login.`);
        return;
      }
      navigate(isDoctor ? 'doctor-dashboard' : 'dashboard');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <DarkWrap>
      {/* Top logo */}
      <div style={{marginBottom:28,display:'flex',justifyContent:'center'}}>
        <LogoFull size={32} dark/>
      </div>

      <GlassCard maxWidth={420}>
        {/* Back */}
        <button
          onClick={()=>navigate('select-role')}
          style={{background:'none',border:'none',color:'rgba(255,255,255,0.4)',cursor:'pointer',fontSize:12,padding:0,marginBottom:22,display:'flex',alignItems:'center',gap:5,fontFamily:'inherit',transition:'color 0.15s'}}
          onMouseEnter={e=>e.currentTarget.style.color='rgba(255,255,255,0.8)'}
          onMouseLeave={e=>e.currentTarget.style.color='rgba(255,255,255,0.4)'}
        >
          ← Back to role selection
        </button>

        {/* Header */}
        <div style={{textAlign:'center',marginBottom:26}}>
          <div style={{width:60,height:60,background:`linear-gradient(135deg,${accent},${accent}bb)`,borderRadius:16,display:'flex',alignItems:'center',justifyContent:'center',fontSize:28,margin:'0 auto 14px',boxShadow:`0 8px 20px ${accent}45`}}>
            {isDoctor ? '👨‍⚕️' : '👤'}
          </div>
          <h1 style={{fontFamily:"'Sora',sans-serif",fontSize:21,fontWeight:800,color:'white',letterSpacing:'-0.02em'}}>
            {isDoctor ? 'Doctor Sign In' : 'Patient Sign In'}
          </h1>
          <p style={{fontSize:13,color:'rgba(255,255,255,0.45)',marginTop:5}}>Welcome back to Docconnect</p>
        </div>

        <Err msg={error}/>

        <form onSubmit={submit}>
          <DarkInput label="Email Address" type="email" placeholder="you@example.com" value={form.email}
            onChange={e=>setForm({...form,email:e.target.value})} required autoComplete="email" data-accent={accent}/>
          <DarkInput label="Password" type="password" placeholder="Enter your password" value={form.password}
            onChange={e=>setForm({...form,password:e.target.value})} required autoComplete="current-password" data-accent={accent}/>
          <button type="submit" disabled={loading} style={{
            width:'100%',padding:13,background:`linear-gradient(135deg,${accent},${accent}bb)`,color:'white',
            border:'none',borderRadius:10,fontSize:14,fontWeight:700,cursor:loading?'not-allowed':'pointer',
            opacity:loading?0.65:1,fontFamily:'inherit',boxShadow:`0 4px 14px ${accent}40`,
            display:'flex',alignItems:'center',justifyContent:'center',gap:8,marginTop:4,
          }}>
            {loading ? <><span className="spinner spinner-sm"/>Signing in…</> : '🔑 Sign In'}
          </button>
        </form>

        <p style={{textAlign:'center',marginTop:18,fontSize:13,color:'rgba(255,255,255,0.4)'}}>
          No account?{' '}
          <button style={{background:'none',border:'none',color:accent,fontWeight:700,cursor:'pointer',fontSize:13,padding:0,fontFamily:'inherit'}}
            onClick={()=>navigate(isDoctor?'register-doctor':'register-patient')}>
            Register here →
          </button>
        </p>
      </GlassCard>
    </DarkWrap>
  );
}

/* ── REGISTER ───────────────────────────────────────────────────── */
export function RegisterPage({ role }) {
  const { register, navigate } = useApp();
  const [form, setForm]       = useState({ name:'', email:'', password:'', phone:'', dob:'', role: role||'patient' });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const isDoctor = (role||form.role) === 'doctor';
  const accent   = isDoctor ? '#10b981' : '#6c63ff';

  const submit = async e => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await register({ ...form, role: role||form.role });
      navigate(isDoctor ? 'doctor-dashboard' : 'dashboard');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <DarkWrap>
      <div style={{marginBottom:24,display:'flex',justifyContent:'center'}}>
        <LogoFull size={32} dark/>
      </div>

      <GlassCard maxWidth={480}>
        <button
          onClick={()=>navigate('select-role')}
          style={{background:'none',border:'none',color:'rgba(255,255,255,0.4)',cursor:'pointer',fontSize:12,padding:0,marginBottom:20,display:'flex',alignItems:'center',gap:5,fontFamily:'inherit'}}
          onMouseEnter={e=>e.currentTarget.style.color='rgba(255,255,255,0.8)'}
          onMouseLeave={e=>e.currentTarget.style.color='rgba(255,255,255,0.4)'}
        >
          ← Back to role selection
        </button>

        <div style={{textAlign:'center',marginBottom:22}}>
          <div style={{width:60,height:60,background:`linear-gradient(135deg,${accent},${accent}bb)`,borderRadius:16,display:'flex',alignItems:'center',justifyContent:'center',fontSize:28,margin:'0 auto 14px',boxShadow:`0 8px 20px ${accent}45`}}>
            {isDoctor ? '👨‍⚕️' : '✨'}
          </div>
          <h1 style={{fontFamily:"'Sora',sans-serif",fontSize:21,fontWeight:800,color:'white',letterSpacing:'-0.02em'}}>
            {isDoctor ? 'Create Doctor Account' : 'Create Patient Account'}
          </h1>
          <p style={{fontSize:13,color:'rgba(255,255,255,0.45)',marginTop:5}}>Join Docconnect — it's completely free</p>
        </div>

        <Err msg={error}/>

        <form onSubmit={submit}>
          <DarkInput label="Full Name" placeholder={isDoctor?'Dr. First Last':'First Last'}
            value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required data-accent={accent}/>
          <DarkInput label="Email Address" type="email" placeholder="you@example.com"
            value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required data-accent={accent}/>
          <DarkInput label="Password" type="password" placeholder="Minimum 6 characters"
            value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required minLength={6} data-accent={accent}/>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <DarkInput label="Phone" type="tel" placeholder="+1 555 0100"
              value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} data-accent={accent}/>
            <DarkInput label="Date of Birth" type="date" style={{colorScheme:'dark'}}
              value={form.dob} onChange={e=>setForm({...form,dob:e.target.value})} data-accent={accent}/>
          </div>
          <button type="submit" disabled={loading} style={{
            width:'100%',padding:13,background:`linear-gradient(135deg,${accent},${accent}bb)`,color:'white',
            border:'none',borderRadius:10,fontSize:14,fontWeight:700,cursor:loading?'not-allowed':'pointer',
            opacity:loading?0.65:1,fontFamily:'inherit',boxShadow:`0 4px 14px ${accent}40`,
            display:'flex',alignItems:'center',justifyContent:'center',gap:8,marginTop:4,
          }}>
            {loading ? <><span className="spinner spinner-sm"/>Creating account…</> : '🚀 Create Account'}
          </button>
        </form>

        <p style={{fontSize:11,color:'rgba(255,255,255,0.25)',textAlign:'center',marginTop:14,lineHeight:1.6}}>
          By signing up, you agree to our Terms of Service and Privacy Policy.
        </p>
        <p style={{textAlign:'center',marginTop:10,fontSize:13,color:'rgba(255,255,255,0.4)'}}>
          Already have an account?{' '}
          <button style={{background:'none',border:'none',color:accent,fontWeight:700,cursor:'pointer',fontSize:13,padding:0,fontFamily:'inherit'}}
            onClick={()=>navigate(isDoctor?'login-doctor':'login-patient')}>
            Sign in →
          </button>
        </p>
      </GlassCard>
    </DarkWrap>
  );
}
