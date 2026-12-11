import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { formatShort } from '../utils/dateTime';
import { privacyApi } from '../utils/privacyApi';
import './AdminContacts.css';
import './AdminConsentRecords.css';

interface Overview {
  erasure_enabled: boolean;
  notice_hours: number;
  rules: { key: string; label: string; policy_period: string; due: number; scheduled: number; open: number; held: number }[];
  records: { collection: string; id: string; category: string; name: string; email: string; created_at: string; state: string; reason: string }[];
  no_rule: { label: string; count: number }[];
  always_kept: string[];
  deletions: { at: string; category: string; record_reference: string; rule: string; trigger: string; files_erased: number }[];
}

const STATE: Record<string, string> = { due: 'Past its date', open: 'No date yet', held: 'On hold' };

/** What is kept, for how long, what is due, and what has been erased. Super Admin only. */
export default function AdminRetention() {
  const { token } = useAuth();
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      setData(await privacyApi<Overview>(token, '/retention'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the retention overview.');
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const change = async (path: 'resolve' | 'hold', collection: string, id: string, reason = '') => {
    try {
      await privacyApi(token, `/retention/${path}`, 'POST', { collection, id, reason });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That did not work.');
    }
  };

  const hold = (collection: string, id: string) => {
    const reason = window.prompt('Why must this record be kept? (for example, the matter number)');
    if (reason?.trim()) change('hold', collection, id, reason);
  };

  return (
    <div className="contacts-container">
      <div className="contacts-header">
        <div>
          <p className="contacts-eyebrow">Communications</p>
          <h1 className="contacts-title">Data retention</h1>
          <p className="contacts-subtitle">Periods from section 3.2 of the Privacy Policy (DPDP Act).</p>
        </div>
      </div>

      {error && <p className="cr-message" role="alert">{error}</p>}
      {data && (
        <>
          <p className="cr-banner">
            <strong>Automatic erasure is {data.erasure_enabled ? 'ON' : 'OFF'}.</strong>{' '}
            {data.erasure_enabled
              ? `Records past their date are erased, after ${data.notice_hours} hours' notice to the person.`
              : 'Nothing is deleted. This page only shows what would be due.'}
          </p>

          <div className="cr-card cr-scroll">
            <table className="cr-table">
              <thead><tr><th>Category</th><th>Published period</th><th>Past its date</th><th>Scheduled</th><th>No date yet</th><th>On hold</th></tr></thead>
              <tbody>
                {data.rules.map((r) => (
                  <tr key={r.key}><td><strong>{r.label}</strong></td><td className="cr-wording">{r.policy_period}</td><td>{r.due}</td><td>{r.scheduled}</td><td>{r.open}</td><td>{r.held}</td></tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="cr-heading">Records needing attention</h2>
          <div className="cr-card cr-scroll">
            {data.records.length === 0 ? <p className="cr-message">None.</p> : (
              <table className="cr-table">
                <thead><tr><th>Received</th><th>Person</th><th>Held in</th><th>State</th><th>Action</th></tr></thead>
                <tbody>
                  {data.records.map((r) => (
                    <tr key={r.id}>
                      <td className="cr-nowrap">{formatShort(r.created_at)}</td>
                      <td><strong>{r.name || '—'}</strong><span>{r.email}</span></td>
                      <td>{r.collection.replace(/_/g, ' ')}</td>
                      <td><strong>{STATE[r.state] ?? r.state}</strong><span>{r.reason}</span></td>
                      <td className="cr-nowrap">
                        {r.state === 'open' && <button type="button" className="cr-link" onClick={() => change('resolve', r.collection, r.id)}>Mark resolved</button>}
                        {r.reason.startsWith('Legal hold')
                          ? <button type="button" className="cr-link" onClick={() => change('hold', r.collection, r.id)}>Release hold</button>
                          : r.state !== 'held' && <button type="button" className="cr-link" onClick={() => hold(r.collection, r.id)}>Legal hold</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <h2 className="cr-heading">No period in the Policy yet (never erased automatically)</h2>
          <p className="cr-note">{data.no_rule.map((n) => `${n.label}: ${n.count}`).join(' · ')}. Always kept: {data.always_kept.join(', ')}.</p>

          <h2 className="cr-heading">Deletion log</h2>
          <div className="cr-card cr-scroll">
            {data.deletions.length === 0 ? <p className="cr-message">Nothing has been erased.</p> : (
              <table className="cr-table">
                <thead><tr><th>When</th><th>Category</th><th>Record</th><th>Rule</th><th>By</th></tr></thead>
                <tbody>
                  {data.deletions.map((d, i) => (
                    <tr key={i}><td className="cr-nowrap">{formatShort(d.at)}</td><td>{d.category}</td><td className="cr-ref">{d.record_reference}</td><td className="cr-wording">{d.rule}</td><td>{d.trigger}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
