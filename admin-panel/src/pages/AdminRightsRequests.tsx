import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ExportExcelButton from '../components/ExportExcelButton';
import { formatShort } from '../utils/dateTime';
import { privacyApi } from '../utils/privacyApi';
import './AdminContacts.css';
import './AdminConsentRecords.css';

interface RightsRequest {
  reference_id: string;
  created_at: string;
  type_label: string;
  request_type: string;
  name: string;
  email: string;
  phone: string;
  about: string[];
  description: string;
  status: string;
  status_label: string;
  verification: { status: string; method: string };
  assigned_to: string;
  acknowledgement_sent_at: string | null;
  due_at: string;
  days_left: number | null;
  response_summary: string;
  history: { at: string; by: string; action: string }[];
}

function dueText(r: RightsRequest): string {
  if (r.days_left === null) return 'Closed';
  if (r.days_left < 0) return `${-r.days_left} days late`;
  return `${r.days_left} days left`;
}

function Detail({ request, statuses, onSaved }: { request: RightsRequest; statuses: Record<string, string>; onSaved: () => void }) {
  const { token, hasRole } = useAuth();
  const [status, setStatus] = useState(request.status);
  const [assignedTo, setAssignedTo] = useState(request.assigned_to);
  const [proof, setProof] = useState('');
  const [summary, setSummary] = useState(request.response_summary);
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');

  // the server may move the status itself (identity accepted), so follow it
  useEffect(() => setStatus(request.status), [request.status]);

  const act = async (work: () => Promise<string>) => {
    setMessage('');
    try {
      setMessage(await work());
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'That did not work.');
    }
  };

  const save = () => act(async () => {
    await privacyApi(token, `/rights/admin/${request.reference_id}`, 'PATCH', {
      status: status === request.status ? undefined : status,
      assigned_to: assignedTo,
      identity_proof: proof || undefined,
      response_summary: summary || undefined,
      note: note || undefined,
    });
    setProof('');
    setNote('');
    onSaved();
    return 'Saved.';
  });

  const lookUp = () => act(async () => {
    const data = await privacyApi<{ records: { label: string; count: number }[] }>(token, `/rights/admin/${request.reference_id}/records`);
    return data.records.length
      ? `Held under ${request.email}: ${data.records.map((x) => `${x.label}: ${x.count}`).join(', ')}.`
      : `Nothing else is held under ${request.email}.`;
  });

  const markForErasure = () => {
    if (!window.confirm(`Mark every record held under ${request.email} for erasure? Legal holds and grievance records are kept.`)) return;
    act(async () => {
      const data = await privacyApi<{ marked: number }>(token, `/rights/admin/${request.reference_id}/mark-erasure`, 'POST');
      onSaved();
      return `${data.marked} record(s) marked. They are erased when automatic erasure is switched on (see Data Retention).`;
    });
  };

  return (
    <div className="cr-detail">
      <p><strong>Request:</strong> {request.description}</p>
      <p>
        <strong>Phone:</strong> {request.phone || '—'} · <strong>Context:</strong> {request.about.join(', ') || '—'} ·{' '}
        <strong>Identity:</strong> {request.verification.status === 'verified' ? `confirmed (${request.verification.method})` : 'not confirmed yet'} ·{' '}
        <strong>Acknowledged:</strong> {request.acknowledgement_sent_at ? formatShort(request.acknowledgement_sent_at) : 'email NOT sent'}
      </p>
      <div className="cr-filters">
        <label>Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {Object.entries(statuses).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <label>Assigned to <input value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} /></label>
        {request.verification.status !== 'verified' && (
          <label>Identity proof relied on <input value={proof} onChange={(e) => setProof(e.target.value)} placeholder="only if not using the email link" /></label>
        )}
      </div>
      <textarea className="cr-text" rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="What was answered (needed to mark responded or closed)" />
      <textarea className="cr-text" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Internal note" />
      <div className="cr-filters">
        <button type="button" className="contacts-btn" onClick={save}>Save</button>
        <button type="button" className="contacts-btn" onClick={lookUp}>Records held</button>
        {hasRole('super_admin') && ['erasure', 'withdrawal'].includes(request.request_type) && (
          <button type="button" className="contacts-btn" onClick={markForErasure}>Mark records for erasure</button>
        )}
        {message && <span role="status">{message}</span>}
      </div>
      <ul className="cr-history">
        {request.history.map((h, i) => <li key={i}>{formatShort(h.at)} · {h.by} · {h.action}</li>)}
      </ul>
    </div>
  );
}

/** The Grievance Officer's queue: the request due soonest is at the top. */
export default function AdminRightsRequests() {
  const { token } = useAuth();
  const [items, setItems] = useState<RightsRequest[]>([]);
  const [statuses, setStatuses] = useState<Record<string, string>>({});
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError('');
    try {
      const data = await privacyApi<{ items: RightsRequest[]; statuses: Record<string, string> }>(token, `/rights/admin${status ? `?status=${status}` : ''}`);
      setItems(data.items);
      setStatuses(data.statuses);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the requests.');
    } finally {
      setLoading(false);
    }
  }, [token, status]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="contacts-container">
      <div className="contacts-header">
        <div>
          <p className="contacts-eyebrow">Communications</p>
          <h1 className="contacts-title">Rights requests</h1>
          <p className="contacts-subtitle">Access, correction, erasure, withdrawal, nomination and grievances (DPDP Act).</p>
        </div>
        <ExportExcelButton path="/rights/admin/export" fallbackName="JHS_Grievance_Register.csv" label="Export register" />
      </div>

      <div className="cr-filters">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          <option value="">All statuses</option>
          {Object.entries(statuses).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <button type="button" className="contacts-btn contacts-btn-icon" onClick={load} title="Refresh">
          <RefreshCw size={16} />
        </button>
      </div>

      <div className="cr-card">
        {error ? (
          <p className="cr-message" role="alert">{error}</p>
        ) : loading ? (
          <p className="cr-message">Loading…</p>
        ) : items.length === 0 ? (
          <p className="cr-message">No requests.</p>
        ) : (
          items.map((r) => (
            <div key={r.reference_id} className="cr-item">
              <button type="button" className="cr-row" aria-expanded={open === r.reference_id} onClick={() => setOpen(open === r.reference_id ? '' : r.reference_id)}>
                <span><strong>{r.reference_id}</strong>{formatShort(r.created_at)}</span>
                <span><strong>{r.type_label}</strong>{r.name} · {r.email}</span>
                <span><strong>{r.status_label}</strong>{r.assigned_to}</span>
                <span className={r.days_left !== null && r.days_left < 14 ? 'cr-late' : ''}><strong>{dueText(r)}</strong>due {formatShort(r.due_at)}</span>
              </button>
              {open === r.reference_id && <Detail request={r} statuses={statuses} onSaved={load} />}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
