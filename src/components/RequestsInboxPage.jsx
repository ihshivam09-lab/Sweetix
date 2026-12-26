import { ArrowLeft, Inbox, RefreshCw, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSweetix } from '../context/SweetixContext';
import { supabase } from '../lib/supabase';
import { CUSTOM_REQUESTS_STORAGE_KEY } from './CustomRequestPage';

const INBOX_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'new_today', label: 'New Today' },
  { id: 'quoted', label: 'Quoted' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'shipped', label: 'Shipped' },
];

const STATUS_LABELS = {
  new_review: 'Request Received',
  reviewing: 'Concierge Reviewing',
  quoted: 'Quote & Mockup Ready',
  confirmed: 'Confirmed & Crafting',
  shipped: 'Shipped',
};

export default function RequestsInboxPage() {
  const { goBack, navigateTo, showToast } = useSweetix();
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadRequests = async () => {
    setLoading(true);
    let localRows = [];
    try {
      const raw = JSON.parse(window.localStorage.getItem(CUSTOM_REQUESTS_STORAGE_KEY) || '[]');
      if (Array.isArray(raw)) localRows = raw;
    } catch {
      localRows = [];
    }

    if (supabase) {
      try {
        const { data } = await supabase
          .from('custom_requests')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100);
        if (Array.isArray(data) && data.length > 0) {
          const map = new Map();
          data.forEach((r) => map.set(r.request_code, r));
          localRows.forEach((r) => {
            if (!map.has(r.request_code)) map.set(r.request_code, r);
          });
          setRequests(
            Array.from(map.values()).sort(
              (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
            )
          );
          setLoading(false);
          return;
        }
      } catch {
        // fallback to localRows
      }
    }

    setRequests(localRows);
    setLoading(false);
  };

  useEffect(() => {
    loadRequests();
    if (!supabase) return undefined;
    const channel = supabase
      .channel('sweetix-custom-requests-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'custom_requests' },
        () => {
          loadRequests();
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const updateStatus = async (requestCode, nextStatus) => {
    setRequests((prev) =>
      prev.map((r) => (r.request_code === requestCode ? { ...r, status: nextStatus } : r))
    );
    try {
      const local = JSON.parse(window.localStorage.getItem(CUSTOM_REQUESTS_STORAGE_KEY) || '[]');
      if (Array.isArray(local)) {
        window.localStorage.setItem(
          CUSTOM_REQUESTS_STORAGE_KEY,
          JSON.stringify(
            local.map((r) =>
              r.request_code === requestCode ? { ...r, status: nextStatus } : r
            )
          )
        );
      }
    } catch {
      // ignore
    }
    if (supabase) {
      await supabase
        .from('custom_requests')
        .update({ status: nextStatus })
        .eq('request_code', requestCode);
    }
    showToast(`${requestCode} updated to ${STATUS_LABELS[nextStatus] || nextStatus}`, 'success');
  };

  const todayPrefix = new Date().toISOString().slice(0, 10);
  const filtered = useMemo(() => {
    if (filter === 'all') return requests;
    if (filter === 'new_today') {
      return requests.filter((r) => String(r.created_at || '').startsWith(todayPrefix));
    }
    return requests.filter((r) => r.status === filter);
  }, [requests, filter, todayPrefix]);

  return (
    <div className="max-w-5xl mx-auto pb-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goBack('orders')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#704638]/20 text-[#191512] text-xs sm:text-sm font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#704638]" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadRequests}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#704638]/20 text-xs font-semibold text-[#191512] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => navigateTo('custom-request')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#191512] text-[#D4A359] text-xs font-bold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>New Request</span>
          </button>
        </div>
      </div>

      <div className="rounded-[28px] bg-[#191512] text-[#F6F1E7] border border-[#D4A359]/40 p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Inbox className="w-6 h-6 text-[#D4A359]" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4A359]">
              Daily Concierge Queue
            </p>
            <h1 className="font-luxury text-2xl font-bold">Daily Requests Inbox</h1>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {INBOX_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                filter === f.id
                  ? 'bg-[#D4A359] text-[#191512]'
                  : 'bg-white/10 text-[#F6F1E7] hover:bg-white/15'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-3xl p-8 text-center text-sm text-[#704638]">
          Loading daily requests...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#704638]/15 p-10 text-center space-y-2">
          <p className="font-luxury text-xl font-bold text-[#191512]">No requests found</p>
          <p className="text-xs text-[#704638]">
            Incoming bespoke and bulk retailer requests will appear here newest-first.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((req) => (
            <div
              key={req.request_code}
              className="rounded-3xl bg-white border border-[#704638]/15 p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#191512] text-[#D4A359] text-xs font-bold">
                      {req.request_code}
                    </span>
                    <span className="text-xs font-semibold text-[#704638]">
                      {new Date(req.created_at).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <h3 className="font-luxury text-lg font-bold text-[#191512] mt-1">
                    {req.customer_name} • {req.phone}
                  </h3>
                  <p className="text-xs font-semibold text-[#704638]">{req.request_type}</p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(STATUS_LABELS).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => updateStatus(req.request_code, key)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                        req.status === key
                          ? 'bg-[#191512] text-[#D4A359] border-[#191512]'
                          : 'bg-[#F6F1E7] text-[#191512] border-[#704638]/20'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-2 text-xs bg-[#F6F1E7]/70 rounded-2xl p-3">
                <p>
                  <strong className="text-[#191512]">Quantity:</strong> {req.quantity}
                </p>
                <p>
                  <strong className="text-[#191512]">Budget:</strong> {req.budget_range}
                </p>
                <p>
                  <strong className="text-[#191512]">City / PIN:</strong> {req.city_pincode}
                </p>
              </div>

              {Array.isArray(req.selected_chocolates) && req.selected_chocolates.length > 0 && (
                <p className="text-xs text-[#38221D]">
                  <strong>Chocolates:</strong> {req.selected_chocolates.join(', ')}
                </p>
              )}
              {Array.isArray(req.selected_addons) && req.selected_addons.length > 0 && (
                <p className="text-xs text-[#38221D]">
                  <strong>Add-Ons:</strong> {req.selected_addons.join(', ')}
                </p>
              )}
              {req.custom_notes && (
                <p className="text-xs text-[#704638] italic">“{req.custom_notes}”</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
