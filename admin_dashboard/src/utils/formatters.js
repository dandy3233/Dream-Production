export const formatters = {
  currency: (n) => `${Number(n || 0).toLocaleString()} ETB`,
  date: (d) => d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—',
};
