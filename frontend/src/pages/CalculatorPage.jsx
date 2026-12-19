import { useState, useEffect } from 'react';
import { Calculator, RotateCcw, AlertCircle } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ResultCard from '../components/ResultCard';

export default function CalculatorPage() {
  const { user, settings } = useAuth();
  const [normalWeight, setNormalWeight] = useState('');
  const [submergedWeight, setSubmergedWeight] = useState('');
  const [dieselDensity, setDieselDensity] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (settings?.dieselDensity) {
      setDieselDensity(String(settings.dieselDensity));
    }
  }, [settings]);

  const validateInputs = () => {
    const nw = Number(normalWeight);
    const sw = Number(submergedWeight);
    const dd = Number(dieselDensity);

    if (!normalWeight || !Number.isFinite(nw) || nw <= 0) {
      return 'Normal Weight must be a positive number greater than zero.';
    }
    if (!submergedWeight || !Number.isFinite(sw) || sw <= 0) {
      return 'Submerged Diesel Weight must be a positive number greater than zero.';
    }
    if (sw >= nw) {
      return 'Submerged Diesel Weight must be strictly lower than Normal Weight.';
    }
    if (!dieselDensity || !Number.isFinite(dd) || dd <= 0) {
      return 'Diesel Density must be configured or entered as a positive value (g/cm³).';
    }
    return null;
  };

  const handleCalculate = async (e) => {
    e.preventDefault();
    setError('');

    const validationError = validateInputs();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/calculations', {
        normalWeight: Number(normalWeight),
        submergedWeight: Number(submergedWeight),
        dieselDensity: Number(dieselDensity),
        notes,
      });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Calculation failed. Please verify your inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setNormalWeight('');
    setSubmergedWeight('');
    setNotes('');
    setError('');
    setResult(null);
    if (settings?.dieselDensity) {
      setDieselDensity(String(settings.dieselDensity));
    } else {
      setDieselDensity('');
    }
  };

  return (
    <div className="grid" style={{ gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem' }}>Gold Purity Calculator</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          Hydrostatic density analysis using normal weight in air and apparent submerged weight in diesel.
        </p>
      </div>

      {!settings?.dieselDensity && (
        <div className="alert alert-warning">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>Diesel Density Not Configured:</strong> No default diesel density is saved in Settings.
            Please enter the measured diesel density below (or ask an Admin to configure it in Settings).
          </div>
        </div>
      )}

      <div className="card">
        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleCalculate}>
          <div className="grid grid-3">
            <div className="form-group">
              <label className="form-label" htmlFor="normalWeight">
                Normal Weight ({settings.weightUnit || 'g'})
              </label>
              <input
                id="normalWeight"
                type="number"
                step="any"
                min="0.0001"
                className="form-input"
                placeholder="e.g. 20.000"
                value={normalWeight}
                onChange={(e) => setNormalWeight(e.target.value)}
                required
              />
              <span className="form-hint">Weight of gold measured in air.</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="submergedWeight">
                Submerged Diesel Weight ({settings.weightUnit || 'g'})
              </label>
              <input
                id="submergedWeight"
                type="number"
                step="any"
                min="0.0001"
                className="form-input"
                placeholder="e.g. 19.070"
                value={submergedWeight}
                onChange={(e) => setSubmergedWeight(e.target.value)}
                required
              />
              <span className="form-hint">Apparent weight displayed while suspended in diesel.</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="dieselDensity">
                Diesel Density (g/cm³)
              </label>
              <input
                id="dieselDensity"
                type="number"
                step="any"
                min="0.0001"
                className="form-input"
                placeholder="e.g. 0.830"
                value={dieselDensity}
                onChange={(e) => setDieselDensity(e.target.value)}
                readOnly={user?.role !== 'admin' && Boolean(settings?.dieselDensity)}
                required
              />
              <span className="form-hint">
                {user?.role === 'admin'
                  ? 'Measured density of diesel used for testing.'
                  : settings?.dieselDensity
                  ? 'Locked to Admin-configured diesel density.'
                  : 'Enter measured diesel density.'}
              </span>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="notes">Sample Notes (Optional)</label>
            <input
              id="notes"
              type="text"
              className="form-input"
              placeholder="e.g. 22K Bangle - Customer #104"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Calculator size={17} />
              {submitting ? 'Calculating...' : 'Calculate Purity'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleReset}>
              <RotateCcw size={17} />
              Reset
            </button>
          </div>
        </form>
      </div>

      {result && (
        <ResultCard
          result={result}
          precision={settings?.densityPrecision || 2}
          weightUnit={settings?.weightUnit || 'g'}
        />
      )}
    </div>
  );
}
