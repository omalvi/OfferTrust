
import { useEffect, useState } from 'react';
import './App.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const theme = {
  bg: '#080910',
  panel: '#11121d',
  border: '#25263a',
  purple: '#9061ff',
  muted: '#9293aa',
  text: '#f5f4fc'
};

function App() {
  const [loggedIn, setLoggedIn] = useState(
    Boolean(localStorage.getItem('offertrust_token'))
  );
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
        body: JSON.stringify({
          remarks: 'Reviewed from OfferTrust dashboard'
        })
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
    ['Dashboard', '▦'],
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

  const card = {
    background: 'linear-gradient(145deg,#171827,#10111b)',
    border: `1px solid ${theme.border}`,
    borderRadius: 17,
    padding: 22,
    boxShadow: '0 12px 35px #0003'
  };

  const button = {
    background: 'linear-gradient(110deg,#7739e8,#3977ed)',
    color: 'white',
    border: 0,
    padding: '11px 17px',
    borderRadius: 10,
    cursor: 'pointer',
    fontWeight: 700
  };

  const input = {
    width: '100%',
    padding: 13,
    background: '#0b0c17',
    border: '1px solid #34344c',
    color: 'white',
    borderRadius: 10,
    marginTop: 8,
    boxSizing: 'border-box'
  };

  if (!loggedIn) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'radial-gradient(ellipse at 15% 10%,#33205e,transparent 42%),#080910',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))',
        color: 'white',
        fontFamily: 'Inter,Arial,sans-serif'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '8%',
          minHeight: 400
        }}>
          <div style={{ fontSize: 23, color: '#b79aff', fontWeight: 800 }}>
            ◈ OFFERTRUST
          </div>
          <h1 style={{ fontSize: 'clamp(38px,5vw,65px)', lineHeight: 1.1 }}>
            Trust every<br />
            <span style={{ color: '#a78bfa' }}>career move.</span>
          </h1>
          <p style={{ color: '#a4a3ba', fontSize: 17, lineHeight: 1.8, maxWidth: 440 }}>
            A smarter platform for employment offer verification, document intelligence and trusted hiring.
          </p>
          <div style={{ color: '#8f80c5', marginTop: 25 }}>
            ● Secure workspace　 ● Smart document processing
          </div>
        </div>

        <div style={{
          display: 'grid',
          placeItems: 'center',
          padding: 25
        }}>
          <form onSubmit={login} style={{
            ...card,
            width: '100%',
            maxWidth: 420,
            padding: 35,
            boxSizing: 'border-box'
          }}>
            <div style={{ fontSize: 32, textAlign: 'center' }}>◈</div>
            <h2 style={{ textAlign: 'center', fontSize: 27 }}>Welcome back</h2>
            <p style={{ textAlign: 'center', color: theme.muted }}>
              Sign in to your OfferTrust workspace
            </p>
            <label>Email address</label>
            <input style={input} type="email" value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email" required />
            <label style={{ display: 'block', marginTop: 20 }}>Password</label>
            <input style={input} type="password" value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password" required />
            <button disabled={loading} style={{
              ...button, width: '100%', marginTop: 25, padding: 14
            }}>
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
            {message && <p style={{ color: '#fb8d9b' }}>{message}</p>}
            <p style={{ textAlign: 'center', color: '#77788f', fontSize: 12, marginTop: 25 }}>
              Protected OfferTrust Workspace
            </p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: theme.bg,
      color: theme.text,
      fontFamily: 'Inter,Arial,sans-serif'
    }}>
      <aside style={{
        width: 245,
        flexShrink: 0,
        background: '#10111b',
        borderRight: `1px solid ${theme.border}`,
        padding: 22,
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box'
      }}>
        <div style={{
          fontSize: 23,
          fontWeight: 800,
          color: '#b99aff',
          marginBottom: 45
        }}>◈ OfferTrust</div>

        <p style={{
          color: '#77788f',
          fontSize: 10,
          letterSpacing: 2,
          fontWeight: 800
        }}>MAIN MENU</p>

        {menu.map(([item, icon]) => (
          <button key={item} onClick={() => {
            setActiveTab(item);
            setMessage('');
          }} style={{
            padding: '14px 13px',
            marginBottom: 7,
            border: 0,
            borderRadius: 11,
            textAlign: 'left',
            color: activeTab === item ? '#fff' : '#999ab1',
            background: activeTab === item
              ? 'linear-gradient(100deg,#6034a7,#302452)'
              : 'transparent',
            cursor: 'pointer',
            fontSize: 14,
            fontWeight: activeTab === item ? 700 : 500
          }}>
            <span style={{ marginRight: 13 }}>{icon}</span>{item}
          </button>
        ))}

        <div style={{ marginTop: 'auto' }}>
          <div style={{
            background: '#191a29',
            border: `1px solid ${theme.border}`,
            padding: 14,
            borderRadius: 12,
            marginBottom: 14
          }}>
            <div style={{ color: '#b99aff', fontWeight: 700 }}>● Admin</div>
            <small style={{ color: theme.muted }}>Workspace active</small>
          </div>
          <button onClick={logout} style={{
            ...button, width: '100%', background: '#321c2a', color: '#ffabbc'
          }}>↪ Sign Out</button>
        </div>
      </aside>

      <main style={{
        flex: 1,
        minWidth: 0,
        padding: '30px clamp(16px,3vw,38px)'
      }}>
        <header style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 15,
          borderBottom: `1px solid ${theme.border}`,
          paddingBottom: 22
        }}>
          <div>
            <p style={{ color: theme.purple, fontSize: 11, letterSpacing: 2 }}>
              OFFERTRUST / WORKSPACE
            </p>
            <h1 style={{ fontSize: 28, margin: '5px 0' }}>{activeTab}</h1>
            <p style={{ color: theme.muted, margin: 0, fontSize: 13 }}>
              Your employment verification command center.
            </p>
          </div>
          <button onClick={loadData} style={button}>↻ Refresh</button>
        </header>

        {message && (
          <div style={{
            ...card, marginTop: 20, color: '#c5aaff', fontSize: 14
          }}>{message}</div>
        )}

        {activeTab === 'Dashboard' && <>
          <div style={{
            ...card,
            marginTop: 25,
            background: 'radial-gradient(ellipse at right,#3b286b,#171827 65%)'
          }}>
            <p style={{ color: '#c7aaff', fontSize: 12 }}>OVERVIEW</p>
            <h2 style={{ fontSize: 26, margin: '8px 0' }}>
              Welcome to OfferTrust
            </h2>
            <p style={{ color: '#c2bdd3', marginBottom: 0 }}>
              Monitor employment offers and verification activity from one place.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
            gap: 17,
            marginTop: 22
          }}>
            {[
              ['Total Offers', stats.total_offers ?? offers.length, '▤'],
              ['Verified', stats.verified ?? count('Verified'), '✓'],
              ['Pending', stats.pending ?? count('Pending'), '◷'],
              ['Rejected', stats.rejected ?? count('Rejected'), '⚑']
            ].map(([label, value, icon]) => (
              <div key={label} style={card}>
                <div style={{ color: theme.purple, fontSize: 25 }}>{icon}</div>
                <h2 style={{ fontSize: 34, margin: '15px 0 5px' }}>{value}</h2>
                <span style={{ color: theme.muted, fontSize: 13 }}>{label}</span>
              </div>
            ))}
          </div>

          <div style={{ ...card, marginTop: 23 }}>
            <h2>Recent Job Offers</h2>
            <OfferTable offers={offers.slice(0, 5)} name={name}
              company={company} role={role} status={status} />
          </div>
        </>}

        {activeTab === 'Job Offers' && <div style={{ ...card, marginTop: 25 }}>
          <h2>All Job Offers</h2>
          <OfferTable offers={offers} name={name} company={company}
            role={role} status={status} />
        </div>}

        {activeTab === 'Verification' && <div style={{ ...card, marginTop: 25 }}>
          <h2>Verification Center</h2>
          <p style={{ color: theme.muted }}>Review available employment offers.</p>
          <OfferTable offers={offers} name={name} company={company}
            role={role} status={status} onVerify={verifyOffer} />
        </div>}

        {activeTab === 'Upload Document' && <div style={{
          ...card, marginTop: 25, maxWidth: 850
        }}>
          <h2>Document Intelligence</h2>
          <p style={{ color: theme.muted }}>
            Upload an offer letter to extract its text using OCR.
          </p>
          <div style={{
            border: '2px dashed #514477',
            borderRadius: 15,
            textAlign: 'center',
            padding: 35,
            marginTop: 20,
            background: '#0c0d18'
          }}>
            <div style={{ fontSize: 43 }}>📄</div>
            <h3>Upload your offer letter</h3>
            <p style={{ color: theme.muted, fontSize: 13 }}>
              PDF, PNG or JPG · Maximum 10 MB
            </p>
            <input type="file" accept=".pdf,.png,.jpg,.jpeg"
              onChange={e => setFile(e.target.files[0])}
              style={{ maxWidth: '100%' }} />
            {file && <p style={{ color: '#c5aaff' }}>{file.name}</p>}
          </div>
          <button disabled={loading} onClick={uploadDocument}
            style={{ ...button, marginTop: 20 }}>
            {loading ? 'Processing...' : '↑ Upload & Extract'}
          </button>
          {extractedText && <div style={{ marginTop: 25 }}>
            <h3>Extracted Text</h3>
            <pre style={{
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
              background: '#090a12',
              border: `1px solid ${theme.border}`,
              padding: 18,
              borderRadius: 12,
              maxHeight: 350,
              overflow: 'auto',
              color: '#c9c9dc'
            }}>{extractedText}</pre>
          </div>}
        </div>}

        {activeTab === 'Candidates' && <div style={{ ...card, marginTop: 25 }}>
          <h2>Candidate Records</h2>
          <p style={{ color: theme.muted }}>
            Candidates associated with available offers.
          </p>
          <OfferTable offers={offers} name={name} company={company}
            role={role} status={status} />
        </div>}

        {activeTab === 'Reports' && <div style={{ ...card, marginTop: 25 }}>
          <h2>Verification Reports</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))',
            gap: 15
          }}>
            {['Verified', 'Pending', 'Rejected'].map(s => (
              <div key={s} style={{
                background: '#0b0c17',
                border: `1px solid ${theme.border}`,
                padding: 20,
                borderRadius: 13
              }}>
                <h2 style={{ fontSize: 30 }}>{count(s)}</h2>
                <p style={{ color: theme.muted }}>{s} Offers</p>
              </div>
            ))}
          </div>
        </div>}

        <footer style={{
          color: '#65667e',
          fontSize: 12,
          padding: '35px 0 10px',
          textAlign: 'center'
        }}>© 2026 OfferTrust · Employment Verification Platform</footer>
      </main>
    </div>
  );
}

function OfferTable({ offers, name, company, role, status, onVerify }) {
  if (!offers.length) return (
    <p style={{ color: '#9293aa' }}>No offers found.</p>
  );

  return (
    <div style={{ overflowX: 'auto', marginTop: 15 }}>
      <table style={{
        width: '100%',
        minWidth: 570,
        borderCollapse: 'collapse',
        textAlign: 'left'
      }}>
        <thead>
          <tr style={{ color: '#999ab1', fontSize: 12 }}>
            {['Candidate', 'Company', 'Position', 'Status', 'Action'].map(x =>
              <th key={x} style={{
                padding: 14,
                borderBottom: '1px solid #303147'
              }}>{x}</th>
            )}
          </tr>
        </thead>
        <tbody>
          {offers.map((o, i) => {
            const s = status(o);
            const color = s === 'Verified' ? '#4ade80'
              : s === 'Rejected' ? '#fb7185' : '#fbbf24';
            return (
              <tr key={o.id || o.offer_id || i}>
                {[name(o), company(o), role(o)].map((v, j) =>
                  <td key={j} style={{
                    padding: 14,
                    borderBottom: '1px solid #25263a',
                    color: '#deddeb',
                    fontSize: 13
                  }}>{v}</td>
                )}
                <td style={{
                  padding: 14,
                  borderBottom: '1px solid #25263a'
                }}>
                  <span style={{
                    color,
                    background: `${color}18`,
                    padding: '6px 10px',
                    borderRadius: 20,
                    fontSize: 12
                  }}>{s}</span>
                </td>
                <td style={{
                  padding: 14,
                  borderBottom: '1px solid #25263a'
                }}>
                  {onVerify && s !== 'Verified'
                    ? <button onClick={() => onVerify(o.id)}
                      style={{
                        background: '#6034a7',
                        color: 'white',
                        border: 0,
                        borderRadius: 8,
                        padding: '8px 12px',
                        cursor: 'pointer'
                      }}>Verify</button>
                    : '—'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default App;
