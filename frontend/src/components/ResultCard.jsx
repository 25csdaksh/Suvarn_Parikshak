import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { formatNumber, formatGoldContentPercent, formatDateTime } from '../utils/formatters';

export default function ResultCard({ result, precision = 2, weightUnit = 'g' }) {
  if (!result) return null;

  const {
    normalWeight,
    submergedWeight,
    weightLoss,
    dieselDensity,
    calculatedDensity,
    matchedKarat,
    goldContent,
    matchingStatus,
    matchedCandidates = [],
    createdAt,
  } = result;

  const getStatusBadge = () => {
    if (matchingStatus === 'EXACT_MATCH') {
      return (
        <span className="badge badge-success">
          <CheckCircle2 size={14} /> EXACT MATCH
        </span>
      );
    }
    if (matchingStatus === 'AMBIGUOUS_MATCH') {
      return (
        <span className="badge badge-warning">
          <AlertTriangle size={14} /> AMBIGUOUS MATCH
        </span>
      );
    }
    return (
      <span className="badge badge-error">
        <XCircle size={14} /> NO MATCH
      </span>
    );
  };

  return (
    <div className="card" style={{ borderTop: '4px solid var(--primary)' }}>
      <div className="card-header">
        <div>
          <p style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--primary)' }}>
            GOLD PURITY ANALYSIS
          </p>
          <h2 style={{ fontSize: '1.65rem', marginTop: '0.25rem' }}>
            Calculated Density: {formatNumber(calculatedDensity, precision)} g/cm³
          </h2>
        </div>
        {getStatusBadge()}
      </div>

      <div
        style={{
          background: 'var(--surface-muted)',
          borderRadius: 'var(--radius-sm)',
          padding: '1.1rem 1.25rem',
          marginBottom: '1.25rem',
          border: '1px solid var(--border)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>
              MATCHED RESULT
            </span>
            <strong style={{ fontSize: '1.4rem', color: 'var(--primary)', fontFamily: 'Outfit, sans-serif' }}>
              {matchedKarat}
            </strong>
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>
              GOLD CONTENT
            </span>
            <strong style={{ fontSize: '1.05rem' }}>{formatGoldContentPercent(goldContent)}</strong>
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>
              TIMESTAMP
            </span>
            <strong style={{ fontSize: '0.95rem' }}>{formatDateTime(createdAt || new Date().toISOString())}</strong>
          </div>
        </div>

        {matchedCandidates.length > 0 && (
          <div style={{ marginTop: '1rem' }}>
            {matchedCandidates.map((cand) => {
              const span = cand.maximumDensity - cand.minimumDensity;
              const pct = span > 0 ? Math.min(100, Math.max(0, ((calculatedDensity - cand.minimumDensity) / span) * 100)) : 50;
              return (
                <div key={cand.karat} style={{ marginTop: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span>
                      <strong>{cand.karat}</strong> ({cand.goldContent})
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      Reference Range: {cand.minimumDensity.toFixed(2)} – {cand.maximumDensity.toFixed(2)} g/cm³
                    </span>
                  </div>
                  <div className="range-bar-track" title={`Position: ${pct.toFixed(1)}% within ${cand.karat} range`}>
                    <div className="range-bar-fill" style={{ width: '100%' }} />
                    <div className="range-bar-marker" style={{ left: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {matchingStatus === 'NO_MATCH' && (
          <p style={{ marginTop: '0.75rem', fontSize: '0.9rem', color: 'var(--error)' }}>
            The calculated density ({formatNumber(calculatedDensity, precision)} g/cm³) does not fall within any
            configured gold reference range.
          </p>
        )}
      </div>

      <div className="grid grid-4">
        <div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Normal Weight</span>
          <strong>{formatNumber(normalWeight, 4)} {weightUnit}</strong>
        </div>
        <div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Submerged Diesel Weight</span>
          <strong>{formatNumber(submergedWeight, 4)} {weightUnit}</strong>
        </div>
        <div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Calculated Weight Loss</span>
          <strong>{formatNumber(weightLoss, 4)} {weightUnit}</strong>
        </div>
        <div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Diesel Density</span>
          <strong>{formatNumber(dieselDensity, 4)} g/cm³</strong>
        </div>
      </div>
    </div>
  );
}
