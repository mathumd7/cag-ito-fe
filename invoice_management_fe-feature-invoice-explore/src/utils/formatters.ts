// ==========================================
// FORMATTER UTILITIES
// ==========================================

export function formatCurrency(amount?: number | null, currency?: string | null): string {
  const safeAmount = typeof amount === 'number' && !isNaN(amount) ? amount : 0;
  const rawCurr = (currency || '').trim().toUpperCase();
  const safeCurrency = rawCurr.length === 3 && /^[A-Z]{3}$/.test(rawCurr) ? rawCurr : 'SGD';

  try {
    return new Intl.NumberFormat('en-SG', {
      style: 'currency',
      currency: safeCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeAmount);
  } catch {
    return `${safeCurrency} ${safeAmount.toFixed(2)}`;
  }
}

export function formatDate(dateString?: string | null): string {
  if (!dateString) return '-';
  const trimmed = String(dateString).trim();
  if (!trimmed) return '-';

  // If already in DD-MM-YYYY format
  if (/^\d{2}-\d{2}-\d{4}$/.test(trimmed)) {
    return trimmed;
  }

  // If in YYYY-MM-DD format (direct split avoids UTC midnight timezone offset shifts)
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [y, m, d] = trimmed.split('-');
    return `${d}-${m}-${y}`;
  }

  // If in DD/MM/YYYY format
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
    const [d, m, y] = trimmed.split('/');
    return `${d}-${m}-${y}`;
  }

  // If in MM/DD/YYYY format
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(trimmed)) {
    const parts = trimmed.split('/');
    const p1 = parts[0].padStart(2, '0');
    const p2 = parts[1].padStart(2, '0');
    const y = parts[2];
    // If first part is > 12, it must be day
    if (parseInt(p1, 10) > 12) {
      return `${p1}-${p2}-${y}`;
    }
  }

  try {
    const date = new Date(trimmed);
    if (isNaN(date.getTime())) return trimmed;
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  } catch {
    return trimmed;
  }
}

export function formatDateTime(dateTimeString?: string | null): string {
  if (!dateTimeString) return '-';
  const trimmed = String(dateTimeString).trim();
  if (!trimmed) return '-';
  try {
    const date = new Date(trimmed);
    if (isNaN(date.getTime())) return trimmed;
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
  } catch {
    return trimmed;
  }
}

/**
 * Converts any date format (YYYY-MM-DD, ISO string, etc.) into DD-MM-YYYY for display/input fields
 */
export function toDisplayDate(val?: string | null): string {
  if (!val) return '';
  const formatted = formatDate(val);
  return formatted === '-' ? '' : formatted;
}

/**
 * Converts DD-MM-YYYY into ISO YYYY-MM-DD format for backend persistence
 */
export function toIsoDate(val?: string | null): string {
  if (!val) return '';
  const trimmed = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  if (/^\d{2}-\d{2}-\d{4}$/.test(trimmed)) {
    const [d, m, y] = trimmed.split('-');
    return `${y}-${m}-${d}`;
  }
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
    const [d, m, y] = trimmed.split('/');
    return `${y}-${m}-${d}`;
  }
  return trimmed;
}

export function formatConfidence(score: number): string {
  return `${Math.round(score * 100)}%`;
}

export function getConfidenceBadgeClass(score: number): {
  badgeClass: string;
  dotClass: string;
  label: string;
} {
  if (score >= 0.9) {
    return {
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dotClass: 'bg-emerald-500',
      label: 'High Confidence',
    };
  }
  if (score >= 0.75) {
    return {
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
      dotClass: 'bg-amber-500',
      label: 'Medium Confidence',
    };
  }
  return {
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
    label: 'Low Confidence',
  };
}

export function getStatusBadgeClass(status: string): string {
  switch (status) {
    case 'Validated':
    case 'Approved':
    case 'Completed':
    case 'Resolved':
    case 'Success':
    case 'MATCHED':
    case 'Pass':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    case 'Pending Review':
    case 'Pending':
    case 'Open':
    case 'PARTIAL MATCH':
    case 'Under Review':
    case 'Partial':
      return 'bg-amber-50 text-amber-700 border border-amber-200';
    case 'Processing':
    case 'In Progress':
      return 'bg-purple-50 text-purple-700 border border-purple-200 animate-pulse';
    case 'Rejected':
    case 'Failed':
    case 'MISMATCH':
    case 'Critical':
    case 'Fail':
      return 'bg-rose-50 text-rose-700 border border-rose-200';
    case 'Exception':
    case 'UNMATCHED':
    case 'MANUAL REVIEW':
    case 'Warning':
      return 'bg-purple-50 text-purple-700 border border-purple-200';
    default:
      return 'bg-slate-50 text-slate-700 border border-slate-200';
  }
}
