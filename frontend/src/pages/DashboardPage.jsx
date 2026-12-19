import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { Calculator, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatNumber, formatDateTime } from '../utils/formatters';

const CHART_COLORS = ['#B8860B', '#D4AF37', '#8B6508', '#E5C158', '#6B5310', '#DC2626'];

export default function DashboardPage() {
  const { settings } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStats = async () => {
      try {
        const { data } = await api.get('/calculations/stats');
        setStats(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) return <p style={{ color: 'var(--text-muted)' }}>Loading dashboard...</p>;
  if (error) return <div className="alert alert-error">{error}</div>;

  const statCards = [
    { label: 'Total Calculations', value: stats.totalCalculations, color: 'var(--text)' },
    { label: 'Total K22 Results', value: stats.k22Count, color: 'var(--primary)' },
    { label: 'Total K24 Results', value: stats.k24Count, color: 'var(--secondary)' },
    { label: 'Total K18 Results', value: stats.k18Count, color: 'var(--text)' },
    { label: 'No Match Count', value: stats.noMatchCount, color: 'var(--error)' },
  ];

  return (
    <div className="grid" style={{ gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem' }}>Assaying Dashboard</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Live summary of all gold purity tests recorded in the database.
          </p>
        </div>
        <Link to="/calculator" className="btn btn-primary">
          <Calculator size={17} /> New Purity Test
        </Link>
      </div>

      <div className="grid grid-5">
        {statCards.map((item) => (
          <div key={item.label} className="card">
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
              {item.label}
            </span>
            <strong style={{ fontSize: '1.85rem', fontFamily: 'Outfit, sans-serif', color: item.color }}>
              {item.value}
            </strong>
          </div>
        ))}
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Gold Purity Distribution</h3>
          </div>
          {stats.purityDistribution.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No calculation data yet.</p>
          ) : (
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={stats.purityDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={88}
                    label
                  >
                    {stats.purityDistribution.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Daily Calculation Statistics</h3>
          </div>
          {stats.dailyStats.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No daily records yet.</p>
          ) : (
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={stats.dailyStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" fontSize={12} />
                  <YAxis allowDecimals={false} fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#B8860B" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Recent Calculations</h3>
          <Link to="/history" className="btn btn-secondary btn-sm">
            View All <ArrowRight size={14} />
          </Link>
        </div>
        {stats.recentCalculations.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No calculations recorded yet. Run your first test in the Purity Calculator.
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date &amp; Time</th>
                  <th>Normal ({settings.weightUnit})</th>
                  <th>Submerged ({settings.weightUnit})</th>
                  <th>Density (g/cm³)</th>
                  <th>Matched Karat</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentCalculations.map((calc) => (
                  <tr key={calc._id}>
                    <td>{formatDateTime(calc.createdAt)}</td>
                    <td>{formatNumber(calc.normalWeight, 3)}</td>
                    <td>{formatNumber(calc.submergedWeight, 3)}</td>
                    <td><strong>{formatNumber(calc.calculatedDensity, settings.densityPrecision)}</strong></td>
                    <td><strong>{calc.matchedKarat}</strong></td>
                    <td>
                      <span
                        className={`badge ${
                          calc.matchingStatus === 'EXACT_MATCH'
                            ? 'badge-success'
                            : calc.matchingStatus === 'AMBIGUOUS_MATCH'
                            ? 'badge-warning'
                            : 'badge-error'
                        }`}
                      >
                        {calc.matchingStatus.replace('_', ' ')}
                      </span>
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
