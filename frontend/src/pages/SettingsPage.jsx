import { useState, useEffect } from 'react';
import { Save, ShieldAlert } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user, settings, setSettings } = useAuth();
  const [appName, setAppName] = useState('Suvarn_Parikshak');
  const [dieselDensity, setDieselDensity] = useState('');
  const [weightUnit, setWeightUnit] = useState('g');
  const [densityPrecision, setDensityPrecision] = useState(2);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (settings) {
      setAppName(settings.appName || 'Suvarn_Parikshak');
      setDieselDensity(settings.dieselDensity !== null && settings.dieselDensity !== undefined ? String(settings.dieselDensity) : '');
      setWeightUnit(settings.weightUnit || 'g');
      setDensityPrecision(settings.densityPrecision || 2);
    }
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);
    try {
      const { data } = await api.put('/settings', {
        appName,
        dieselDensity: dieselDensity === '' ? null : Number(dieselDensity),
        weightUnit,
        densityPrecision: Number(densityPrecision),
      });
      setSettings(data);
      setMessage('System settings updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid" style={{ gap: '1.5rem', maxWidth: '720px' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem' }}>System Settings</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          Configure application branding, diesel density, weight units, and display precision.
        </p>
      </div>

      {!isAdmin && (
        <div className="alert alert-warning">
          <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>
            You are signed in as an <strong>Operator</strong>. Only authorized Administrators can
            modify master calculation settings.
          </span>
        </div>
      )}

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label" htmlFor="appName">Application Name</label>
            <input
              id="appName"
              type="text"
              className="form-input"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              disabled={!isAdmin}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="dieselDensity">
              Configured Diesel Density (g/cm³)
            </label>
            <input
              id="dieselDensity"
              type="number"
              step="any"
              min="0.0001"
              className="form-input"
              placeholder="e.g. 0.830 (leave blank if unverified)"
              value={dieselDensity}
              onChange={(e) => setDieselDensity(e.target.value)}
              disabled={!isAdmin}
            />
            <span className="form-hint">
              Set the verified hydrometer-measured density of your testing diesel.
            </span>
          </div>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="weightUnit">Weight Unit</label>
              <select
                id="weightUnit"
                className="form-select"
                value={weightUnit}
                onChange={(e) => setWeightUnit(e.target.value)}
                disabled={!isAdmin}
              >
                <option value="g">Grams (g)</option>
                <option value="mg">Milligrams (mg)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="densityPrecision">Density Decimal Precision</label>
              <select
                id="densityPrecision"
                className="form-select"
                value={densityPrecision}
                onChange={(e) => setDensityPrecision(Number(e.target.value))}
                disabled={!isAdmin}
              >
                <option value={2}>2 decimal places (17.85)</option>
                <option value={3}>3 decimal places (17.850)</option>
                <option value={4}>4 decimal places (17.8500)</option>
              </select>
            </div>
          </div>

          {isAdmin && (
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} />
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
