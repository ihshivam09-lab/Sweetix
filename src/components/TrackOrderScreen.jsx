import { Ban, Check, Clock, FileText, MapPin, Package, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { useSweetix } from '../context/SweetixContext';

function CourierIllustration() {
  return (
    <svg viewBox="0 0 180 96" className="w-36 h-20 shrink-0" fill="none" aria-hidden="true">
      {/* Ground */}
      <ellipse cx="92" cy="84" rx="74" ry="6" fill="#C6A16B" fillOpacity="0.22" />
      {/* Truck Cargo Box */}
      <rect x="24" y="24" width="84" height="46" rx="8" fill="#24130F" />
      <rect x="28" y="28" width="76" height="38" rx="5" stroke="#C6A16B" strokeWidth="1.2" strokeOpacity="0.6" />
      {/* SWEETIX badge on truck */}
      <text
        x="66"
        y="50"
        textAnchor="middle"
        fill="#E2C596"
        fontSize="11"
        fontWeight="700"
        letterSpacing="2"
        fontFamily="serif"
      >
        SWEETIX
      </text>
      {/* Cab */}
      <path d="M108 36H136L148 52V70H108V36Z" fill="#C6A16B" />
      <path d="M114 41H133L141 52H114V41Z" fill="#FFF8EF" />
      {/* Wheels */}
      <circle cx="48" cy="72" r="10" fill="#38221D" stroke="#FFF8EF" strokeWidth="2.5" />
      <circle cx="48" cy="72" r="3.5" fill="#C6A16B" />
      <circle cx="128" cy="72" r="10" fill="#38221D" stroke="#FFF8EF" strokeWidth="2.5" />
      <circle cx="128" cy="72" r="3.5" fill="#C6A16B" />
      {/* Speed lines */}
      <line x1="6" y1="36" x2="18" y2="36" stroke="#C6A16B" strokeWidth="2" strokeLinecap="round" />
      <line x1="2" y1="46" x2="18" y2="46" stroke="#704638" strokeWidth="2" strokeLinecap="round" />
      <line x1="10" y1="56" x2="18" y2="56" stroke="#C6A16B" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function TrackOrderScreen() {
  const {
    orders,
    activeOrderId,
    setActiveOrderId,
    navigateTo,
    setInvoiceOrderId,
    reorderOrder,
    cancelOrder,
    requestConfirm,
  } = useSweetix();
  const order = orders.find((o) => o.id === activeOrderId) || orders[0];
  const canCancel = order && order.statusStep < 2 && order.status !== 'Cancelled';

  if (!order) {
    return (
      <div className="bg-white rounded-3xl border border-[#704638]/15 p-10 text-center space-y-3">
        <Package className="w-10 h-10 text-[#C6A16B] mx-auto" />
        <h2 className="font-luxury text-2xl font-bold text-[#24130F]">No Orders Yet</h2>
        <p className="text-sm text-[#704638]">Once you place a SWEETIX gift order, track every craft milestone here.</p>
        <button
          type="button"
          onClick={() => navigateTo('shop')}
          className="px-6 py-2.5 rounded-full bg-[#24130F] text-[#FFF8EF] text-sm font-semibold cursor-pointer"
        >
          Shop Chocolates
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-8">
      {/* Header + Order Switcher if multiple orders */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#704638]">
            Live Fulfillment Status
          </span>
          <h1 className="font-luxury text-3xl sm:text-4xl font-bold text-[#24130F] mt-0.5">
            Track Order
          </h1>
        </div>

        {orders.length > 1 && (
          <select
            value={order.id}
            onChange={(e) => setActiveOrderId(e.target.value)}
            aria-label="Select Order"
            className="px-4 py-2 rounded-full bg-white border border-[#704638]/20 text-xs sm:text-sm font-semibold text-[#24130F] cursor-pointer"
          >
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                Order #{o.id} ({o.placedDate})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-3xl border border-[#704638]/15 shadow-xs overflow-hidden">
        {/* Order Header */}
        <div className="bg-gradient-to-r from-[#24130F] to-[#38221D] text-[#FFF8EF] p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#C6A16B] font-semibold">
              Order #{order.id}
            </p>
            <p className="text-sm sm:text-base text-[#F6EBDC] mt-1">
              Placed on {order.placedDate}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs text-[#F6EBDC]/75">Order Total</p>
            <p className="text-xl font-bold text-[#E2C596]">₹{order.total}</p>
          </div>
        </div>

        {/* 5-Step Vertical Timeline */}
        <div className="p-4 sm:p-8">
          <div className="relative space-y-6">
            {order.timeline.map((step, index) => {
              const isCompleted = step.status === 'completed';
              const isActive = step.status === 'active';
              const isLast = index === order.timeline.length - 1;

              return (
                <div key={step.title} className="relative flex items-start gap-4">
                  {/* Connector Line */}
                  {!isLast && (
                    <div
                      className={`absolute left-4 top-8 -bottom-6 w-0.5 ${
                        isCompleted ? 'bg-emerald-600' : 'bg-[#704638]/20'
                      }`}
                    />
                  )}

                  {/* Step Indicator Dot */}
                  <div
                    className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 ${
                      isCompleted
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : isActive
                          ? 'bg-amber-500 border-amber-500 text-white shadow-md shadow-amber-500/30 ring-4 ring-amber-100'
                          : 'bg-[#FFF8EF] border-[#704638]/25 text-[#704638]/50'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-4 h-4 stroke-[2.8]" />
                    ) : isActive ? (
                      <Truck className="w-4 h-4" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                  </div>

                  {/* Step Details */}
                  <div className="flex-1 pt-0.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3
                        className={`text-sm sm:text-base font-bold ${
                          isActive
                            ? 'text-amber-700'
                            : isCompleted
                              ? 'text-[#24130F]'
                              : 'text-[#704638]/70'
                        }`}
                      >
                        {step.title}
                      </h3>
                      {isActive && (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                          In Progress
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-xs sm:text-sm mt-0.5 ${
                        isActive ? 'text-amber-700 font-semibold' : 'text-[#704638]'
                      }`}
                    >
                      {step.time}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Items & Address Summary */}
        <div className="px-4 pb-5 sm:px-6 sm:pb-6 grid sm:grid-cols-2 gap-3.5 sm:gap-4">
          <div className="rounded-2xl bg-[#FFF8EF] p-4 border border-[#704638]/12 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#704638]">
              Items in This Box
            </h4>
            <ul className="space-y-1.5 text-xs sm:text-sm text-[#24130F]">
              {order.items.map((item, idx) => (
                <li key={idx} className="flex justify-between gap-2">
                  <span className="font-medium">
                    {item.quantity}× {item.name}
                  </span>
                  <span className="font-semibold">₹{item.price * item.quantity}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-[#FFF8EF] p-4 border border-[#704638]/12 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#704638] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C6A16B]" />
              <span>Delivery Destination</span>
            </h4>
            <p className="text-xs sm:text-sm text-[#38221D] leading-relaxed">{order.address}</p>
          </div>
        </div>

        {/* Order Actions Bar */}
        <div className="px-4 pb-5 sm:px-6 sm:pb-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setInvoiceOrderId(order.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#24130F] text-[#FFF8EF] text-xs font-semibold cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#C6A16B]" />
            <span>Order Receipt / Summary</span>
          </button>
          <button
            type="button"
            onClick={() => reorderOrder(order)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#C6A16B] text-[#24130F] hover:bg-[#FFF8EF] text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#704638]" />
            <span>Reorder Gift</span>
          </button>
          {order.status !== 'Cancelled' && (
            <button
              type="button"
              disabled={!canCancel}
              title={
                canCancel
                  ? 'Cancel Order'
                  : 'Cancellation disabled once customization & greeting printing begins'
              }
              onClick={() =>
                canCancel &&
                requestConfirm({
                  title: 'Cancel Order?',
                  message: `Cancel order #${order.id}?`,
                  confirmLabel: 'Cancel Order',
                  cancelLabel: 'Keep Order',
                  onConfirm: () => cancelOrder(order.id),
                })
              }
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold ${
                canCancel
                  ? 'border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer'
                  : 'border border-[#704638]/15 text-[#704638]/55 bg-[#FFF8EF]/60 cursor-not-allowed'
              }`}
            >
              <Ban className="w-3.5 h-3.5" />
              <span>{canCancel ? 'Cancel Order' : 'Printing Started (No Cancel)'}</span>
            </button>
          )}
        </div>

        {/* Footer Illustration: SWEETIX Delivery Courier Card */}
        <div className="bg-gradient-to-r from-[#F6EBDC] via-[#FFF8EF] to-[#F6EBDC] border-t border-[#C6A16B]/30 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#704638]">
              <ShieldCheck className="w-4 h-4 text-[#C6A16B]" />
              <span>SWEETIX Insulated Express Courier</span>
            </div>
            <p className="text-sm font-semibold text-[#24130F]">
              Temperature-safe chocolate delivery in progress
            </p>
            <p className="text-xs text-[#704638]">
              Each customized bar &amp; separately printed greeting is sealed and verified prior to dispatch.
            </p>
          </div>
          <CourierIllustration />
        </div>
      </div>
    </div>
  );
}
