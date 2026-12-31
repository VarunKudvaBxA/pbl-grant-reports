import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const pct = (v) => `${(v * 100).toFixed(1)}%`;
const get = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error('Could not load data. Check that the API is running.'); return r.json(); };

const Table = ({ head, rows }) => (
  <div className="scroll"><table><thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows}</tbody></table></div>);

function App() {
  const [grants, setGrants] = useState([]);
  const [id, setId] = useState('');
  const [month, setMonth] = useState('2025-09');
  const [data, setData] = useState(null);
  const [district, setDistrict] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { get('/api/grants').then(g => {
    if (!g.length) return setError('No data yet. Run npm run seed in the server folder.');
    setGrants(g); setId(g[0].grant_id); }).catch(e => setError(e.message)); }, []);
  useEffect(() => {
    if (!id) return;
    let live = true;
    setData(null); setDistrict(''); setError('');
    get(`/api/grants/${id}/${month}`).then(d => live && setData(d)).catch(e => live && setError(e.message));
    return () => { live = false; };
  }, [id, month]);

  const unique = (k) => [...new Set(grants.map(g => g[k]))];
  const areaRows = (list, drill) => list.map(a => (
    <tr key={a._id}><td>{drill ? <button onClick={() => setDistrict(a._id)}>{a._id}</button> : a._id}</td>
      <td>{a.schools}</td><td>{pct(a.completion)}</td><td>{pct(a.evidenceRate)}</td><td>{pct(a.attendanceRate)}</td></tr>));
  const areaHead = ['Area', 'Schools', 'PBL completion', 'Evidence', 'Attendance'];
  let body = <p>{error || 'Loading…'}</p>;

  if (data && !error) {
    const { report: r, finance, media, byDistrict, byBlock } = data;
    const sum = (k) => finance.reduce((t, f) => t + f[k], 0);
    const used = sum('cumulative_utilized_units') / sum('approved_budget_units');
    body = <>
      <p><strong className="status">{r.risk_status}</strong> {r.report_status}. Due {r.report_due_date}.</p>
      <dl>{[['PBL completion', r.pbl_completion_rate], ['Evidence submitted', r.evidence_submission_rate],
        ['Attendance', r.attendance_rate], ['Budget used to date', used]].map(([label, v]) =>
        <div key={label}><dt>{label}</dt><dd>{pct(v)}</dd><meter min="0" max="1" value={v} /></div>)}</dl>

      <h2>Report draft</h2>
      <p>{r.draft_report_text}</p>
      <p>{r.milestone_summary}</p>

      <h2>{district ? `Blocks in ${district}` : 'Districts, lowest completion first'}</h2>
      {district && <button onClick={() => setDistrict('')}>Back to all districts</button>}
      <Table head={areaHead} rows={district
        ? areaRows(byBlock.filter(b => b.district === district))
        : areaRows(byDistrict, true)} />

      <h2>Budget (units)</h2>
      <Table head={['Budget line', 'Approved', 'This month', 'To date', 'Note']} rows={finance.map(f =>
        <tr key={f.budget_line}><td>{f.budget_line}</td><td>{f.approved_budget_units}</td>
          <td>{f.monthly_utilized_units}</td><td>{f.cumulative_utilized_units}</td><td>{f.finance_note}</td></tr>)} />

      <h2>Evidence and media</h2>
      {!media.length && <p>No media for this month. Try another month.</p>}
      <div className="media">{media.map(m => <figure key={m.record_id}>
        <img src={`/images/${m.file_name}`} alt={m.summary_or_caption} />
        <figcaption>{m.title} ({m.district}). {m.usage_note}</figcaption></figure>)}</div>
    </>;
  }

  return <main>
    <header><h1>PBL grant reports</h1>
      <label>Grant <select value={id} onChange={e => setId(e.target.value)}>
        {unique('grant_id').map(g => <option key={g}>{g}</option>)}</select></label>
      <label>Month <select value={month} onChange={e => setMonth(e.target.value)}>
        {unique('reporting_month').sort().map(m => <option key={m}>{m}</option>)}</select></label>
    </header>
    {body}
  </main>;
}
createRoot(document.getElementById('root')).render(<App />);
