import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { CalendarDays, Clock3, MapPin, ArrowUpRight, Menu, X, Leaf, Heart, Brain, Moon, Zap, ShieldCheck, Plus, Pencil, Trash2, LogOut, LockKeyhole, ExternalLink, Sparkles } from 'lucide-react';
import './styles.css';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
const COMMUNITY = 'https://tinyurl.com/Sda-aol-updates';
const DEFAULT_CONTACT = '8861007355 | 8905197105';

const sampleSessions = [
  {
    id: 'sample-1', title: 'Experience the Meditation', category: 'Free Experiential Session',
    description: 'Pause, breathe and experience the calm that meditation can bring to everyday life.',
    benefits: ['A calmer mind', 'Better focus', 'More positivity'], session_date: '', start_time: '8:30 AM', end_time: '9:30 AM',
    venue: 'Dream Hall, 2nd Floor, Phase 2 Clubhouse, Sobha Dream Acres',
    registration_url: 'https://tinyurl.com/3mxdrday', whatsapp_url: COMMUNITY, contact: DEFAULT_CONTACT,
    is_free: true, is_published: true
  }
];

function dateLabel(date) {
  if (!date) return 'Date to be announced';
  return new Date(date + 'T00:00:00').toLocaleDateString('en-IN', {weekday:'long', day:'numeric', month:'long', year:'numeric'});
}
function App() {
  const [sessions, setSessions] = useState(sampleSessions);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [adminOpen, setAdminOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');

  async function loadSessions() {
    if (!supabase) { setLoading(false); return; }
    const { data, error } = await supabase.from('sessions').select('*').eq('is_published', true).order('session_date', {ascending:true, nullsFirst:false});
    if (!error && data) setSessions(data);
    setLoading(false);
  }
  useEffect(() => {
    loadSessions();
    if (!supabase) return;
    supabase.auth.getSession().then(({data}) => setUser(data.session?.user ?? null));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => subscription.unsubscribe();
  }, []);
  useEffect(() => {
    async function checkAdmin() {
      if (!supabase || !user) { setIsAdmin(false); return; }
      const {data} = await supabase.from('admins').select('user_id').eq('user_id', user.id).maybeSingle();
      setIsAdmin(Boolean(data));
    }
    checkAdmin();
  }, [user]);
  useEffect(() => { if (isAdmin) loadSessionsAdmin(); }, [isAdmin]);
  async function loadSessionsAdmin() {
    if (!supabase) return;
    const {data} = await supabase.from('sessions').select('*').order('created_at', {ascending:false});
    if (data) setSessions(data);
  }
  const upcoming = useMemo(() => sessions.filter(s => !s.session_date || s.session_date >= new Date().toISOString().slice(0,10)), [sessions]);
  async function saveSession(form) {
    if (!supabase || !isAdmin) return;
    const payload = {...form, benefits: form.benefitsText.split(',').map(x=>x.trim()).filter(Boolean)};
    delete payload.benefitsText;
    const query = editing?.id && !String(editing.id).startsWith('sample-')
      ? supabase.from('sessions').update(payload).eq('id', editing.id)
      : supabase.from('sessions').insert(payload);
    const {error} = await query;
    if (error) { setNotice(error.message); return; }
    setNotice('Session saved successfully.');
    setEditing(null);
    await loadSessionsAdmin();
  }
  async function deleteSession(id) {
    if (!supabase || !isAdmin || !confirm('Delete this session?')) return;
    const {error} = await supabase.from('sessions').delete().eq('id', id);
    setNotice(error ? error.message : 'Session deleted.');
    await loadSessionsAdmin();
  }
  async function signOut() { await supabase?.auth.signOut(); setIsAdmin(false); setUser(null); }
  const openAdmin = () => { setAdminOpen(true); setMobileMenu(false); };

  return <div>
    <header className="header">
      <a className="brand" href="#home"><div className="brand-mark">☀</div><div><b>THE ART OF LIVING</b><small>SOBHA DREAM ACRES</small></div></a>
      <nav className={mobileMenu ? 'nav open' : 'nav'}>
        <a href="#sessions" onClick={()=>setMobileMenu(false)}>Sessions</a><a href="#benefits" onClick={()=>setMobileMenu(false)}>Benefits</a><a href="#about" onClick={()=>setMobileMenu(false)}>About</a>
        <a className="nav-cta" href={COMMUNITY} target="_blank" rel="noreferrer">Join WhatsApp <ArrowUpRight size={15}/></a>
      </nav>
      <button className="menu-btn" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu?<X/>:<Menu/>}</button>
    </header>

    <main>
      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={15}/> BREATHE • MEDITATE • BE HAPPY</div>
          <h1>A little pause.<br/><em>A happier you.</em></h1>
          <p>Make space for calm, clarity and positivity. Explore free meditation sessions and Art of Living programs in your community.</p>
          <div className="hero-actions"><a className="btn primary" href="#sessions">Explore sessions <ArrowUpRight size={17}/></a><a className="btn secondary" href={COMMUNITY} target="_blank" rel="noreferrer">Join our community</a></div>
          <div className="hero-note"><span className="pulse"></span> Welcoming beginners and experienced meditators</div>
        </div>
        <div className="hero-art">
          <div className="sun"></div><div className="horizon"></div>
          <div className="meditator"><div className="head"></div><div className="body"></div><div className="legs"></div></div>
          <div className="quote-card"><Leaf size={19}/><span>Give your mind<br/>a moment to breathe.</span></div>
        </div>
      </section>

      <section className="intro-strip"><div><span className="strip-kicker">YOUR COMMUNITY WELLNESS SPACE</span><h2>Find your next moment of calm.</h2></div><p>Simple practices. Supportive people. A healthier relationship with your mind.</p></section>

      <section className="section" id="sessions">
        <div className="section-head"><div><span className="eyebrow">WHAT'S HAPPENING</span><h2>Upcoming sessions</h2><p>Choose a session and reserve your place.</p></div><a className="text-link" href={COMMUNITY} target="_blank" rel="noreferrer">Get updates <ArrowUpRight size={16}/></a></div>
        {loading ? <div className="empty">Loading sessions…</div> : upcoming.length === 0 ? <div className="empty">New sessions will be announced soon. Join our WhatsApp community for updates.</div> :
          <div className="session-grid">{upcoming.map((s,i)=><SessionCard key={s.id} session={s} index={i}/>)}</div>}
      </section>

      <section className="benefits" id="benefits">
        <div className="benefit-title"><span className="eyebrow">SMALL PRACTICES, MEANINGFUL CHANGE</span><h2>Make room for<br/><em>well-being.</em></h2><p>Meditation can be a supportive part of a balanced routine. Start gently, at your own pace.</p></div>
        <div className="benefit-grid">
          <Benefit icon={<Brain/>} title="Calmer mind" text="Create a little space between you and everyday stress."/>
          <Benefit icon={<Heart/>} title="Emotional balance" text="Build awareness and respond to daily moments with more ease."/>
          <Benefit icon={<Moon/>} title="Restful routine" text="Make time to unwind and prepare for a more restful evening."/>
          <Benefit icon={<Zap/>} title="Focus & energy" text="Pause, reset and return to your day with renewed attention."/>
        </div>
        <p className="wellness-note">Meditation is a wellness practice, not a substitute for professional mental-health care.</p>
      </section>

      <section className="about" id="about"><div className="about-icon"><Leaf size={30}/></div><div><span className="eyebrow">A COMMUNITY INVITATION</span><h2>Begin with one peaceful hour.</h2><p>Whether you're curious about meditation or looking to build a regular practice, you're welcome to join us at Sobha Dream Acres.</p></div><a className="btn light" href={COMMUNITY} target="_blank" rel="noreferrer">Join WhatsApp community <ArrowUpRight size={16}/></a></section>
    </main>

    <footer><div className="footer-brand">☀ THE ART OF LIVING <small>SOBHA DREAM ACRES COMMUNITY</small></div><div className="footer-right"><span>Pause • Breathe • Be Happy</span><button className="admin-link" onClick={openAdmin}><LockKeyhole size={13}/> Admin</button></div></footer>

    {adminOpen && <AdminModal onClose={()=>{setAdminOpen(false);setEditing(null);setNotice('')}} user={user} isAdmin={isAdmin} sessions={sessions} editing={editing} setEditing={setEditing} onSave={saveSession} onDelete={deleteSession} onSignOut={signOut} notice={notice} setNotice={setNotice}/>}
  </div>;
}
function SessionCard({session:s,index}) {
  return <article className="session-card" style={{'--delay':`${index*80}ms`}}>
    <div className="card-top"><span className="tag">{s.is_free ? 'FREE SESSION' : (s.category || 'PROGRAM')}</span><span className="card-sun">✳</span></div>
    <h3>{s.title}</h3><p className="card-desc">{s.description}</p>
    <div className="session-meta"><div><CalendarDays size={17}/><span>{dateLabel(s.session_date)}</span></div><div><Clock3 size={17}/><span>{s.start_time}{s.end_time ? ` – ${s.end_time}` : ''}</span></div><div><MapPin size={17}/><span>{s.venue}</span></div></div>
    {s.benefits?.length>0 && <div className="mini-benefits">{s.benefits.slice(0,3).map(b=><span key={b}>{b}</span>)}</div>}
    <div className="card-actions">{s.registration_url ? <a className="btn primary small" href={s.registration_url} target="_blank" rel="noreferrer">Register <ArrowUpRight size={15}/></a> : <span className="coming">Registration details soon</span>}<a className="whatsapp-link" href={s.whatsapp_url || COMMUNITY} target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight size={14}/></a></div>
  </article>;
}
function Benefit({icon,title,text}) { return <div className="benefit-item"><div className="benefit-icon">{icon}</div><h3>{title}</h3><p>{text}</p></div>; }

function AdminModal({onClose,user,isAdmin,sessions,editing,setEditing,onSave,onDelete,onSignOut,notice,setNotice}) {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [authError,setAuthError]=useState('');
  async function login(e){e.preventDefault();setAuthError('');if(!supabase){setAuthError('Add your Supabase URL and anon key in .env.local first.');return;}const {error}=await supabase.auth.signInWithPassword({email,password});if(error)setAuthError(error.message);}
  if (!supabase) return <div className="modal-backdrop" onClick={onClose}><div className="modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={onClose}><X/></button><h2>Admin setup required</h2><p>Connect Supabase using the setup guide in README.md before signing in.</p></div></div>;
  return <div className="modal-backdrop" onClick={onClose}><div className="modal wide" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={onClose}><X/></button>
    {!user ? <><div className="modal-icon"><ShieldCheck/></div><h2>Admin sign in</h2><p>Sign in with your authorized administrator account.</p><form className="admin-form" onSubmit={login}><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>{authError&&<div className="error">{authError}</div>}<button className="btn primary full">Sign in securely</button></form></> :
    !isAdmin ? <><h2>Access not authorized</h2><p>This account is not listed as a website administrator.</p><button className="btn secondary" onClick={onSignOut}>Sign out</button></> :
    <><div className="admin-head"><div><span className="eyebrow">CONTROL PANEL</span><h2>Manage sessions</h2><p>{user.email}</p></div><button className="btn secondary small" onClick={onSignOut}><LogOut size={15}/> Sign out</button></div>
      {notice&&<div className="notice">{notice}</div>}
      {editing ? <SessionEditor key={editing.id || 'new'} session={editing} onCancel={()=>setEditing(null)} onSave={onSave}/> :
      <><button className="btn primary" onClick={()=>setEditing({title:'',category:'Free Experiential Session',description:'',benefits:[],session_date:'',start_time:'8:30 AM',end_time:'9:30 AM',venue:'Dream Hall, 2nd Floor, Phase 2 Clubhouse, Sobha Dream Acres',registration_url:'',whatsapp_url:COMMUNITY,contact:DEFAULT_CONTACT,is_free:true,is_published:true})}><Plus size={17}/> Add session</button>
      <div className="admin-list">{sessions.filter(s=>!String(s.id).startsWith('sample-')).map(s=><div className="admin-row" key={s.id}><div><b>{s.title}</b><small>{dateLabel(s.session_date)} · {s.is_published?'Published':'Draft'}</small></div><div className="row-actions"><button onClick={()=>setEditing({...s,benefitsText:(s.benefits||[]).join(', ')})}><Pencil size={16}/></button><button onClick={()=>onDelete(s.id)}><Trash2 size={16}/></button></div></div>)}</div></>}
    </>}
  </div></div>;
}
function SessionEditor({session:s,onCancel,onSave}) {
  const [form,setForm]=useState({...s,benefitsText:s.benefitsText ?? (s.benefits||[]).join(', ')});
  const change=(k,v)=>setForm(f=>({...f,[k]:v}));
  return <form className="admin-form editor" onSubmit={e=>{e.preventDefault();onSave(form);}}>
    <h3>{s.id?'Edit session':'New session'}</h3>
    <label>Session title<input value={form.title} onChange={e=>change('title',e.target.value)} required/></label>
    <label>Program / category<input value={form.category} onChange={e=>change('category',e.target.value)}/></label>
    <label>Description<textarea value={form.description} onChange={e=>change('description',e.target.value)} rows="2"/></label>
    <label>Benefits (comma separated)<input value={form.benefitsText} onChange={e=>change('benefitsText',e.target.value)}/></label>
    <div className="form-two"><label>Date<input type="date" value={form.session_date||''} onChange={e=>change('session_date',e.target.value||null)}/></label><label>Start time<input value={form.start_time} onChange={e=>change('start_time',e.target.value)}/></label></div>
    <div className="form-two"><label>End time<input value={form.end_time} onChange={e=>change('end_time',e.target.value)}/></label><label>Venue<input value={form.venue} onChange={e=>change('venue',e.target.value)}/></label></div>
    <label>Registration URL<input type="url" value={form.registration_url} onChange={e=>change('registration_url',e.target.value)}/></label>
    <label>WhatsApp URL<input type="url" value={form.whatsapp_url} onChange={e=>change('whatsapp_url',e.target.value)}/></label>
    <label>Contact numbers<input value={form.contact} onChange={e=>change('contact',e.target.value)}/></label>
    <div className="checks"><label><input type="checkbox" checked={form.is_free} onChange={e=>change('is_free',e.target.checked)}/> Free session</label><label><input type="checkbox" checked={form.is_published} onChange={e=>change('is_published',e.target.checked)}/> Publish on website</label></div>
    <div className="form-actions"><button type="button" className="btn secondary" onClick={onCancel}>Cancel</button><button className="btn primary">Save session</button></div>
  </form>;
}
createRoot(document.getElementById('root')).render(<App/>);
