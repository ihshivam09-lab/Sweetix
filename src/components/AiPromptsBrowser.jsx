import {
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCopy,
  Info,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AI_PROMPTS, AI_PROMPT_CATEGORIES } from '../data/aiPromptsCollection';
import { supabase } from '../lib/supabase';

const PAGE_SIZE = 24;

function applyPlaceholders(text, replacements) {
  let out = text;
  if (replacements.name.trim()) {
    const val = replacements.name.trim();
    out = out
      .replace(/\[NAMES?\]/gi, val)
      .replace(/\[BABY NAME\]/gi, val)
      .replace(/\[RECIPIENT\]/gi, val)
      .replace(/\[GUEST NAME\]/gi, val)
      .replace(/\[FROM\]/gi, val);
  }
  if (replacements.date.trim()) {
    const val = replacements.date.trim();
    out = out
      .replace(/\[DATE(?:\s*&\s*TIME)?\]/gi, val)
      .replace(/\[YEAR\]/gi, val)
      .replace(/\[MONTH\]/gi, val);
  }
  if (replacements.message.trim()) {
    const val = replacements.message.trim();
    out = out
      .replace(/\[MESSAGE\]/gi, val)
      .replace(/\[QUOTE\]/gi, val)
      .replace(/\[AFFIRMATION\]/gi, val)
      .replace(/\[TAGLINE\]/gi, val);
  }
  if (replacements.brand.trim()) {
    const val = replacements.brand.trim();
    out = out.replace(/\[BRAND\]/gi, val);
  }
  return out;
}

async function copyTextToClipboard(text) {
  if (navigator?.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export default function AiPromptsBrowser() {
  const [livePrompts, setLivePrompts] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [copiedId, setCopiedId] = useState('');
  const [showTips, setShowTips] = useState(false);
  const [replacements, setReplacements] = useState({
    name: '',
    date: '',
    message: '',
    brand: '',
  });

  const loadLivePrompts = useCallback(async () => {
    if (!supabase) return;
    try {
      const { data, error } = await supabase
        .from('ai_prompts')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1000);
      if (!error && Array.isArray(data) && data.length > 0) {
        setLivePrompts(
          data.map((row) => ({
            id: row.prompt_code || String(row.id).slice(0, 6),
            dbId: row.id,
            title: row.title,
            category: row.category || 'Featured Classics',
            aspectRatio: row.aspect_ratio || '9:16 / 4:5 / 16:9',
            prompt: row.prompt_text,
          }))
        );
      } else if (!error && Array.isArray(data) && data.length === 0) {
        setLivePrompts(null);
      }
    } catch {
      // Fallback to static AI_PROMPTS
    }
  }, []);

  useEffect(() => {
    loadLivePrompts();
    if (!supabase) return undefined;
    const channel = supabase
      .channel('sweetix-ai-prompts-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ai_prompts' }, () => {
        loadLivePrompts();
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadLivePrompts]);

  const activePrompts = livePrompts && livePrompts.length > 0 ? livePrompts : AI_PROMPTS;

  const activeCategories = useMemo(() => {
    const set = new Set(AI_PROMPT_CATEGORIES.filter((c) => c !== 'All'));
    activePrompts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['All', ...Array.from(set)];
  }, [activePrompts]);

  const categoryCounts = useMemo(() => {
    const counts = { All: activePrompts.length };
    for (const p of activePrompts) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [activePrompts]);

  const filteredPrompts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase().replace(/^#/, '');
    return activePrompts.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q)
      );
    });
  }, [activePrompts, selectedCategory, searchQuery]);

  const visiblePrompts = useMemo(
    () => filteredPrompts.slice(0, visibleCount),
    [filteredPrompts, visibleCount]
  );

  const hasReplacements =
    replacements.name.trim() ||
    replacements.date.trim() ||
    replacements.message.trim() ||
    replacements.brand.trim();

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setVisibleCount(PAGE_SIZE);
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setVisibleCount(PAGE_SIZE);
  };

  const handleCopy = async (item) => {
    const finalText = applyPlaceholders(item.prompt, replacements);
    const ok = await copyTextToClipboard(finalText);
    if (ok) {
      setCopiedId(item.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? '' : prev));
      }, 2000);
    }
  };

  return (
    <div className="space-y-5">
      {/* Collapsible How to Use Tip Banner */}
      <div className="rounded-2xl border border-[#E5D9C5] bg-[#FFFFFF] shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setShowTips((v) => !v)}
          className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F3ECE1]/60 transition cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-7 h-7 rounded-full bg-[#C8963E]/15 border border-[#C8963E]/40 flex items-center justify-center shrink-0">
              <Info className="w-3.5 h-3.5 text-[#C8963E]" />
            </span>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-[#231914] truncate">
                How to Use (Gemini / ChatGPT / Nano Banana)
              </p>
              <p className="text-[11px] text-[#5C4D44] truncate">
                Copy any prompt, upload a clear reference photo &amp; replace bracketed placeholders.
              </p>
            </div>
          </div>
          {showTips ? (
            <ChevronUp className="w-4 h-4 text-[#C8963E] shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#C8963E] shrink-0" />
          )}
        </button>

        {showTips && (
          <div className="px-4 pb-4 pt-2 border-t border-[#E5D9C5] bg-[#F3ECE1]/45 text-xs text-[#231914] space-y-1.5">
            <p>1. Choose a category and copy the complete prompt in one click.</p>
            <p>
              2. Replace bracketed placeholders like <code className="font-semibold text-[#4A1C28]">[NAME]</code>,{' '}
              <code className="font-semibold text-[#4A1C28]">[DATE]</code>,{' '}
              <code className="font-semibold text-[#4A1C28]">[BRAND]</code> or{' '}
              <code className="font-semibold text-[#4A1C28]">[LOCATION]</code> (or use the quick filler below).
            </p>
            <p>3. Upload a clear reference photo when the design includes a real person or product.</p>
            <p>
              4. Aspect ratios: <strong className="text-[#4A1C28]">9:16</strong> for Stories/Reels,{' '}
              <strong className="text-[#4A1C28]">4:5</strong> for Instagram feed, and{' '}
              <strong className="text-[#4A1C28]">16:9</strong> for YouTube thumbnails or banners.
            </p>
            <p className="text-[11px] text-[#5C4D44] pt-1">
              Tip: Always check generated names, dates, and spelling before uploading your greeting image to SWEETIX.
            </p>
          </div>
        )}
      </div>

      {/* Search + Quick Placeholder Replacer */}
      <div className="rounded-2xl border border-[#E5D9C5] bg-[#FFFFFF] shadow-xs p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#C8963E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search 658+ prompts by title, keyword, or #001..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#D8C9B4] text-xs sm:text-sm text-[#231914] placeholder:text-[#8A796E] focus:outline-none focus:border-[#C8963E]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C4D44] hover:text-[#231914] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="text-xs font-bold text-[#4A1C28] shrink-0 px-1">
            Showing {filteredPrompts.length} of {AI_PROMPTS.length} prompts
          </div>
        </div>

        {/* Optional Quick Placeholder Replacer */}
        <div className="pt-2 border-t border-[#E5D9C5]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#4A1C28] flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-[#C8963E]" />
              <span>Quick Placeholder Replacer (Optional)</span>
            </span>
            {hasReplacements && (
              <button
                type="button"
                onClick={() => setReplacements({ name: '', date: '', message: '', brand: '' })}
                className="text-[11px] font-semibold text-[#5C4D44] hover:text-[#231914] cursor-pointer"
              >
                Reset fields
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <input
              type="text"
              value={replacements.name}
              onChange={(e) => setReplacements((r) => ({ ...r, name: e.target.value }))}
              placeholder="[NAME] e.g. Ananya"
              className="rounded-lg bg-[#FFFFFF] border border-[#D8C9B4] px-3 py-1.5 text-xs text-[#231914] placeholder:text-[#8A796E] focus:outline-none focus:border-[#C8963E]"
            />
            <input
              type="text"
              value={replacements.date}
              onChange={(e) => setReplacements((r) => ({ ...r, date: e.target.value }))}
              placeholder="[DATE] e.g. 24 Dec 2026"
              className="rounded-lg bg-[#FFFFFF] border border-[#D8C9B4] px-3 py-1.5 text-xs text-[#231914] placeholder:text-[#8A796E] focus:outline-none focus:border-[#C8963E]"
            />
            <input
              type="text"
              value={replacements.message}
              onChange={(e) => setReplacements((r) => ({ ...r, message: e.target.value }))}
              placeholder="[MESSAGE] e.g. Best Wishes"
              className="rounded-lg bg-[#FFFFFF] border border-[#D8C9B4] px-3 py-1.5 text-xs text-[#231914] placeholder:text-[#8A796E] focus:outline-none focus:border-[#C8963E]"
            />
            <input
              type="text"
              value={replacements.brand}
              onChange={(e) => setReplacements((r) => ({ ...r, brand: e.target.value }))}
              placeholder="[BRAND] e.g. SWEETIX"
              className="rounded-lg bg-[#FFFFFF] border border-[#D8C9B4] px-3 py-1.5 text-xs text-[#231914] placeholder:text-[#8A796E] focus:outline-none focus:border-[#C8963E]"
            />
          </div>
        </div>
      </div>

      {/* Horizontally Scrollable Category Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {activeCategories.map((cat) => {
          const isSelected = selectedCategory === cat;
          const count = categoryCounts[cat] || 0;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                isSelected
                  ? 'bg-[#C8963E] text-[#1C120D] border-[#C8963E] shadow-xs font-bold'
                  : 'bg-[#FFFFFF] text-[#231914] border-[#E5D9C5] hover:border-[#C8963E] hover:bg-[#F3ECE1]'
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Prompt Cards Grid */}
      {filteredPrompts.length === 0 ? (
        <div className="rounded-2xl border border-[#E5D9C5] bg-[#FFFFFF] p-8 text-center space-y-2">
          <p className="text-sm font-bold text-[#231914]">No matching prompts found</p>
          <p className="text-xs text-[#5C4D44]">
            Try clearing your search or switching to another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="mt-2 px-4 py-1.5 rounded-full bg-[#C8963E] hover:bg-[#B5832E] text-[#1C120D] text-xs font-bold cursor-pointer"
          >
            Show All Prompts
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visiblePrompts.map((item) => {
            const isCopied = copiedId === item.id;
            const displayPrompt = hasReplacements
              ? applyPlaceholders(item.prompt, replacements)
              : item.prompt;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-[#E5D9C5] bg-[#FFFFFF] shadow-xs p-4 flex flex-col justify-between gap-3 hover:border-[#C8963E] transition"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full bg-[#4A1C28] text-[#FFFDF9] text-[10px] font-bold">
                          #{item.id}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#F3ECE1] border border-[#E5D9C5] text-[#231914] text-[10px] font-semibold">
                          {item.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#C8963E]/15 border border-[#C8963E]/45 text-[#231914] text-[10px] font-bold">
                          {item.aspectRatio}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-[#231914] leading-snug">
                        {item.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                        isCopied
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#C8963E] hover:bg-[#B5832E] text-[#1C120D]'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>✓ Copied!</span>
                        </>
                      ) : (
                        <>
                          <ClipboardCopy className="w-3.5 h-3.5" />
                          <span>Copy Prompt</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs leading-relaxed text-[#5C4D44] bg-[#F3ECE1]/65 rounded-xl p-3 border border-[#E5D9C5]">
                    {displayPrompt}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination / Load More */}
      {visibleCount < filteredPrompts.length && (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className="px-5 py-2.5 rounded-full bg-[#C8963E] hover:bg-[#B5832E] text-[#1C120D] text-xs font-bold shadow-md transition cursor-pointer"
          >
            Load More Prompts ({filteredPrompts.length - visibleCount} remaining)
          </button>
          {filteredPrompts.length - visibleCount > PAGE_SIZE && (
            <button
              type="button"
              onClick={() => setVisibleCount(filteredPrompts.length)}
              className="px-4 py-2.5 rounded-full border border-[#E5D9C5] bg-[#FFFFFF] text-[#231914] text-xs font-semibold hover:border-[#C8963E] transition cursor-pointer"
            >
              Show All ({filteredPrompts.length})
            </button>
          )}
        </div>
      )}
    </div>
  );
}
