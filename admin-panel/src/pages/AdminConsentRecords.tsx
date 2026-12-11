import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ExportExcelButton from '../components/ExportExcelButton';
import { formatShort } from '../utils/dateTime';
import './AdminContacts.css';
import './AdminConsentRecords.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;
const PAGE_SIZE = 25;

const FORMS: Record<string, string> = {
  contact: 'Contact',
  proposal: 'Proposal request',
  appointment: 'Appointment',
  career_application: 'Job application',
  feedback: 'Client feedback',
  alumni: 'Alumni',
  event_registration: 'Event registration',
  signup: 'Create account',
  rights_request: 'Rights / grievance',
  consultation_request: 'Appointment with a partner',
  resume_check: 'Resume check',
};

interface ConsentRecord {
  record_id: string;
  created_at: string;
  name: string;
  email: string;
  account_email?: string;
  phone: string;
  form_id: string;
  consent_text_version: string | null;
  consent_text: string | null;
  notice_version: string | null;
  notice_language?: string | null;
  purposes_refused: string[];
  submission_reference: string;
  source_page: string;
}

/** Proof of consent: who agreed, when, on which form and to which wording. Read-only. */
export default function AdminConsentRecords() {
  const { token } = useAuth();
  const [typed, setTyped] = useState('');
  const [search, setSearch] = useState('');
  const [formId, setFormId] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(0);
  const [items, setItems] = useState<ConsentRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // wait until typing stops before searching
  useEffect(() => {
    const timer = setTimeout(() => { setSearch(typed); setPage(0); }, 350);
    return () => clearTimeout(timer);
  }, [typed]);

  const filters = new URLSearchParams();
  if (search.trim()) filters.set('search', search.trim());
  if (formId) filters.set('form_id', formId);
  if (dateFrom) filters.set('date_from', dateFrom);
  if (dateTo) filters.set('date_to', dateTo);
  const query = filters.toString();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/consent-records?${query}&skip=${page * PAGE_SIZE}&limit=${PAGE_SIZE}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        throw new Error(response.status === 403 ? 'Only a Super Admin, HR Admin or Grievance Officer can see consent records.' : 'Could not load the consent records.');
      }
      const data = await response.json();
      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      setItems([]);
      setTotal(0);
      setError(err instanceof Error ? err.message : 'Could not load the consent records.');
    } finally {
      setLoading(false);
    }
  }, [token, query, page]);

  useEffect(() => { load(); }, [load]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="contacts-container">
      <div className="contacts-header">
        <div>
          <p className="contacts-eyebrow">Communications</p>
          <h1 className="contacts-title">Consent records</h1>
          <p className="contacts-subtitle">Who agreed, when, on which form and to which wording (DPDP Act).</p>
        </div>
        <ExportExcelButton path={`/consent-records/export?${query}`} fallbackName="JHS_Consent_Records.csv" label="Export CSV" />
      </div>

      <div className="cr-filters">
        <input type="search" placeholder="Search name, email or phone" value={typed} onChange={(e) => setTyped(e.target.value)} aria-label="Search" />
        <select value={formId} onChange={(e) => { setFormId(e.target.value); setPage(0); }} aria-label="Form">
          <option value="">All forms</option>
          {Object.entries(FORMS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <label>From <input type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(0); }} /></label>
        <label>To <input type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(0); }} /></label>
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
          <p className="cr-message">No consent records found. Records are made for forms sent from now on.</p>
        ) : (
          <div className="cr-scroll">
            <table className="cr-table">
              <thead>
                <tr><th>When</th><th>Person</th><th>Form</th><th>Wording agreed to</th><th>Reference</th></tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.record_id}>
                    <td className="cr-nowrap">{formatShort(r.created_at)}</td>
                    <td>
                      <strong>{r.name || '—'}</strong>
                      {r.email && <span>{r.email}</span>}
                      {r.account_email && r.account_email !== r.email && <span>Account: {r.account_email}</span>}
                      {r.phone && <span>{r.phone}</span>}
                    </td>
                    <td>
                      <strong>{FORMS[r.form_id] ?? r.form_id}</strong>
                      <span>{r.source_page}</span>
                    </td>
                    <td className="cr-wording">
                      {r.consent_text ?? 'Wording version not sent by the page'}
                      <span>{r.consent_text_version}</span>
                      {r.notice_version && <span>Notice shown: {r.notice_version}{r.notice_language ? ` (${r.notice_language})` : ''}</span>}
                      {r.purposes_refused?.length > 0 && <span>Not ticked: {r.purposes_refused.join(', ').replace(/_/g, ' ')}</span>}
                    </td>
                    <td className="cr-ref">{r.submission_reference}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="contacts-pagination">
          <button onClick={() => setPage(page - 1)} disabled={page === 0 || loading}>← Prev</button>
          <span>Page {page + 1} of {pages} · {total} record{total === 1 ? '' : 's'}</span>
          <button onClick={() => setPage(page + 1)} disabled={page >= pages - 1 || loading}>Next →</button>
        </div>
      </div>
    </div>
  );
}
