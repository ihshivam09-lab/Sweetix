import { Award, Crown, Medal, Radio, ShoppingBag, Sparkles, Trophy } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useSweetix } from '../context/SweetixContext';
import { supabase } from '../lib/supabase';

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export default function LeaderboardScreen() {
  const { user, userOrderStats, navigateTo, fetchLeaderboard, orders, sessionUser } =
    useSweetix();
  const [liveRows, setLiveRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadRows = useCallback(async () => {
    const rows = await fetchLeaderboard();
    setLiveRows(Array.isArray(rows) ? rows : []);
    setLoading(false);
  }, [fetchLeaderboard]);

  useEffect(() => {
    loadRows();
  }, [loadRows, orders, sessionUser]);

  // Real-time Supabase Postgres Changes subscription on public.leaderboard
  useEffect(() => {
    if (!supabase) return undefined;
    const channel = supabase
      .channel('realtime-leaderboard')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'leaderboard' },
        () => {
          loadRows();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadRows]);

  const myRow = liveRows.find((r) => r.isYou);
  const currentUserSummary = myRow || {
    rank: null,
    username: user.username || '@sweetix_guest',
    itemsPurchased: userOrderStats.itemsPurchased,
    totalSpend: userOrderStats.totalSpend,
  };
  const topThree = liveRows.slice(0, 3);

  const podiumStyles = {
    1: {
      card: 'bg-gradient-to-br from-[#24130F] via-[#38221D] to-[#24130F] text-[#FFF8EF] border-[#C6A16B] shadow-xl',
      badge: 'bg-[#C6A16B] text-[#24130F]',
      icon: Crown,
      label: 'Rank #1 • Gold Crown',
      orderClass: 'col-span-2 sm:col-span-1 sm:order-2',
    },
    2: {
      card: 'bg-white text-[#24130F] border-slate-300 shadow-sm',
      badge: 'bg-slate-200 text-slate-800',
      icon: Medal,
      label: 'Rank #2 • Silver',
      orderClass: 'col-span-1 sm:order-1',
    },
    3: {
      card: 'bg-white text-[#24130F] border-amber-700/35 shadow-sm',
      badge: 'bg-amber-100 text-amber-900',
      icon: Award,
      label: 'Rank #3 • Bronze',
      orderClass: 'col-span-1 sm:order-3',
    },
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8">
      {/* Header & Live Badge */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#704638]">
            Verified Customer Standings
          </span>
          <h1 className="font-luxury text-2xl sm:text-4xl font-bold text-[#24130F] mt-0.5">
            SWEETIX Top Gifters Leaderboard
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="px-3 py-1 rounded-full bg-white border border-[#C6A16B]/55 text-[#24130F]">
              15 Points per ₹100 Spent
            </span>
            <span className="px-3 py-1 rounded-full bg-white border border-[#C6A16B]/55 text-[#704638]">
              Refer &amp; Earn 100 Points (₹499+ First Order)
            </span>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-emerald-200 text-xs font-bold text-emerald-800 shadow-xs self-start sm:self-auto">
          <Radio className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
          <span>100% Live Real-Time Sync</span>
        </div>
      </div>

      {/* Pinned "Your Current Rank" Card */}
      <section className="rounded-3xl bg-gradient-to-r from-[#24130F] via-[#38221D] to-[#24130F] text-[#FFF8EF] p-5 sm:p-6 border border-[#C6A16B]/50 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 sm:gap-4">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#C6A16B] text-[#24130F] flex flex-col items-center justify-center shrink-0 font-bold shadow-md">
            <span className="text-[10px] uppercase tracking-wider leading-none">Rank</span>
            <span className="text-lg sm:text-xl leading-tight">
              {currentUserSummary.rank ? `#${currentUserSummary.rank}` : '—'}
            </span>
          </div>
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E2C596]">
              <Sparkles className="w-3.5 h-3.5 text-[#C6A16B]" />
              <span>Your Live Standing</span>
            </div>
            <p className="font-luxury text-lg sm:text-xl font-bold text-white truncate mt-0.5">
              {currentUserSummary.username}
            </p>
            <p className="text-xs sm:text-sm text-[#F6EBDC]/85 mt-0.5">
              <strong className="text-[#E2C596]">{currentUserSummary.itemsPurchased}</strong> Items •{' '}
              <strong className="text-[#E2C596]">
                {formatINR(currentUserSummary.totalSpend)}
              </strong>{' '}
              Order Value
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigateTo('shop')}
          className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#C6A16B] hover:bg-[#d4b07b] text-[#24130F] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{currentUserSummary.rank ? 'Gift More & Climb' : 'Place First Order'}</span>
        </button>
      </section>

      {liveRows.length === 0 ? (
        <section className="bg-white rounded-3xl border border-[#C6A16B]/40 p-8 sm:p-12 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-[#FFF8EF] border border-[#C6A16B]/50 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7 text-[#C6A16B]" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="font-luxury text-2xl font-bold text-[#24130F]">
              {loading ? 'Loading Live Standings...' : 'Place the first order to claim Rank #1!'}
            </h2>
            <p className="text-xs sm:text-sm text-[#704638]">
              Every verified chocolate order updates the SWEETIX Top Gifters Leaderboard instantly in
              real time—with zero fake entries.
            </p>
          </div>
          {!loading && (
            <button
              type="button"
              onClick={() => navigateTo('shop')}
              className="px-6 py-3 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-sm font-semibold cursor-pointer"
            >
              Explore Chocolates →
            </button>
          )}
        </section>
      ) : (
        <>
          {/* Top 3 Podium Showcase */}
          <section className="space-y-3">
            <h2 className="font-luxury text-xl sm:text-2xl font-bold text-[#24130F] flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#C6A16B]" />
              <span>Top 3 Podium</span>
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 items-end">
              {topThree.map((member) => {
                const style = podiumStyles[member.rank] || podiumStyles[3];
                const Icon = style.icon;
                return (
                  <div
                    key={member.id}
                    className={`rounded-3xl border-2 p-4 sm:p-5 text-center space-y-2.5 transition-all ${style.card} ${style.orderClass}`}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${style.badge}`}
                      >
                        <Icon className="w-3 h-3" />
                        <span>{style.label}</span>
                      </span>

                      <div
                        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center font-luxury text-lg sm:text-xl font-bold border-2 ${
                          member.rank === 1
                            ? 'bg-[#38221D] border-[#C6A16B] text-[#E2C596]'
                            : 'bg-[#FFF8EF] border-[#C6A16B]/50 text-[#24130F]'
                        }`}
                      >
                        {(member.username || '@S').replace('@', '').charAt(0).toUpperCase()}
                      </div>
                    </div>

                    <div>
                      <p className="font-bold text-sm sm:text-base truncate">
                        {member.username}
                        {member.isYou && ' (You)'}
                      </p>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          member.rank === 1 ? 'text-[#F6EBDC]/75' : 'text-[#704638]'
                        }`}
                      >
                        {member.itemsPurchased} Items
                      </p>
                    </div>

                    <p
                      className={`font-luxury text-lg sm:text-xl font-bold ${
                        member.rank === 1 ? 'text-[#E2C596]' : 'text-[#24130F]'
                      }`}
                    >
                      {formatINR(member.totalSpend)}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Full Rankings Table */}
          <section className="bg-white rounded-3xl border border-[#704638]/15 shadow-xs overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-[#704638]/12 flex items-center justify-between">
              <h2 className="font-luxury text-lg sm:text-xl font-bold text-[#24130F]">
                Live Rankings
              </h2>
              <span className="text-xs text-[#704638] font-medium">
                {liveRows.length} {liveRows.length === 1 ? 'Gifter' : 'Gifters'}
              </span>
            </div>

            <div className="divide-y divide-[#704638]/10">
              <div className="grid grid-cols-12 gap-2 px-4 sm:px-6 py-2.5 bg-[#FFF8EF] text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#704638]">
                <div className="col-span-2">Rank</div>
                <div className="col-span-5">Username</div>
                <div className="col-span-2 text-center">Items</div>
                <div className="col-span-3 text-right">Order Value</div>
              </div>

              {liveRows.map((row) => (
                <div
                  key={row.id}
                  className={`grid grid-cols-12 gap-2 items-center px-4 sm:px-6 py-3.5 text-xs sm:text-sm ${
                    row.isYou
                      ? 'bg-[#C6A16B]/15 font-semibold border-l-4 border-l-[#C6A16B]'
                      : 'hover:bg-[#FFF8EF]/60'
                  }`}
                >
                  <div className="col-span-2 font-bold text-[#24130F]">#{row.rank}</div>
                  <div className="col-span-5 min-w-0 flex items-center gap-1.5">
                    <span className="truncate font-semibold text-[#24130F]">{row.username}</span>
                    {row.isYou && (
                      <span className="shrink-0 px-1.5 py-0.5 rounded-full bg-[#24130F] text-[#C6A16B] text-[9px] font-bold">
                        YOU
                      </span>
                    )}
                  </div>
                  <div className="col-span-2 text-center text-[#38221D] font-medium">
                    {row.itemsPurchased}
                  </div>
                  <div className="col-span-3 text-right font-bold text-[#24130F]">
                    {formatINR(row.totalSpend)}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
