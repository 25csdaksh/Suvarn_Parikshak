import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Download, Printer, Trash2, Eye } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatNumber, formatDateTime, exportCalculationsToCSV } from '../utils/formatters';

export default function HistoryPage() {
  const { settings } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [karatFilter, setKaratFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (karatFilter !== 'ALL') params.karat = karatFilter;
      if (dateFilter) {
        params.startDate = dateFilter;
        params.endDate = dateFilter;
      }
      const { data } = await api.get('/calculations', { params });
      setRecords(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load calculation history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [karatFilter, dateFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHistory();
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Are you sure you want to delete this calculation record? This cannot be undone.');
    if (!confirmed) return;

    try {
      await api.delete(`/calculations/${id}`);
      setRecords((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete record.');
    }
  };

  return (
    <div className="grid" style={{ gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem' }}>Calculation History</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Search, filter, export, and print all stored gold purity tests.
          </p>
        </div>
        <div className="no-print" style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            className="btn btn-secondary"
            onClick={() => exportCalculationsToCSV(records)}
            disabled={records.length === 0}
          >
            <Download size={16} /> Export CSV
          </button>
          <button className="btn btn-secondary" onClick={() => window.print()}>
            <Printer size={16} /> Print Report
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card no-print">
        <form onSubmit={handleSearchSubmit} className="grid grid-4" style={{ alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Search (Karat / Notes)</label>
            <div style={{ position: 'relative' }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: '2.3rem' }}
                placeholder="e.g. K22 or Bangle"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Filter by Karat</label>
            <select
              className="form-select"
              value={karatFilter}
              onChange={(e) => setKaratFilter(e.target.value)}
            >
              <option value="ALL">All Karats</option>
              <option value="K24">K24</option>
              <option value="K22">K22</option>
              <option value="K20">K20</option>
              <option value="K18">K18</option>
              <option value="K14">K14</option>
              <option value="K10">K10</option>
              <option value="NO MATCH">No Match</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Filter by Date</label>
            <input
              type="date"
              className="form-input"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary">Apply Filters</button>
        </form>
      </div>

      <div className="card">
        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading records...</p>
        ) : records.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No calculation records match your filters.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Normal ({settings.weightUnit})</th>
                  <th>Submerged ({settings.weightUnit})</th>
                  <th>Weight Loss</th>
                  <th>Density (g/cm³)</th>
                  <th>Matched Karat</th>
                  <th>Status</th>
                  <th className="no-print">Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((rec) => (
                  <tr key={rec._id}>
                    <td>{formatDateTime(rec.createdAt)}</td>
                    <td>{formatNumber(rec.normalWeight, 3)}</td>
                    <td>{formatNumber(rec.submergedWeight, 3)}</td>
                    <td>{formatNumber(rec.weightLoss, 3)}</td>
                    <td><strong>{formatNumber(rec.calculatedDensity, settings.densityPrecision)}</strong></td>
                    <td><strong>{rec.matchedKarat}</strong></td>
                    <td>
                      <span
                        className={`badge ${
                          rec.matchingStatus === 'EXACT_MATCH'
                            ? 'badge-success'
                            : rec.matchingStatus === 'AMBIGUOUS_MATCH'
                            ? 'badge-warning'
                            : 'badge-error'
                        }`}
                      >
                        {rec.matchingStatus.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="no-print">
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <Link to={`/history/${rec._id}`} className="btn btn-secondary btn-sm" title="View Details">
                          <Eye size={14} />
                        </Link>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(rec._id)}
                          title="Delete Record"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
