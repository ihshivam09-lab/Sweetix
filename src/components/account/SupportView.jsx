import { Check, ChevronDown, HelpCircle, Mail, MessageCircle, Send, Ticket } from 'lucide-react';
import { useState } from 'react';
import { SUPPORT_FAQS, SUPPORT_ISSUES } from '../../data/sweetixData';
import { useSweetix } from '../../context/SweetixContext';

export default function SupportView() {
  const {
    orders,
    supportTickets,
    createSupportTicket,
    replySupportTicket,
    preselectedSupportOrderId,
    storeSettings,
  } = useSweetix();
  const supportEmail = storeSettings?.supportEmail || 'sweetix.care@gmail.com';
  const instagramHandle = storeSettings?.instagramHandle || '_sweetixofficial';
  const instagramUrl =
    storeSettings?.instagramUrl || `https://www.instagram.com/${instagramHandle}`;
  const mailHref = `mailto:${supportEmail}?subject=${encodeURIComponent(
    'SWEETIX Order & Gifting Inquiry'
  )}`;
  const [selectedOrderId, setSelectedOrderId] = useState(
    () => preselectedSupportOrderId || orders[0]?.id || 'General'
  );
  const [issueType, setIssueType] = useState(SUPPORT_ISSUES[0]);
  const [issueText, setIssueText] = useState('');
  const [activeTicketId, setActiveTicketId] = useState(supportTickets[0]?.id || null);
  const [replyText, setReplyText] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [orderMenuOpen, setOrderMenuOpen] = useState(false);
  const [issueMenuOpen, setIssueMenuOpen] = useState(false);

  const activeTicket =
    supportTickets.find((t) => t.id === activeTicketId) || supportTickets[0] || null;

  const handleCreateTicket = (e) => {
    e.preventDefault();
    if (!issueText.trim()) return;
    const created = createSupportTicket({
      orderId: selectedOrderId,
      issueType,
      message: issueText.trim(),
    });
    setActiveTicketId(created.id);
    setIssueText('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-[#24130F]">
            Help Center &amp; Support
          </h2>
          <p className="text-xs sm:text-sm text-[#704638]">
            Raise a support ticket for an order or browse frequently asked questions
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={mailHref}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#24130F] border border-[#D4AF37]/50 text-xs font-semibold text-[#FFF8EF] hover:text-[#D4AF37] transition-colors cursor-pointer"
          >
            <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />
            <span>{supportEmail}</span>
          </a>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[#704638]/25 text-xs font-semibold text-[#24130F] hover:text-[#D4AF37] hover:border-[#D4AF37] transition-colors cursor-pointer"
          >
            <span>@{instagramHandle}</span>
          </a>
        </div>
      </div>

      {/* Quick Issue Selector */}
      <form
        onSubmit={handleCreateTicket}
        className="bg-white rounded-3xl p-5 sm:p-6 border border-[#704638]/15 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#704638]">
          <Ticket className="w-4 h-4 text-[#C6A16B]" />
          <span>Quick Issue Selector</span>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="relative">
            <label className="block text-xs font-bold text-[#704638] mb-1">Select Order</label>
            <button
              type="button"
              onClick={() => {
                setOrderMenuOpen((p) => !p);
                setIssueMenuOpen(false);
              }}
              className="w-full flex items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-[#FFF8EF] border border-[#704638]/20 text-sm text-[#24130F] cursor-pointer"
            >
              <span className="truncate">
                {selectedOrderId === 'General'
                  ? 'General / Pre-Order Inquiry'
                  : `Order #${selectedOrderId}`}
              </span>
              <ChevronDown className={`w-4 h-4 text-[#704638] transition-transform ${orderMenuOpen ? 'rotate-180' : ''}`} />
            </button>
            {orderMenuOpen && (
              <div className="absolute left-0 right-0 mt-1.5 z-30 rounded-2xl bg-white border border-[#C6A16B]/50 shadow-xl overflow-hidden p-1.5 space-y-0.5 max-h-56 overflow-y-auto">
                {orders.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => {
                      setSelectedOrderId(o.id);
                      setOrderMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-left cursor-pointer ${
                      selectedOrderId === o.id
                        ? 'bg-[#24130F] text-[#FFF8EF] font-semibold'
                        : 'text-[#24130F] hover:bg-[#FFF8EF]'
                    }`}
                  >
                    <span>Order #{o.id} ({o.placedDate})</span>
                    {selectedOrderId === o.id && <Check className="w-3.5 h-3.5 text-[#EAC58D]" />}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOrderId('General');
                    setOrderMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-left cursor-pointer ${
                    selectedOrderId === 'General'
                      ? 'bg-[#24130F] text-[#FFF8EF] font-semibold'
                      : 'text-[#24130F] hover:bg-[#FFF8EF]'
                  }`}
                >
                  <span>General / Pre-Order Inquiry</span>
                  {selectedOrderId === 'General' && <Check className="w-3.5 h-3.5 text-[#EAC58D]" />}
                </button>
              </div>
            )}
          </div>

          <div className="relative">
            <label className="block text-xs font-bold text-[#704638] mb-1">Issue Type</label>
            <button
              type="button"
              onClick={() => {
                setIssueMenuOpen((p) => !p);
                setOrderMenuOpen(false);
              }}
              className="w-full flex items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-[#FFF8EF] border border-[#704638]/20 text-sm text-[#24130F] cursor-pointer"
            >
              <span className="truncate">{issueType}</span>
              <ChevronDown className={`w-4 h-4 text-[#704638] transition-transform ${issueMenuOpen ? 'rotate-180' : ''}`} />
            </button>
            {issueMenuOpen && (
              <div className="absolute left-0 right-0 mt-1.5 z-30 rounded-2xl bg-white border border-[#C6A16B]/50 shadow-xl overflow-hidden p-1.5 space-y-0.5">
                {SUPPORT_ISSUES.map((issue) => (
                  <button
                    key={issue}
                    type="button"
                    onClick={() => {
                      setIssueType(issue);
                      setIssueMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-left cursor-pointer ${
                      issueType === issue
                        ? 'bg-[#24130F] text-[#FFF8EF] font-semibold'
                        : 'text-[#24130F] hover:bg-[#FFF8EF]'
                    }`}
                  >
                    <span>{issue}</span>
                    {issueType === issue && <Check className="w-3.5 h-3.5 text-[#EAC58D]" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <textarea
          rows={3}
          required
          value={issueText}
          onChange={(e) => setIssueText(e.target.value)}
          placeholder="Describe your request (e.g. spelling update, UGC reel link, or corporate bulk quote)..."
          className="w-full p-3.5 rounded-2xl bg-[#FFF8EF] border border-[#704638]/20 text-sm text-[#24130F] focus:outline-none focus:border-[#C6A16B]"
        />

        <button
          type="submit"
          className="px-6 py-2.5 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-sm font-semibold cursor-pointer"
        >
          Submit Support Ticket
        </button>
      </form>

      {/* Open Tickets & Live Chat */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#704638]/15 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#704638]">
            <MessageCircle className="w-4 h-4 text-[#C6A16B]" />
            <span>Your Support Tickets ({supportTickets.length})</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {supportTickets.map((t) => {
            const active = activeTicket?.id === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTicketId(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  active
                    ? 'bg-[#24130F] text-[#FFF8EF] border-[#24130F]'
                    : 'bg-[#FFF8EF] text-[#24130F] border-[#704638]/20'
                }`}
              >
                #{t.id} • {t.issueType}
              </button>
            );
          })}
        </div>

        {activeTicket && (
          <div className="rounded-2xl bg-[#FFF8EF] border border-[#704638]/15 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs border-b border-[#704638]/10 pb-2">
              <span className="font-bold text-[#24130F]">
                Ticket #{activeTicket.id} (Order: {activeTicket.orderId})
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                {activeTicket.status}
              </span>
            </div>

            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {activeTicket.messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs sm:text-sm ${
                      msg.sender === 'user'
                        ? 'bg-[#24130F] text-[#FFF8EF]'
                        : 'bg-white border border-[#C6A16B]/50 text-[#24130F]'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-[#704638] mt-0.5 px-1">{msg.time}</span>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!replyText.trim()) return;
                replySupportTicket(activeTicket.id, replyText);
                setReplyText('');
              }}
              className="flex gap-2 pt-1"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply..."
                className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-white border border-[#704638]/20 text-xs sm:text-sm"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-[#24130F] text-[#C6A16B] cursor-pointer"
                aria-label="Send reply"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Expandable FAQs */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#704638]/15 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#704638]">
          <HelpCircle className="w-4 h-4 text-[#C6A16B]" />
          <span>Frequently Asked Questions</span>
        </div>

        <div className="divide-y divide-[#704638]/10">
          {SUPPORT_FAQS.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={faq.q} className="py-3">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                  className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[#24130F]">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#704638] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="text-xs sm:text-sm text-[#38221D] mt-2 leading-relaxed">{faq.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
