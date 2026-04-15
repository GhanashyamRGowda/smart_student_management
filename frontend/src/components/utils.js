export const getInitials = (name = '') =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

export const formatDate = (date) => {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const statusBadge = (status) => {
  const map = {
    'Active': 'badge-success', 'Inactive': 'badge-danger',
    'Graduated': 'badge-info', 'Suspended': 'badge-warning', 'On Leave': 'badge-warning',
    'Present': 'badge-success', 'Absent': 'badge-danger', 'Late': 'badge-warning', 'Excused': 'badge-info',
  };
  return <span className={`badge ${map[status] || 'badge-info'}`}>{status}</span>;
};

export const gradeChip = (grade) => {
  const cls = (grade || 'F').replace('+', 'plus');
  return <span className={`grade-chip grade-${cls}`}>{grade}</span>;
};

let toastTimeout;
export const showToast = (message, type = 'success') => {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  clearTimeout(toastTimeout);
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.innerHTML = `<span style="font-size:15px">${type === 'success' ? '✓' : '✕'}</span><span>${message}</span>`;
  document.body.appendChild(t);
  toastTimeout = setTimeout(() => t.remove(), 3000);
};
