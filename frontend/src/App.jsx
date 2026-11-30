
import { useEffect, useState } from 'react';
import './App.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function App() {
  const [loggedIn, setLoggedIn] = useState(Boolean(localStorage.getItem('offertrust_token')));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [offers, setOffers] = useState([]);
  const [stats, setStats] = useState({});
  const [file, setFile] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = () => localStorage.getItem('offertrust_token');

  const loadData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token()}` };
      const [a, b] = await Promise.all([
        fetch(`${API}/offers`, { headers }),
        fetch(`${API}/stats`, { headers })
      ]);
      if (a.ok) {
        const data = await a.json();
        setOffers(Array.isArray(data) ? data : data.offers || []);
      }
      if (b.ok) setStats(await b.json());
    } catch {
      setMessage('Backend connection failed.');
    }
  };

  useEffect(() => {
    if (loggedIn) loadData();
  }, [loggedIn]);

  const login = async e => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      localStorage.setItem('offertrust_token', data.token);
      localStorage.setItem('offertrust_user', JSON.stringify(data.user));
      setLoggedIn(true);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('offertrust_token');
    localStorage.removeItem('offertrust_user');
    setLoggedIn(false);
    setOffers([]);
    setStats({});
    setPassword('');
  };

  const verifyOffer = async id => {
    try {
      const res = await fetch(`${API}/offers/${id}/verify`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token()}`
        },
        body: JSON.stringify({ remarks: 'Reviewed from OfferTrust dashboard' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Verification failed');
      setMessage('Offer verified successfully!');
      loadData();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const uploadDocument = async () => {
    if (!file) return setMessage('Please select a document first.');
    const body = new FormData();
    body.append('document', file);
    setLoading(true);
    setMessage('');
    setExtractedText('');
    try {
      const res = await fetch(`${API}/upload/offer`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token()}` },
        body
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Upload failed');
      setExtractedText(data.extractedText || 'No text found.');
      setMessage('Document processed successfully!');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const menu = [
    ['Dashboard', '◈'],
    ['Job Offers', '▤'],
    ['Verification', '✓'],
    ['Upload Document', '↑'],
    ['Candidates', '♙'],
    ['Reports', '▥']
  ];

  const status = o => o.verification_status || o.status || 'Pending';
  const name = o => o.candidate_name || o.full_name || 'Candidate';
  const company = o => o.company_name || 'Company';
  const role = o => o.job_title || o.role || 'Software Developer';
  const count = s => offers.filter(o => status(o).toLowerCase() === s.toLowerCase()).length;

  if (!loggedIn) {
    return (
      <div className="login-page">
        <div className="login-orb orb-one" />
        <div className="login-orb orb-two" />
        <section className="login-intro">
          <div className="brand"><span className="brand-symbol">◈</span> OFFERTRUST</div>
          <div className="eyebrow">TRUSTED EMPLOYMENT INTELLIGENCE</div>
          <h1>Trust every<br /><span>career move.</span></h1>
          <p>A smarter platform for employment offer verification, document intelligence and trusted hiring.</p>
          <div className="intro-pills">
            <span>✦ Secure workspace</span>
            <span>✦ Smart verification</span>
          </div>
          <div className="intro-decoration">◈</div>
        </section>

        <section className="login-side">
          <form className="login-card" onSubmit={login}>
            <div className="login-icon">◈</div>
            <div className="eyebrow">WELCOME BACK</div>
            <h2>Sign in to your space</h2>
            <p className="muted">Access your OfferTrust workspace</p>

            <label>Email address</label>
            <input type="email" value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email" required />

            <label>Password</label>
            <input type="password" value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password" required />

            <button className="primary-btn login-submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Enter workspace →'}
            </button>
            {message && <div className="notice error">{message}</div>}
            <div className="secure-note">◉ Protected OfferTrust Workspace</div>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="workspace">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <aside className="sidebar">
        <div className="brand sidebar-brand">
          <span className="brand-symbol">◈</span> OfferTrust
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="navigation">
          {menu.map(([item, icon]) => (
            <button key={item}
              className={`nav-item ${activeTab === item ? 'active' : ''}`}
              onClick={() => { setActiveTab(item); setMessage(''); }}>
              <span className="nav-icon">{icon}</span>
              <span>{item}</span>
              {activeTab === item && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-card">
            <div className="admin-avatar">A</div>
            <div><strong>Administrator</strong><small>Workspace active</small></div>
            <span className="online-dot" />
          </div>
          <button className="logout-btn" onClick={logout}>↪ Sign Out</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">OFFERTRUST <span>/</span> WORKSPACE</div>
            <h1>{activeTab}</h1>
            <p>Employment verification command center.</p>
          </div>
          <div className="top-actions">
            <div className="live-status"><span /> System online</div>
            <button className="refresh-btn" onClick={loadData}>↻ Refresh</button>
          </div>
        </header>

        {message && <div className="notice">{message}</div>}

        {activeTab === 'Dashboard' && <>
          <section className="hero-panel">
            <div className="hero-content">
              <div className="eyebrow">YOUR TRUST WORKSPACE</div>
              <h2>Welcome to <span>OfferTrust.</span></h2>
              <p>Monitor employment offers and verification activity from one intelligent workspace.</p>
              <button className="hero-button" onClick={() => setActiveTab('Verification')}>
                Explore verification <span>↗</span>
              </button>
            </div>
            <div className="hero-art">
              <div className="hero-ring ring-a" />
              <div className="hero-ring ring-b" />
              <div className="hero-core">◈</div>
              <div className="floating-chip chip-a">✦ Secure</div>
              <div className="floating-chip chip-b">✓ Trusted</div>
            </div>
            <div className="hero-glow" />
          </section>

          <div className="section-heading">
            <div><div className="eyebrow">LIVE OVERVIEW</div><h2>Workspace analytics</h2></div>
            <span className="period-tag">All time</span>
          </div>

          <section className="stats-grid">
            {[
              ['Total Offers', stats.total_offers ?? offers.length, '▤', 'All submissions', 'violet'],
              ['Verified', stats.verified ?? count('Verified'), '✓', 'Successfully verified', 'green'],
              ['Pending', stats.pending ?? count('Pending'), '◷', 'Awaiting review', 'blue'],
              ['Rejected', stats.rejected ?? count('Rejected'), '×', 'Rejected submissions', 'rose']
            ].map(([label, value, icon, sub, color]) => (
              <div className={`stat-card ${color}`} key={label}>
                <div className="stat-top"><span>{label}</span><span className="stat-icon">{icon}</span></div>
                <div className="stat-value">{value}</div>
                <div className="stat-sub">{sub}</div>
                <div className="stat-decoration" />
              </div>
            ))}
          </section>

          <section className="panel recent-panel">
            <div className="panel-heading">
              <div><div className="eyebrow">LATEST ACTIVITY</div><h2>Recent job offers</h2></div>
              <button className="text-button" onClick={() => setActiveTab('Job Offers')}>View all ↗</button>
            </div>
            <OfferTable offers={offers.slice(0, 5)} name={name}
              company={company} role={role} status={status} />
          </section>
        </>}

        {activeTab === 'Job Offers' && <section className="panel content-panel">
          <div className="panel-heading"><div><div className="eyebrow">EMPLOYMENT RECORDS</div><h2>All job offers</h2></div></div>
          <OfferTable offers={offers} name={name} company={company} role={role} status={status} />
        </section>}

        {activeTab === 'Verification' && <section className="panel content-panel">
          <div className="panel-heading"><div><div className="eyebrow">REVIEW CENTER</div><h2>Verification center</h2></div></div>
          <p className="muted">Review available employment offers and verify records.</p>
          <OfferTable offers={offers} name={name} company={company}
            role={role} status={status} onVerify={verifyOffer} />
        </section>}

        {activeTab === 'Upload Document' && <section className="panel content-panel upload-panel">
          <div className="eyebrow">DOCUMENT INTELLIGENCE</div>
          <h2>Upload an offer letter</h2>
          <p className="muted">Extract information from PDF or image documents.</p>
          <label className="drop-zone">
            <input type="file" accept=".pdf,.png,.jpg,.jpeg"
              onChange={e => setFile(e.target.files[0])} />
            <span className="upload-icon">↑</span>
            <strong>{file ? file.name : 'Choose a document'}</strong>
            <span>PDF, PNG or JPG · Maximum 10 MB</span>
            <span className="choose-file">Browse files</span>
          </label>
          <button disabled={loading} onClick={uploadDocument} className="primary-btn">
            {loading ? 'Processing...' : 'Upload & Extract →'}
          </button>
          {extractedText && <div className="extracted"><h3>Extracted text</h3><pre>{extractedText}</pre></div>}
        </section>}

        {activeTab === 'Candidates' && <section className="panel content-panel">
          <div className="eyebrow">PEOPLE DIRECTORY</div><h2>Candidate records</h2>
          <OfferTable offers={offers} name={name} company={company} role={role} status={status} />
        </section>}

        {activeTab === 'Reports' && <section className="panel content-panel">
          <div className="eyebrow">ANALYTICS</div><h2>Verification reports</h2>
          <div className="report-grid">
            {['Verified', 'Pending', 'Rejected'].map(s => (
              <div className="report-card" key={s}>
                <span>{s} offers</span><strong>{count(s)}</strong>
              </div>
            ))}
          </div>
        </section>}

        <footer>© 2026 OfferTrust · Employment Verification Platform</footer>
      </main>
    </div>
  );
}

function OfferTable({ offers, name, company, role, status, onVerify }) {
  if (!offers.length) return <div className="empty-state"><span>◈</span><h3>No offers found</h3><p>Records will appear here when available.</p></div>;

  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{['Candidate', 'Company', 'Position', 'Status', 'Action'].map(x => <th key={x}>{x}</th>)}</tr></thead>
        <tbody>
          {offers.map((o, i) => {
            const s = status(o);
            const cls = s.toLowerCase() === 'verified' ? 'verified'
              : s.toLowerCase() === 'rejected' ? 'rejected' : 'pending';
            return (
              <tr key={o.id || o.offer_id || i}>
                <td><strong>{name(o)}</strong></td>
                <td>{company(o)}</td>
                <td>{role(o)}</td>
                <td><span className={`status-pill ${cls}`}>{s}</span></td>
                <td>{onVerify && s !== 'Verified'
                  ? <button className="verify-btn" onClick={() => onVerify(o.id)}>Verify ↗</button>
                  : <span className="dash">—</span>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default App;
