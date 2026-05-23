import { getRequestStatusLabel } from './RequestStatusBadge';
import { Calendar, User } from 'lucide-react';

interface StatusHistoryItem {
  id: string | number;
  oldStatus?: string | null;
  newStatus: string;
  changedAt: string;
  changedBy?: { fullName: string } | null;
  note?: string | null;
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) {
    return '-';
  }

  return new Date(value).toLocaleString('tr-TR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function RequestStatusTimeline({ history }: { history?: StatusHistoryItem[] }) {
  if (!history?.length) {
    return (
      <div className="rounded-[1.5rem] border border-dashed border-gray-200 bg-slate-50/50 p-6 text-center text-sm font-bold text-gray-400">
        Durum geçmişi henüz oluşmadı.
      </div>
    );
  }

  return (
    <div className="relative border-l border-gray-200/80 ml-3.5 pl-6 space-y-6">
      {history.map((item) => {
        const isApproved = item.newStatus === 'APPROVED';
        const isRejected = item.newStatus === 'REJECTED';
        const isPending = item.newStatus === 'PENDING';
        
        return (
          <div key={item.id} className="relative group animate-fadeIn">
            {/* Timeline Marker Dot */}
            <div className={`absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white shadow-md transition-transform duration-300 group-hover:scale-125 ${
              isApproved ? 'bg-emerald-500 shadow-emerald-500/20' :
              isRejected ? 'bg-rose-500 shadow-rose-500/20' :
              isPending ? 'bg-amber-500 shadow-amber-500/20' :
              'bg-slate-400'
            }`} />

            {/* Stepper Card */}
            <div className="rounded-2xl border border-gray-100 bg-white/70 backdrop-blur p-5 shadow-sm transition-all duration-300 hover:shadow-md hover:bg-white">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="font-black text-gray-800 text-[15px] tracking-tight">
                  {item.oldStatus 
                    ? `${getRequestStatusLabel(item.oldStatus)} → ${getRequestStatusLabel(item.newStatus)}` 
                    : `${getRequestStatusLabel(item.newStatus)} olarak oluşturuldu`}
                </div>
                <div className="text-xs font-bold text-gray-400 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-gray-300" />
                  {formatDateTime(item.changedAt)}
                </div>
              </div>
              <div className="mt-3.5 flex items-center gap-2 text-xs font-bold text-gray-500 bg-slate-50/50 rounded-xl px-3 py-1.5 w-fit border border-slate-100/50">
                <User className="w-3.5 h-3.5 text-gray-400" />
                <span>
                  İşlem Yapan: <span className="font-black text-gray-700">{item.changedBy?.fullName || 'Sistem'}</span>
                </span>
              </div>
              {item.note && (
                <div className="mt-3 text-sm font-medium text-gray-600 leading-relaxed italic pl-3 border-l-2 border-orange-500/50">
                  &ldquo;{item.note}&rdquo;
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
