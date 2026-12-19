export function formatNumber(value, decimals = 2) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return Number(value).toFixed(decimals);
}

export function formatGoldContentPercent(goldContent) {
  if (!goldContent || goldContent === 'N/A') return 'N/A';
  if (goldContent.includes('|')) return goldContent;
  const parts = goldContent.split('/');
  if (parts.length === 2) {
    const num = Number(parts[0]);
    const den = Number(parts[1]);
    if (den > 0) {
      return `${((num / den) * 100).toFixed(1)}% (${goldContent})`;
    }
  }
  return goldContent;
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleString();
}

export function exportCalculationsToCSV(records) {
  const headers = [
    'Calculation ID',
    'Normal Weight (g)',
    'Submerged Weight (g)',
    'Weight Loss (g)',
    'Diesel Density (g/cm3)',
    'Calculated Density (g/cm3)',
    'Matched Karat',
    'Gold Content',
    'Matching Status',
    'Timestamp',
  ];

  const rows = records.map((r) => [
    r._id,
    r.normalWeight,
    r.submergedWeight,
    r.weightLoss,
    r.dieselDensity,
    r.calculatedDensity,
    `"${r.matchedKarat}"`,
    `"${r.goldContent || 'N/A'}"`,
    r.matchingStatus,
    new Date(r.createdAt).toISOString(),
  ]);

  const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `suvarn_parikshak_history_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
