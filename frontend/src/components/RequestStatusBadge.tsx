export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

const STATUS_STYLES: Record<RequestStatus, string> = {
  PENDING: 'bg-gradient-to-r from-amber-50 to-amber-100/50 text-amber-700 border border-amber-200/60 shadow-sm shadow-amber-500/[0.03]',
  APPROVED: 'bg-gradient-to-r from-emerald-50 to-emerald-100/50 text-emerald-700 border border-emerald-200/60 shadow-sm shadow-emerald-500/[0.03]',
  REJECTED: 'bg-gradient-to-r from-rose-50 to-rose-100/50 text-rose-700 border border-rose-200/60 shadow-sm shadow-rose-500/[0.03]',
  CANCELLED: 'bg-gradient-to-r from-slate-50 to-slate-100/50 text-slate-700 border border-slate-200/60',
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
  const currentStatus = (status as RequestStatus) || 'CANCELLED';
  
  return (
    <span className={`inline-flex items-center rounded-2xl px-3.5 py-1.5 text-[10px] font-black uppercase tracking-widest ${STATUS_STYLES[currentStatus]}`}>
      <span className={`w-1.5 h-1.5 rounded-full mr-2 shrink-0 ${
        currentStatus === 'PENDING' ? 'bg-amber-500 animate-pulse' :
        currentStatus === 'APPROVED' ? 'bg-emerald-500' :
        currentStatus === 'REJECTED' ? 'bg-rose-500' : 'bg-slate-400'
      }`} />
      {getRequestStatusLabel(status)}
    </span>
  );
}
