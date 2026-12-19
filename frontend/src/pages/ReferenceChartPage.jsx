import { useEffect, useState } from 'react';
import { AlertTriangle, Edit3, Check, X } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ReferenceChartPage() {
  const { user } = useAuth();
  const [references, setReferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ goldContent: '', minimumDensity: '', maximumDensity: '' });

  const loadReferences = async () => {
    try {
      const { data } = await api.get('/references');
      setReferences(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load reference chart.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReferences();
  }, []);

  // Detect overlapping ranges between any two gold types
  const getOverlaps = (ref) => {
    return references.filter(
      (other) =>
        other._id !== ref._id &&
        ref.minimumDensity <= other.maximumDensity &&
        other.minimumDensity <= ref.maximumDensity
    );
  };

  const startEdit = (ref) => {
    setEditingId(ref._id);
    setEditForm({
      goldContent: ref.goldContent,
      minimumDensity: String(ref.minimumDensity),
      maximumDensity: String(ref.maximumDensity),
    });
  };

  const saveEdit = async (ref) => {
    const confirmed = window.confirm(
      `Are you sure you want to update the master reference range for ${ref.karat}? This affects all future purity matching.`
    );
    if (!confirmed) return;

    try {
      setError('');
      await api.put(`/references/${ref._id}`, {
        goldContent: editForm.goldContent,
        minimumDensity: Number(editForm.minimumDensity),
        maximumDensity: Number(editForm.maximumDensity),
      });
      setEditingId(null);
      await loadReferences();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update reference range.');
    }
  };

  if (loading) return <p style={{ color: 'var(--text-muted)' }}>Loading reference chart...</p>;

  return (
    <div className="grid" style={{ gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem' }}>Gold Purity Reference Chart</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          Master density reference ranges (g/cm³) used for inclusive karat matching.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="alert alert-warning">
        <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <strong>Overlapping Range Notice:</strong> K10 (11.42–13.09) and K14 (12.91–14.44) overlap
          between <strong>12.91 and 13.09 g/cm³</strong>. Any calculated density in this overlap is
          automatically flagged as <strong>AMBIGUOUS MATCH</strong>.
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Gold Type</th>
                <th>Gold Content</th>
                <th>Minimum Density (g/cm³)</th>
                <th>Maximum Density (g/cm³)</th>
                <th>Overlap Status</th>
                {user?.role === 'admin' && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {references.map((ref) => {
                const overlaps = getOverlaps(ref);
                const isEditing = editingId === ref._id;
                return (
                  <tr key={ref._id}>
                    <td>
                      <strong style={{ color: 'var(--primary)', fontSize: '1.05rem' }}>{ref.karat}</strong>
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          className="form-input"
                          value={editForm.goldContent}
                          onChange={(e) => setEditForm({ ...editForm, goldContent: e.target.value })}
                        />
                      ) : (
                        ref.goldContent
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          type="number"
                          step="0.01"
                          className="form-input"
                          value={editForm.minimumDensity}
                          onChange={(e) => setEditForm({ ...editForm, minimumDensity: e.target.value })}
                        />
                      ) : (
                        ref.minimumDensity.toFixed(2)
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          type="number"
                          step="0.01"
                          className="form-input"
                          value={editForm.maximumDensity}
                          onChange={(e) => setEditForm({ ...editForm, maximumDensity: e.target.value })}
                        />
                      ) : (
                        ref.maximumDensity.toFixed(2)
                      )}
                    </td>
                    <td>
                      {overlaps.length > 0 ? (
                        <span className="badge badge-warning">
                          Overlaps with {overlaps.map((o) => o.karat).join(', ')}
                        </span>
                      ) : (
                        <span className="badge badge-success">Unique Range</span>
                      )}
                    </td>
                    {user?.role === 'admin' && (
                      <td>
                        {isEditing ? (
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <button className="btn btn-primary btn-sm" onClick={() => saveEdit(ref)}>
                              <Check size={14} />
                            </button>
                            <button className="btn btn-secondary btn-sm" onClick={() => setEditingId(null)}>
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <button className="btn btn-secondary btn-sm" onClick={() => startEdit(ref)}>
                            <Edit3 size={14} /> Edit
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
