import { Link } from 'react-router-dom';
import { Gem, Scale, ShieldCheck, BarChart3, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <header
        style={{
          background: 'var(--surface)',
          borderBottom: '1px solid var(--border)',
          padding: '1rem 0',
        }}
      >
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div className="brand-icon">
              <Gem size={20} />
            </div>
            <span className="brand-title" style={{ fontSize: '1.2rem' }}>Suvarn_Parikshak</span>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to={user ? '/dashboard' : '/login'} className="btn btn-primary">
              {user ? 'Open Dashboard' : 'Sign In'}
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </header>

      <main className="container" style={{ padding: '4rem 1.25rem' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto', textAlign: 'center', marginBottom: '3.5rem' }}>
          <span className="badge badge-gold" style={{ marginBottom: '1rem' }}>
            PROFESSIONAL GOLD ASSAYING SOFTWARE
          </span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', marginBottom: '1rem' }}>
            Precision Hydrostatic Gold Purity &amp; Density Analysis
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
            Built for jewellery showrooms, hallmarks, and gold testing laboratories. Calculate exact
            gold density from normal and diesel-submerged weights with full floating-point precision
            and instant karat matching.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to={user ? '/calculator' : '/login'} className="btn btn-primary">
              Launch Purity Calculator <ArrowRight size={16} />
            </Link>
            <Link to={user ? '/reference-chart' : '/login'} className="btn btn-secondary">
              View Reference Chart
            </Link>
          </div>
        </div>

        <div className="grid grid-3">
          <div className="card">
            <Scale size={26} color="var(--primary)" style={{ marginBottom: '0.85rem' }} />
            <h3 style={{ marginBottom: '0.5rem' }}>Hydrostatic Precision</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Computes weight loss and gold density using verified diesel density with full internal
              floating-point accuracy.
            </p>
          </div>
          <div className="card">
            <ShieldCheck size={26} color="var(--primary)" style={{ marginBottom: '0.85rem' }} />
            <h3 style={{ marginBottom: '0.5rem' }}>Overlap Detection</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Automatically detects overlapping K10 and K14 density ranges (12.91–13.09 g/cm³) and
              flags ambiguous matches transparently.
            </p>
          </div>
          <div className="card">
            <BarChart3 size={26} color="var(--primary)" style={{ marginBottom: '0.85rem' }} />
            <h3 style={{ marginBottom: '0.5rem' }}>Audit-Ready History</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Every test is persisted in MongoDB with search, karat filtering, CSV export, and
              printable assay reports.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
