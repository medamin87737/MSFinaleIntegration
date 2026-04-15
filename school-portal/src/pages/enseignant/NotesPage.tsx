import { useCallback, useEffect, useState, type FormEvent } from 'react';
import PrivilegeHint from '../../components/PrivilegeHint';
import { useEnseignantApi } from '../../hooks/useEnseignantApi';
import { useEnseignantPrivileges } from '../../hooks/useEnseignantPrivileges';
import { errorMessage } from '../../utils/errors';

type HistRow = {
  _id?: string;
  etudiantId?: number;
  matiereId?: number;
  ancienneValeur?: number;
  nouvelleValeur?: number;
  action?: string;
  createdAt?: string;
};

export default function NotesPage() {
  const client = useEnseignantApi();
  const { canWriteNotes, isChef } = useEnseignantPrivileges();

  const [historique, setHistorique] = useState<HistRow[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [insE, setInsE] = useState('');
  const [insM, setInsM] = useState('');
  const [noteE, setNoteE] = useState('');
  const [noteM, setNoteM] = useState('');
  const [noteV, setNoteV] = useState('12');

  const load = useCallback(async () => {
    if (!client) return;
    const { data } = await client.get<HistRow[]>('/notes/historique');
    setHistorique(Array.isArray(data) ? data : []);
  }, [client]);

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    (async () => {
      setErr(null);
      try {
        await load();
      } catch (e) {
        if (!cancelled) setErr(errorMessage(e));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [client, load]);

  async function submitInscription(e: FormEvent) {
    e.preventDefault();
    if (!client || !canWriteNotes) return;
    setBusy(true);
    setErr(null);
    try {
      await client.post('/notes/inscriptions', {
        etudiantId: Number(insE),
        matiereId: Number(insM),
      });
      setInsE('');
      setInsM('');
      await load();
    } catch (ex) {
      setErr(errorMessage(ex));
    } finally {
      setBusy(false);
    }
  }

  async function submitNote(e: FormEvent) {
    e.preventDefault();
    if (!client || !canWriteNotes) return;
    setBusy(true);
    setErr(null);
    try {
      await client.post('/notes', {
        etudiantId: Number(noteE),
        matiereId: Number(noteM),
        valeur: Number(noteV),
      });
      setNoteE('');
      setNoteM('');
      setNoteV('12');
      await load();
    } catch (ex) {
      setErr(errorMessage(ex));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1 className="page-title">Notes</h1>
      <p className="page-desc">
        Même logique que le service MSNotes : lecture pour Enseignant et Chef ; inscriptions et saisie de
        notes pour le rôle Enseignant uniquement.
      </p>
      {isChef && <PrivilegeHint variant="chefNotesReadOnly" />}
      {canWriteNotes && <PrivilegeHint variant="enseignantNotes" />}
      {err && <div className="alert alert-error">{err}</div>}

      {canWriteNotes && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>Inscrire un étudiant à une matière</h3>
          <form onSubmit={submitInscription} style={{ display: 'grid', gap: '0.75rem', maxWidth: 400 }}>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Étudiant ID</label>
              <input type="number" min={1} value={insE} onChange={(e) => setInsE(e.target.value)} required />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Matière ID</label>
              <input type="number" min={1} value={insM} onChange={(e) => setInsM(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              Inscrire
            </button>
          </form>
        </div>
      )}

      {canWriteNotes && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>Affecter une note (0–20)</h3>
          <form onSubmit={submitNote} style={{ display: 'grid', gap: '0.75rem', maxWidth: 400 }}>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Étudiant ID</label>
              <input type="number" min={1} value={noteE} onChange={(e) => setNoteE(e.target.value)} required />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Matière ID</label>
              <input type="number" min={1} value={noteM} onChange={(e) => setNoteM(e.target.value)} required />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Note</label>
              <input
                type="number"
                min={0}
                max={20}
                step="0.25"
                value={noteV}
                onChange={(e) => setNoteV(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              Enregistrer
            </button>
          </form>
        </div>
      )}

      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--line)' }}>
          <strong>Historique</strong>
        </div>
        <div className="table-wrap" style={{ border: 'none' }}>
          <table className="data">
            <thead>
              <tr>
                <th>Étudiant</th>
                <th>Matière</th>
                <th>Action</th>
                <th>Ancienne</th>
                <th>Nouvelle</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {historique.map((h, i) => (
                <tr key={h._id ?? String(i)}>
                  <td>{h.etudiantId ?? '—'}</td>
                  <td>{h.matiereId ?? '—'}</td>
                  <td>{h.action ?? '—'}</td>
                  <td>{h.ancienneValeur ?? '—'}</td>
                  <td>{h.nouvelleValeur ?? '—'}</td>
                  <td>{h.createdAt ? new Date(h.createdAt).toLocaleString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
