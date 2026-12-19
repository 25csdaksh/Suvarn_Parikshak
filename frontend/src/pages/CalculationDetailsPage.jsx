import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Printer, Trash2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ResultCard from '../components/ResultCard';

export default function CalculationDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { settings } = useAuth();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadRecord = async () => {
      try {
        const { data } = await api.get(`/calculations/${id}`);
        setRecord(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load calculation details.');
      } finally {
        setLoading(false);
      }
    };
    loadRecord();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this calculation record permanently?')) return;
    try {
      await api.delete(`/calculations/${id}`);
      navigate('/history');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete record.');
    }
  };

  if (loading) return <p style={{ color: 'var(--text-muted)' }}>Loading calculation details...</p>;
  if (error) return <div className="alert alert-error">{error}</div>;

  return (
    <div className="grid" style={{ gap: '1.5rem' }}>
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <Link to="/history" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to History
        </Link>
        <div style={{ display: 'flex', gap: '0.65rem' }}>
          <button className="btn btn-secondary" onClick={() => window.print()}>
            <Printer size={16} /> Print Report
          </button>
          <button className="btn btn-danger" onClick={handleDelete}>
            <Trash2 size={16} /> Delete
          </button>
        </div>
      </div>

      <ResultCard
        result={record}
        precision={settings?.densityPrecision || 2}
        weightUnit={settings?.weightUnit || 'g'}
      />

      <div className="card">
        <h3 style={{ marginBottom: '0.75rem' }}>Audit Metadata</h3>
        <div className="grid grid-3">
          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Calculation ID</span>
            <code>{record._id}</code>
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Assayed By</span>
            <strong>{record.createdBy?.name || 'System User'}</strong>
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Notes</span>
            <span>{record.notes || '—'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
