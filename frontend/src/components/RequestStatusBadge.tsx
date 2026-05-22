export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

const STATUS_STYLES: Record<RequestStatus, string> = {
  PENDING: 'bg-amber-100 text-amber-700 border border-amber-200',
  APPROVED: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
  REJECTED: 'bg-rose-100 text-rose-700 border border-rose-200',
  CANCELLED: 'bg-slate-100 text-slate-700 border border-slate-200',
};

const STATUS_LABELS: Record<RequestStatus, string> = {
  PENDING: 'Beklemede',
  APPROVED: 'Onaylandı',
  REJECTED: 'Reddedildi',
  CANCELLED: 'İptal edildi',
};

export function getRequestStatusLabel(status: RequestStatus | string): string {
  return STATUS_LABELS[status as RequestStatus] || status;
}

export default function RequestStatusBadge({ status }: { status: RequestStatus | string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[status as RequestStatus] || STATUS_STYLES.CANCELLED}`}>
      {getRequestStatusLabel(status)}
    </span>
  );
}
