import { Ban, FileText, Package, RotateCcw, Truck } from 'lucide-react';
import { useSweetix } from '../../context/SweetixContext';

export default function OrdersView() {
  const { orders, navigateTo, setInvoiceOrderId, reorderOrder, cancelOrder, requestConfirm } =
    useSweetix();

  const getStatusBadge = (order) => {
    if (order.status === 'Cancelled') return 'bg-red-50 text-red-700 border-red-200';
    if (order.status === 'Delivered' || order.statusStep === 5)
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (order.statusStep >= 2) return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-[#FFF8EF] text-[#24130F] border-[#C6A16B]';
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-[#24130F]">My Orders</h2>
        <p className="text-xs sm:text-sm text-[#704638]">
          Track live crafting status, view order receipts, or reorder gifts
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-[#704638]/15 space-y-3">
          <Package className="w-9 h-9 text-[#C6A16B] mx-auto" />
          <p className="text-sm text-[#704638]">No orders placed yet.</p>
          <button
            type="button"
            onClick={() => navigateTo('shop')}
            className="px-5 py-2.5 rounded-full bg-[#24130F] text-[#FFF8EF] text-xs font-semibold cursor-pointer"
          >
            Shop Chocolates
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const canCancel = order.statusStep < 2 && order.status !== 'Cancelled';
            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-[#704638]/15 p-4 sm:p-5 shadow-xs space-y-4"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#704638]/10 pb-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#C6A16B]">
                      Order #{order.id}
                    </p>
                    <p className="text-xs text-[#704638]">Placed on {order.placedDate}</p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold border ${getStatusBadge(
                        order
                      )}`}
                    >
                      {order.status || 'In Transit'}
                    </span>
                    <span className="font-bold text-base text-[#24130F]">₹{order.total}</span>
                  </div>
                </div>

                {/* Items */}
                <div
                  onClick={() => navigateTo('track', { orderId: order.id })}
                  className="space-y-2.5 cursor-pointer"
                >
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#FAF0DC] border border-[#704638]/10 shrink-0">
                        <img
                          src={item.image || '/images/prod-1-bar.jpg'}
                          alt={item.name}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-bold text-[#24130F] truncate">
                          {item.quantity}× {item.name}
                        </p>
                        {item.customMessage && (
                          <span className="inline-block mt-0.5 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FFF8EF] border border-[#C6A16B]/50 text-[#704638]">
                            Engraved: &ldquo;{item.customMessage}&rdquo;
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-semibold text-[#38221D] shrink-0">
                        ₹{item.price * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#704638]/10">
                  <button
                    type="button"
                    onClick={() => navigateTo('track', { orderId: order.id })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#24130F] text-[#FFF8EF] text-xs font-semibold cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5 text-[#C6A16B]" />
                    <span>Track Order</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setInvoiceOrderId(order.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#704638]/25 text-[#24130F] hover:bg-[#FFF8EF] text-xs font-semibold cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#C6A16B]" />
                    <span>Order Receipt</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => reorderOrder(order)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#C6A16B] text-[#24130F] hover:bg-[#FFF8EF] text-xs font-semibold cursor-pointer"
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
                          ? 'Cancel order'
                          : 'Cancellation disabled once customization & greeting printing begins'
                      }
                      onClick={() =>
                        canCancel &&
                        requestConfirm({
                          title: 'Cancel Order?',
                          message: `Cancel order #${order.id}? Any reward points earned will be reversed.`,
                          confirmLabel: 'Cancel Order',
                          cancelLabel: 'Keep Order',
                          onConfirm: () => cancelOrder(order.id),
                        })
                      }
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold ${
                        canCancel
                          ? 'border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer'
                          : 'border border-[#704638]/15 text-[#704638]/50 bg-[#FFF8EF]/60 cursor-not-allowed'
                      }`}
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>{canCancel ? 'Cancel Order' : 'In Printing (No Cancel)'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
