import {
  AlertTriangle,
  Ban,
  Check,
  Gift,
  PackageCheck,
  Sparkles,
  Truck,
} from 'lucide-react';

const STEPS = [
  {
    step: 1,
    title: 'Order Confirmed',
    subtitle: 'Payment verified & queued in our studio',
    Icon: Check,
  },
  {
    step: 2,
    title: 'Handcrafted & Customizing',
    subtitle: 'Ashish & team are preparing your custom gift box',
    Icon: Sparkles,
  },
  {
    step: 3,
    title: 'Packed with Care',
    subtitle: 'Temperature-safe insulated thermal box sealed',
    Icon: PackageCheck,
  },
  {
    step: 4,
    title: 'Out for Delivery',
    subtitle: 'Express courier dispatched to your doorstep',
    Icon: Truck,
  },
  {
    step: 5,
    title: 'Delivered',
    subtitle: 'Delivered safely — enjoy your chocolates',
    Icon: Gift,
  },
];

function resolveStepFromStatus(status, statusStep) {
  const raw = String(status || '').trim().toLowerCase();
  if (raw.includes('cancel')) return { kind: 'cancelled', step: 0 };
  if (raw.includes('hold') || raw.includes('pause')) return { kind: 'on_hold', step: Math.max(1, Number(statusStep) || 1) };
  if (raw.includes('deliver') && !raw.includes('out')) return { kind: 'normal', step: 5 };
  if (raw.includes('out_for_delivery') || raw.includes('out for delivery') || raw.includes('shipped') || raw.includes('dispatch')) {
    return { kind: 'normal', step: 4 };
  }
  if (raw.includes('pack') || raw.includes('quality')) return { kind: 'normal', step: 3 };
  if (raw.includes('prepar') || raw.includes('handcraft') || raw.includes('customiz')) {
    return { kind: 'normal', step: 2 };
  }
  if (raw.includes('confirm') || raw.includes('paid') || raw.includes('placed')) {
    return { kind: 'normal', step: Math.max(1, Number(statusStep) || 1) };
  }
  if (raw.includes('pending')) {
    return { kind: 'normal', step: 1 };
  }
  const numeric = Number(statusStep);
  if (Number.isFinite(numeric) && numeric >= 1 && numeric <= 5) {
    return { kind: 'normal', step: numeric };
  }
  return { kind: 'normal', step: 1 };
}

export default function OrderTrackingStepper({
  status = 'confirmed',
  statusStep = 1,
  placedDate = '',
  expectedDate = 'Expected under 10 days',
  deliveryDate = '',
  onNeedHelp,
}) {
  const resolved = resolveStepFromStatus(status, statusStep);

  if (resolved.kind === 'cancelled') {
    return (
      <div className="rounded-2xl bg-gradient-to-br from-[#24130F] via-[#1B0E0B] to-[#140803] border border-red-400/35 p-4 text-[#FFF8EF] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-red-300 font-bold text-xs sm:text-sm">
            <Ban className="w-4 h-4 shrink-0" />
            <span>Order Cancelled</span>
          </div>
          {placedDate && (
            <span className="text-[11px] text-[#F6EBDC]/70">Placed {placedDate}</span>
          )}
        </div>
        <p className="text-xs text-[#F6EBDC]/80">
          This order was cancelled. If a payment was captured, refunds are processed within 5–7 business days.
        </p>
        {onNeedHelp && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNeedHelp();
            }}
            className="text-[11px] font-semibold text-[#EAC58D] hover:underline cursor-pointer"
          >
            Need Help with This Order? →
          </button>
        )}
      </div>
    );
  }

  if (resolved.kind === 'on_hold') {
    return (
      <div className="rounded-2xl bg-gradient-to-br from-[#24130F] via-[#1B0E0B] to-[#140803] border border-amber-400/40 p-4 text-[#FFF8EF] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-xs sm:text-sm">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Order On Hold</span>
          </div>
          {placedDate && (
            <span className="text-[11px] text-[#F6EBDC]/70">Placed {placedDate}</span>
          )}
        </div>
        <p className="text-xs text-[#F6EBDC]/80">
          Our chocolatier team paused fulfillment briefly to verify customization or delivery details.
        </p>
        {onNeedHelp && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNeedHelp();
            }}
            className="text-[11px] font-semibold text-[#EAC58D] hover:underline cursor-pointer"
          >
            Need Help with This Order? →
          </button>
        )}
      </div>
    );
  }

  const currentStep = resolved.step;
  const progressPct = Math.round(((currentStep - 1) / (STEPS.length - 1)) * 100);
  const etaText = deliveryDate ? `Target: ${deliveryDate}` : expectedDate;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="rounded-2xl bg-gradient-to-br from-[#24130F] via-[#1B0E0B] to-[#140803] backdrop-blur-md border border-[#D4AF37]/30 p-4 sm:p-5 text-[#FFF8EF] shadow-lg space-y-4 cursor-default"
    >
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/15 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse" />
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-[#EAC58D]">
            Live Order Progress • Step {currentStep} of 5
          </span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-[#F6EBDC]/75">
          {placedDate && <span>{placedDate}</span>}
          {placedDate && etaText && <span>•</span>}
          {etaText && <span className="text-[#EAC58D] font-semibold">{etaText}</span>}
        </div>
      </div>

      {/* Desktop Horizontal Stepper (md+) */}
      <div className="hidden md:block relative pt-1">
        <div className="absolute left-[10%] right-[10%] top-5 h-1 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 via-[#D4AF37] to-[#EAC58D] transition-all duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-5 gap-2 relative z-10">
          {STEPS.map((s) => {
            const Icon = s.Icon;
            const isCompleted = currentStep > s.step || (currentStep === 5 && s.step === 5);
            const isActive = currentStep === s.step && currentStep < 5;

            return (
              <div key={s.step} className="flex flex-col items-center text-center px-1">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    isCompleted
                      ? 'bg-emerald-500 border-emerald-400 text-[#140803] shadow-md shadow-emerald-500/25'
                      : isActive
                        ? 'bg-[#D4AF37] border-[#FFF8EF] text-[#140803] shadow-lg shadow-[#D4AF37]/40 ring-4 ring-[#D4AF37]/25 animate-pulse'
                        : 'bg-[#1F110D] border-white/15 text-[#F6EBDC]/40'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <p
                  className={`mt-2 text-xs font-bold leading-tight ${
                    isCompleted
                      ? 'text-emerald-300'
                      : isActive
                        ? 'text-[#EAC58D]'
                        : 'text-[#F6EBDC]/45'
                  }`}
                >
                  {s.title}
                </p>
                <p className="mt-1 text-[10px] leading-snug text-[#F6EBDC]/65 max-w-[140px]">
                  {s.subtitle}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile Vertical Stepper (< md) */}
      <div className="md:hidden relative space-y-3.5 pl-1">
        {STEPS.map((s, idx) => {
          const Icon = s.Icon;
          const isCompleted = currentStep > s.step || (currentStep === 5 && s.step === 5);
          const isActive = currentStep === s.step && currentStep < 5;
          const isLast = idx === STEPS.length - 1;

          return (
            <div key={s.step} className="relative flex items-start gap-3">
              {!isLast && (
                <div
                  className={`absolute left-[13px] top-7 -bottom-3.5 w-0.5 ${
                    currentStep > s.step ? 'bg-emerald-400' : 'bg-white/15'
                  }`}
                />
              )}
              <div
                className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center border shrink-0 ${
                  isCompleted
                    ? 'bg-emerald-500 border-emerald-400 text-[#140803]'
                    : isActive
                      ? 'bg-[#D4AF37] border-[#FFF8EF] text-[#140803] ring-4 ring-[#D4AF37]/25 animate-pulse'
                      : 'bg-[#1F110D] border-white/15 text-[#F6EBDC]/40'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={`text-xs font-bold ${
                      isCompleted
                        ? 'text-emerald-300'
                        : isActive
                          ? 'text-[#EAC58D]'
                          : 'text-[#F6EBDC]/50'
                    }`}
                  >
                    {s.title}
                  </p>
                  {isActive && (
                    <span className="px-2 py-0.5 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#EAC58D] text-[9px] font-bold">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#F6EBDC]/65 leading-snug">{s.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Need Help Footer Link */}
      {onNeedHelp && (
        <div className="pt-2 border-t border-[#D4AF37]/15 flex items-center justify-between gap-2">
          <span className="text-[10px] text-[#F6EBDC]/60">
            Updates automatically when your order status advances
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNeedHelp();
            }}
            className="text-[11px] font-bold text-[#EAC58D] hover:text-[#FFF8EF] hover:underline cursor-pointer shrink-0"
          >
            Need Help with This Order? →
          </button>
        </div>
      )}
    </div>
  );
}
