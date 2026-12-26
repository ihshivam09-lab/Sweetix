import { ArrowLeft, Download, Printer, ShieldCheck } from 'lucide-react';
import { BRAND } from '../data/sweetixData';
import { useSweetix } from '../context/SweetixContext';

// TODO: Add verified GSTIN & tax breakdown once registered

export default function InvoiceModal() {
  const { invoiceOrderId, goBack, orders, user, showToast, navigateTo } = useSweetix();

  const order = invoiceOrderId ? orders.find((o) => o.id === invoiceOrderId) : null;
  if (!order) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center py-16 space-y-4">
        <p className="font-luxury text-2xl font-bold text-[#24130F]">Receipt not found</p>
        <button
          type="button"
          onClick={() => navigateTo('orders')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#24130F] text-[#FFF8EF] text-sm font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#C6A16B]" />
          <span>Back to My Orders</span>
        </button>
      </div>
    );
  }

  const subtotal =
    order.subtotal ||
    order.items.reduce((sum, i) => sum + (i.price || 0) * (i.quantity || 1), 0);
  const delivery = order.deliveryFee ?? 49;
  const discount = order.discountAmount ?? 0;

  const handleDownloadTxt = () => {
    const lines = [
      '============================================',
      '          SWEETIX CHOCOLATIER               ',
      '          ORDER RECEIPT / SUMMARY           ',
      '============================================',
      `Receipt No: RCPT-${order.id}`,
      `Order ID:   #${order.id}`,
      `Order Date: ${order.placedDate}`,
      `Customer:   ${user.name} (${user.email})`,
      `Ship To:    ${order.address}`,
      `Payment:    ${order.paymentMethod || 'Prepaid'}`,
      '--------------------------------------------',
      'ITEMS:',
      ...order.items.map(
        (item) =>
          `- ${item.quantity}x ${item.name}${
            item.customMessage ? ` [Engraved: ${item.customMessage}]` : ''
          }  ${order.hidePriceOnInvoice ? '(Gift - Price Hidden)' : `INR ${item.price * item.quantity}`}`
      ),
      '--------------------------------------------',
      order.hidePriceOnInvoice
        ? 'TOTAL: [PRICE HIDDEN - SENT AS GIFT]'
        : [
            `Subtotal:        INR ${subtotal}`,
            ...(discount > 0 ? [`Discount:       -INR ${discount}`] : []),
            `Delivery:        INR ${delivery}`,
            `GRAND TOTAL:     INR ${order.total}`,
          ].join('\n'),
      '============================================',
      BRAND.qualityPromise,
      'Thank you for gifting with SWEETIX!',
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SWEETIX-Receipt-${order.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Order Receipt for #${order.id} downloaded`);
  };

  return (
    <div className="min-h-[75vh] pb-12 max-w-2xl mx-auto space-y-5">
      <div>
        <button
          type="button"
          onClick={() => goBack('orders')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#704638]/20 text-[#24130F] hover:border-[#C6A16B] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#704638]" />
          <span>Back to My Orders</span>
        </button>
      </div>

      <section className="w-full bg-[#FFF8EF] rounded-3xl border border-[#C6A16B]/50 shadow-sm overflow-hidden flex flex-col">
        <div className="px-5 sm:px-6 py-4 bg-[#24130F] text-[#FFF8EF]">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A16B] font-bold">
            Order Receipt / Summary
          </p>
          <h1 className="font-luxury text-xl font-bold">Receipt #RCPT-{order.id}</h1>
        </div>

        <div className="p-5 sm:p-6 space-y-4 text-xs sm:text-sm">
          <div className="bg-white rounded-2xl p-4 border border-[#704638]/15 flex flex-wrap justify-between gap-3">
            <div>
              <p className="font-luxury text-base font-bold text-[#24130F]">SWEETIX Chocolatier</p>
              <p className="text-[11px] text-[#704638] mt-0.5">{BRAND.qualityPromise}</p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs font-bold text-[#24130F]">Order #{order.id}</p>
              <p className="text-xs text-[#704638]">Date: {order.placedDate}</p>
              <p className="text-xs text-[#704638]">Payment: {order.paymentMethod || 'Prepaid'}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-[#704638]/15 space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#704638]">
              Billed &amp; Shipped To
            </p>
            <p className="font-bold text-[#24130F]">{user.name}</p>
            <p className="text-xs text-[#38221D]">{order.address}</p>
          </div>

          <div className="bg-white rounded-2xl border border-[#704638]/15 overflow-hidden">
            <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-[#F6EBDC] text-[10px] font-bold uppercase tracking-wider text-[#704638]">
              <div className="col-span-7">Item Description</div>
              <div className="col-span-2 text-center">Qty</div>
              <div className="col-span-3 text-right">Amount</div>
            </div>
            <div className="divide-y divide-[#704638]/10">
              {order.items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 px-4 py-3 text-xs">
                  <div className="col-span-7">
                    <p className="font-semibold text-[#24130F]">{item.name}</p>
                    {item.customMessage && (
                      <p className="text-[10px] text-[#704638]">
                        Engraved: &ldquo;{item.customMessage}&rdquo;
                      </p>
                    )}
                  </div>
                  <div className="col-span-2 text-center">{item.quantity}</div>
                  <div className="col-span-3 text-right font-semibold text-[#24130F]">
                    {order.hidePriceOnInvoice ? 'Gift' : `₹${item.price * item.quantity}`}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {order.hidePriceOnInvoice ? (
            <div className="p-3.5 rounded-2xl bg-[#C6A16B]/20 border border-[#C6A16B] text-xs font-semibold text-[#24130F] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#704638]" />
              <span>Sent as Gift — Prices are hidden on the physical package receipt.</span>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-4 border border-[#704638]/15 space-y-1.5 text-xs">
              <div className="flex justify-between text-[#704638]">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Discount</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between text-[#704638]">
                <span>Temperature-Protected Delivery</span>
                <span>₹{delivery}</span>
              </div>
              <div className="border-t border-[#704638]/15 pt-2 flex justify-between font-bold text-sm text-[#24130F]">
                <span>Order Total</span>
                <span>₹{order.total}</span>
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 bg-white border-t border-[#704638]/15 flex gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 py-2.5 px-4 rounded-xl border border-[#24130F] text-[#24130F] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Summary</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#24130F] text-[#FFF8EF] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#C6A16B]" />
            <span>Download Receipt</span>
          </button>
        </div>
      </section>
    </div>
  );
}
