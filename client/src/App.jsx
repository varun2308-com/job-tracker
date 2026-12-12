import { useEffect, useState } from 'react';
import * as api from './api.js';
import { nextAction, responseRate } from './insights.js';
import SkillMatch from './SkillMatch.jsx';

const STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];
const EMPTY = { company: '', role: '', status: 'Applied', deadline: '', notes: '' };

export default function App() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState({ text: '', isError: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  function handleDrop(e, status) {
    e.preventDefault();
    const item = items.find((i) => i._id === e.dataTransfer.getData('text/plain'));
    if (item && item.status !== status) changeStatus(item, status);
  }

  // Hide the popup after 3 seconds
  useEffect(() => {
    if (!message.text) return;
    const timer = setTimeout(() => setMessage({ text: '', isError: false }), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  const showError = (err) => setMessage({ text: err.message, isError: true });
  const showInfo = (text) => setMessage({ text, isError: false });
  const replace = (saved) => setItems((list) => list.map((i) => (i._id === saved._id ? saved : i)));

  useEffect(() => {
    api.getAll().then(setItems).catch(showError).finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function resetForm() {
    setForm(EMPTY);
    setEditingId(null);
  }

  function startEdit({ _id, company, role, status, deadline, notes }) {
    setEditingId(_id);
    setForm({ company, role, status, deadline: deadline?.slice(0, 10) || '', notes: notes || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        replace(await api.update(editingId, form));
        showInfo('Changes saved');
      } else {
        const saved = await api.create(form);
        setItems((list) => [saved, ...list]);
        showInfo('Application added');
      }
      resetForm();
    } catch (err) {
      showError(err);
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(item, status) {
    try {
      replace(await api.update(item._id, { ...item, status }));
      showInfo(`${item.company} moved to ${status}`);
    } catch (err) {
      showError(err);
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete the ${item.company} application?`)) return;
    try {
      await api.remove(item._id);
      setItems((list) => list.filter((i) => i._id !== item._id));
      if (editingId === item._id) resetForm();
      showInfo('Application deleted');
    } catch (err) {
      showError(err);
    }
  }

  function exportCsv() {
    const rows = [
      ['Company', 'Role', 'Status', 'Deadline', 'Notes'],
      ...items.map((item) => [
        item.company,
        item.role,
        item.status,
        item.deadline?.slice(0, 10) || '',
        item.notes || '',
      ]),
    ];
    const csv = rows
      .map((row) => row.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'applications.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  async function copyFollowUp({ company, role }) {
    const text = `Subject: Following up on my ${role} application\n\nDear ${company} Hiring Team,\n\nI applied for the ${role} position and wanted to ask about the status of my application. I remain very interested and would be glad to share any further details.\n\nThank you,\n`;
    try {
      await navigator.clipboard.writeText(text);
      showInfo('Follow-up email copied');
    } catch {
      showError(new Error('Could not copy. Allow clipboard access and try again.'));
    }
  }

  const term = search.toLowerCase();
  const visible = items.filter((i) => `${i.company} ${i.role}`.toLowerCase().includes(term));
  const actions = items
    .map((item) => ({ item, action: nextAction(item) }))
    .filter((a) => a.action)
    .sort((a, b) => a.action.rank - b.action.rank);
  const count = (status) => items.filter((i) => i.status === status).length;

  return (
    <>
      <header>
        <button className="theme" onClick={() => setDark(!dark)}>{dark ? 'Light mode' : 'Dark mode'}</button>
        <h1>Job Application Tracker</h1>
        <dl>
          <div><dt>Applications</dt><dd>{items.length}</dd></div>
          <div><dt>Interviews</dt><dd>{count('Interview')}</dd></div>
          <div><dt>Offers</dt><dd>{count('Offer')}</dd></div>
          <div><dt>Response rate</dt><dd>{responseRate(items)}%</dd></div>
        </dl>
      </header>

      <main>
        <form onSubmit={handleSubmit}>
          <input name="company" placeholder="Company" aria-label="Company" value={form.company} onChange={handleChange} required maxLength={100} />
          <input name="role" placeholder="Role" aria-label="Role" value={form.role} onChange={handleChange} required maxLength={100} />
          <select name="status" aria-label="Status" value={form.status} onChange={handleChange}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <input type="date" name="deadline" aria-label="Deadline" title="Deadline" value={form.deadline} onChange={handleChange} />
          <input name="notes" placeholder="Notes (optional)" aria-label="Notes" value={form.notes} onChange={handleChange} maxLength={500} />
          <button disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Add application'}</button>
          {editingId && <button type="button" className="plain" onClick={resetForm}>Cancel</button>}
        </form>

        {message.text && <p className={message.isError ? 'message error' : 'message'} role="status">{message.text}</p>}

        {actions.length > 0 && (
          <section className="next">
            <h2>What to do next</h2>
            {actions.slice(0, 4).map(({ item, action }) => (
              <p key={item._id} className={action.urgent ? 'urgent' : ''}>
                <span><strong>{item.company}</strong>: {action.text}</span>
                {action.followUp && <button className="plain" onClick={() => copyFollowUp(item)}>Copy follow-up email</button>}
              </p>
            ))}
          </section>
        )}

        <SkillMatch />

        <button onClick={exportCsv} disabled={loading}>Export CSV</button>
        <input className="search" placeholder="Search company or role" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
        {loading && <p>Loading…</p>}

        <div className="board">
          {STATUSES.map((status) => {
            const column = visible.filter((i) => i.status === status);
            return (
              <section key={status} className={`column ${status.toLowerCase()}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => handleDrop(e, status)}>
                <h2>{status} <span>{column.length}</span></h2>
                {column.length === 0 && <p className="empty">Nothing here yet</p>}
                {column.map((item) => (
                  <article key={item._id} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', item._id)}>
                    <h3>{item.company}</h3>
                    <p>{item.role}</p>
                    {item.deadline && <small>Deadline: {new Date(item.deadline).toLocaleDateString('en-IN', { timeZone: 'UTC' })}</small>}
                    {item.notes && <small>{item.notes}</small>}
                    <select aria-label={`Move ${item.company}`} value={item.status} onChange={(e) => changeStatus(item, e.target.value)}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                    <div>
                      <button className="plain" onClick={() => startEdit(item)}>Edit</button>
                      <button className="plain danger" onClick={() => handleDelete(item)}>Delete</button>
                    </div>
                  </article>
                ))}
              </section>
            );
          })}
        </div>
      </main>
    </>
  );
}
