import {
  ArrowLeft,
  Camera,
  Check,
  Loader2,
  Move,
  Palette,
  RotateCw,
  Sparkles,
  Type,
  ZoomIn,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CARD_H,
  CARD_W,
  HTML_TEMPLATES,
  STUDIO_CATEGORIES,
  paintTemplateBackdrop,
  renderStudioTemplatePng,
} from '../data/htmlTemplates';
import { AI_PROMPTS } from '../data/aiPromptsCollection';
import { uploadPrivateFileWithProgress } from '../lib/supabase';
import AiPromptsBrowser from './AiPromptsBrowser';

function StudioCardStage({
  template,
  state,
  interactive = false,
  activeFrameId = 'slot-1',
  onSelectFrame,
  onUploadFrame,
  onFrameDragStart,
  maxWidthClass = 'max-w-[460px]',
}) {
  const wrapperRef = useRef(null);
  const bgCanvasRef = useRef(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return undefined;
    const updateScale = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / CARD_W);
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) paintTemplateBackdrop(ctx, template);
  }, [template]);

  const primaryColor = state.primaryColor || template.palette.accent;
  const textScale = Number(state.textScale || 1);
  const isSplitTop = template.id === 'rose-gold-birthday-studio';

  return (
    <div
      ref={wrapperRef}
      style={{ aspectRatio: '2 / 3' }}
      className={`relative w-full ${maxWidthClass} rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.55)] ring-1 ring-white/15 select-none`}
    >
      <div
        style={{
          width: `${CARD_W}px`,
          height: `${CARD_H}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
        className="relative overflow-hidden"
      >
        {/* Static Print-Ready Backdrop Canvas */}
        <canvas
          ref={bgCanvasRef}
          width={CARD_W}
          height={CARD_H}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Static Corner Botanical / Ribbon SVG Accents */}
        <svg
          className="pointer-events-none absolute top-5 left-5 w-24 h-24 opacity-45"
          viewBox="0 0 96 96"
          fill="none"
        >
          <path
            d="M12 76 C22 48, 44 26, 78 12"
            stroke={template.palette.foil}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <ellipse cx="32" cy="48" rx="10" ry="4.5" transform="rotate(-35 32 48)" fill={template.palette.foil} />
          <ellipse cx="52" cy="30" rx="10" ry="4.5" transform="rotate(-35 52 30)" fill={template.palette.foil} />
          <circle cx="24" cy="24" r="6" fill={primaryColor} opacity="0.65" />
        </svg>

        <svg
          className="pointer-events-none absolute top-5 right-5 w-24 h-24 opacity-45 scale-x-[-1]"
          viewBox="0 0 96 96"
          fill="none"
        >
          <path
            d="M12 76 C22 48, 44 26, 78 12"
            stroke={template.palette.foil}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <ellipse cx="32" cy="48" rx="10" ry="4.5" transform="rotate(-35 32 48)" fill={template.palette.foil} />
          <ellipse cx="52" cy="30" rx="10" ry="4.5" transform="rotate(-35 52 30)" fill={template.palette.foil} />
          <circle cx="24" cy="24" r="6" fill={primaryColor} opacity="0.65" />
        </svg>

        {/* Top Tag, Recipient Line, Main Headline & Highlighted Quote */}
        <div
          style={{
            left: isSplitTop ? '38px' : '50%',
            top: '56px',
            width: isSplitTop ? '310px' : '610px',
            transform: `${isSplitTop ? '' : 'translateX(-50%) '}scale(${textScale})`,
            transformOrigin: 'top center',
          }}
          className="absolute z-20 flex flex-col items-center text-center pointer-events-none space-y-1.5"
        >
          <span
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              color: primaryColor,
              borderColor: `${template.palette.foil}88`,
            }}
            className="inline-block rounded-full border px-3.5 py-0.5 uppercase tracking-[0.2em] text-[12px] font-bold"
          >
            {state.topTag}
          </span>

          <p
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              color: template.palette.textInk,
            }}
            className="italic text-[24px] font-semibold leading-tight pt-1"
          >
            {state.recipientLine}
          </p>

          <h3
            style={{
              fontFamily: "'Great Vibes', cursive",
              color: primaryColor,
            }}
            className={`${isSplitTop ? 'text-[64px]' : 'text-[78px]'} leading-[0.95] px-2`}
          >
            {state.headline}
          </h3>

          <p
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              color: template.palette.textInk,
            }}
            className="italic text-[19px] leading-[1.3] font-medium opacity-90 max-w-[540px]"
          >
            {state.quoteBanner}
          </p>
        </div>

        {/* Interactive Tilted / Framed Photo Slots */}
        {template.frames.map((frame, idx) => {
          const fState = state.frames?.[frame.id] || {};
          const isSelected = interactive && activeFrameId === frame.id;
          const isPolaroid = frame.style.includes('polaroid') || frame.style === 'washi';
          return (
            <div
              key={frame.id}
              onPointerDown={(e) => {
                if (!interactive) return;
                onSelectFrame?.(frame.id);
                if (fState.photoPreviewUrl) {
                  onFrameDragStart?.(frame.id, e, scale);
                } else {
                  onUploadFrame?.(frame.id);
                }
              }}
              style={{
                left: `${frame.left}px`,
                top: `${frame.top}px`,
                width: `${frame.width}px`,
                height: `${frame.height}px`,
                transform: `rotate(${frame.tilt}deg)`,
                background: frame.style.includes('gold')
                  ? template.palette.frameBg
                  : '#FFFDF9',
                padding: isPolaroid ? '13px 13px 32px 13px' : '13px',
              }}
              className={`absolute z-20 rounded-sm shadow-[0_16px_32px_rgba(0,0,0,0.3)] ${
                interactive ? 'cursor-grab active:cursor-grabbing' : ''
              } ${isSelected ? 'ring-4 ring-[#EAC58D]' : ''}`}
            >
              {frame.style === 'washi' && (
                <span className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 w-24 h-5 bg-[#e5989b]/85 rotate-2 rounded-xs shadow-xs" />
              )}

              <div className="relative w-full h-full overflow-hidden bg-[#24130F] flex items-center justify-center">
                {fState.photoPreviewUrl ? (
                  <img
                    src={fState.photoPreviewUrl}
                    alt={`Frame ${idx + 1}`}
                    draggable={false}
                    style={{
                      transform: `translate(${fState.panX || 0}px, ${fState.panY || 0}px) rotate(${fState.rotate || 0}deg) scale(${fState.zoom || 1})`,
                    }}
                    className="w-full h-full object-cover pointer-events-none"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-center p-4 text-[#FFF8EF]">
                    <Camera className="w-9 h-9 text-[#EAC58D] mb-2" />
                    <span className="text-[17px] font-bold leading-snug">
                      Upload your image here
                    </span>
                    {interactive && (
                      <span className="text-[12px] opacity-70 mt-1">
                        Frame {idx + 1} • Click to pick photo
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Bottom Detailed Letter Body, Wax-Seal Divider & Sign-Off */}
        <div
          style={{
            top: '725px',
            transform: `scale(${textScale})`,
            transformOrigin: 'top center',
          }}
          className="absolute inset-x-14 z-20 text-center pointer-events-none space-y-4"
        >
          <p
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              color: template.palette.textInk,
            }}
            className="text-[21px] leading-[1.42] font-medium line-clamp-5"
          >
            {state.message}
          </p>

          {/* Static Wax-Seal Stationery Divider */}
          <div className="flex items-center justify-center gap-4 pt-1">
            <span
              className="h-[1.5px] flex-1 max-w-[170px]"
              style={{ backgroundColor: template.palette.foil }}
            />
            <span
              style={{ backgroundColor: primaryColor }}
              className="w-9 h-9 rounded-full text-[#FFF8EF] font-serif text-sm font-bold flex items-center justify-center shadow-md border border-white/40"
            >
              S
            </span>
            <span
              className="h-[1.5px] flex-1 max-w-[170px]"
              style={{ backgroundColor: template.palette.foil }}
            />
          </div>

          <p
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              color: primaryColor,
            }}
            className="italic text-[22px] font-semibold"
          >
            {state.senderSignOff}
          </p>

          <p
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              color: template.palette.textInk,
            }}
            className="text-[11px] font-semibold uppercase tracking-[0.22em] opacity-60 pt-1"
          >
            SWEETIX CHOCOLATIER • KEEPSAKE STATIONERY
          </p>
        </div>
      </div>
    </div>
  );
}

function createInitialForm(template, savedCustomFields = {}) {
  const frames = {};
  template.frames.forEach((f) => {
    frames[f.id] = {
      photoPreviewUrl: '',
      zoom: 1,
      panX: 0,
      panY: 0,
      rotate: 0,
      ...(savedCustomFields.frames?.[f.id] || {}),
    };
  });
  return {
    ...template.defaults,
    ...(savedCustomFields.templateId === template.id ? savedCustomFields : {}),
    templateId: template.id,
    frames,
  };
}

export default function TemplateExplorerPage({
  open,
  initialValue = {},
  initialTab = 'templates',
  sessionUser = null,
  onClose,
  onSelectTemplate,
}) {
  const [studioTab, setStudioTab] = useState(initialTab);
  const [filterCat, setFilterCat] = useState('All');
  const [activeTemplate, setActiveTemplate] = useState(() => {
    if (initialValue?.templateId) {
      return HTML_TEMPLATES.find((t) => t.id === initialValue.templateId) || null;
    }
    return null;
  });
  const [form, setForm] = useState(() =>
    createInitialForm(
      HTML_TEMPLATES.find((t) => t.id === initialValue?.templateId) || HTML_TEMPLATES[0],
      initialValue
    )
  );
  const [activeFrameId, setActiveFrameId] = useState('slot-1');
  const [exporting, setExporting] = useState(false);
  const fileInputRef = useRef(null);
  const uploadTargetFrameRef = useRef('slot-1');
  const dragRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    setStudioTab(initialTab || 'templates');
    if (initialTab === 'prompts') {
      setActiveTemplate(null);
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onEsc = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onEsc);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onEsc);
    };
  }, [open, onClose]);

  const visibleTemplates = useMemo(() => {
    if (filterCat === 'All') return HTML_TEMPLATES;
    return HTML_TEMPLATES.filter((t) => t.category === filterCat);
  }, [filterCat]);

  if (!open) return null;

  const openEditorForTemplate = (tpl) => {
    setActiveTemplate(tpl);
    setActiveFrameId(tpl.frames[0]?.id || 'slot-1');
    setForm(createInitialForm(tpl, initialValue));
  };

  const triggerUploadForFrame = (frameId) => {
    uploadTargetFrameRef.current = frameId;
    setActiveFrameId(frameId);
    fileInputRef.current?.click();
  };

  const handlePhotoPicked = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const targetId = uploadTargetFrameRef.current;
    if (!file || !targetId) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      setForm((prev) => ({
        ...prev,
        frames: {
          ...prev.frames,
          [targetId]: {
            photoPreviewUrl: dataUrl,
            zoom: 1,
            panX: 0,
            panY: 0,
            rotate: 0,
          },
        },
      }));
    };
    reader.readAsDataURL(file);
  };

  const updateActiveFrame = (patch) => {
    setForm((prev) => ({
      ...prev,
      frames: {
        ...prev.frames,
        [activeFrameId]: {
          ...(prev.frames?.[activeFrameId] || {}),
          ...patch,
        },
      },
    }));
  };

  const handleFrameDragStart = (frameId, e, stageScale) => {
    const f = form.frames?.[frameId] || {};
    dragRef.current = {
      frameId,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: Number(f.panX || 0),
      origPanY: Number(f.panY || 0),
      stageScale: stageScale || 0.5,
    };
  };

  const handlePointerMove = (e) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = (e.clientX - d.startX) / d.stageScale;
    const dy = (e.clientY - d.startY) / d.stageScale;
    setForm((prev) => ({
      ...prev,
      frames: {
        ...prev.frames,
        [d.frameId]: {
          ...(prev.frames?.[d.frameId] || {}),
          panX: Math.max(-180, Math.min(180, Math.round(d.origPanX + dx))),
          panY: Math.max(-180, Math.min(180, Math.round(d.origPanY + dy))),
        },
      },
    }));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleUseCard = async () => {
    if (!activeTemplate) return;
    setExporting(true);
    try {
      const compositeDataUrl = await renderStudioTemplatePng(activeTemplate, form);
      let persistentUrl = compositeDataUrl;

      if (sessionUser?.id && compositeDataUrl) {
        try {
          const res = await fetch(compositeDataUrl);
          const blob = await res.blob();
          const uploaded = await uploadPrivateFileWithProgress({
            bucket: 'greeting-letters',
            fileOrBlob: blob,
            fileName: `${activeTemplate.id}-${Date.now()}.png`,
            userId: sessionUser.id,
          });
          if (uploaded?.signedUrl) {
            persistentUrl = uploaded.signedUrl;
          }
        } catch {
          // Keep compositeDataUrl fallback
        }
      }

      onSelectTemplate?.({
        selectedTemplateId: activeTemplate.id,
        templateTitle: activeTemplate.title,
        compositePreviewUrl: compositeDataUrl,
        compositeUrl: persistentUrl,
        customFields: { ...form },
      });
      onClose?.();
    } finally {
      setExporting(false);
    }
  };

  const currentFrameState = form.frames?.[activeFrameId] || {
    photoPreviewUrl: '',
    zoom: 1,
    panX: 0,
    panY: 0,
    rotate: 0,
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Explore Template — Studio Collection"
      className="fixed inset-0 z-[95] overflow-y-auto bg-[#FBF8F3] text-[#231914]"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Top Bar */}
      <div className="sticky top-0 z-30 border-b border-[#E5D9C5] bg-[#FFFFFF]/95 backdrop-blur-md shadow-xs">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              if (activeTemplate) {
                setActiveTemplate(null);
              } else {
                onClose?.();
              }
            }}
            className="inline-flex items-center gap-2 rounded-full border border-[#E5D9C5] bg-[#F3ECE1] px-3.5 py-1.5 text-xs font-semibold text-[#231914] hover:border-[#C8963E] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#231914]" />
            <span>{activeTemplate ? 'All Templates' : 'Back'}</span>
          </button>

          <div className="text-center min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#4A1C28] truncate">
              SWEETIX Stationery Studio
            </p>
            <h2 className="font-luxury text-sm sm:text-lg font-bold text-[#231914] truncate">
              {activeTemplate
                ? activeTemplate.title
                : studioTab === 'prompts'
                  ? `AI Prompt Master Library (${AI_PROMPTS.length}+)`
                  : 'Choose from 12 Print-Grade Cards'}
            </h2>
          </div>

          {activeTemplate ? (
            <button
              type="button"
              disabled={exporting}
              onClick={handleUseCard}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C8963E] hover:bg-[#B5832E] text-[#1C120D] px-4 py-2 text-xs font-bold shadow-md transition disabled:opacity-60 cursor-pointer"
            >
              {exporting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              <span>{exporting ? 'Exporting 2x PNG…' : 'Use This Card'}</span>
            </button>
          ) : studioTab === 'prompts' ? (
            <button
              type="button"
              onClick={() => setStudioTab('templates')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C8963E] bg-[#C8963E] hover:bg-[#B5832E] text-[#1C120D] px-3.5 py-1.5 text-xs font-bold shadow-xs transition cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Back to Card Templates</span>
              <span className="sm:hidden">Card Templates</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStudioTab('prompts')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C8963E] bg-[#F3ECE1] hover:bg-[#C8963E] text-[#231914] hover:text-[#1C120D] px-3.5 py-1.5 text-xs font-bold shadow-xs transition cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#4A1C28]" />
              <span>AI Prompts</span>
            </button>
          )}
        </div>
      </div>

      {/* GALLERY / AI PROMPTS VIEW */}
      {!activeTemplate && (
        <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
          {/* Mode Toggle: Editable Card Templates vs AI Prompts */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5D9C5] bg-[#FFFFFF] shadow-xs p-2">
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setStudioTab('templates')}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                  studioTab === 'templates'
                    ? 'bg-[#C8963E] text-[#1C120D] shadow-xs'
                    : 'text-[#5C4D44] hover:text-[#231914] hover:bg-[#F3ECE1]'
                }`}
              >
                <Type className="w-4 h-4" />
                <span>Editable Card Templates ({HTML_TEMPLATES.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setStudioTab('prompts')}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                  studioTab === 'prompts'
                    ? 'bg-[#C8963E] text-[#1C120D] shadow-xs'
                    : 'text-[#5C4D44] hover:text-[#231914] hover:bg-[#F3ECE1]'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>AI Prompts ({AI_PROMPTS.length}+)</span>
              </button>
            </div>
            <p className="text-[11px] text-[#5C4D44] px-2 hidden md:block">
              {studioTab === 'prompts'
                ? 'Copy any prompt for Gemini, ChatGPT, or Nano Banana, then upload your generated greeting.'
                : 'Customize typography & photo frames directly and export print-ready 2x PNG.'}
            </p>
          </div>

          {studioTab === 'prompts' ? (
            <AiPromptsBrowser />
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
            {STUDIO_CATEGORIES.map((cat) => {
              const count =
                cat === 'All'
                  ? HTML_TEMPLATES.length
                  : HTML_TEMPLATES.filter((t) => t.category === cat).length;
              const isSelected = filterCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#C8963E] text-[#1C120D] border-[#C8963E] font-bold'
                      : 'bg-[#FFFFFF] text-[#231914] border-[#E5D9C5] hover:border-[#C8963E] hover:bg-[#F3ECE1]'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {visibleTemplates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => openEditorForTemplate(tpl)}
                className="group rounded-2xl border border-[#E5D9C5] bg-[#FFFFFF] shadow-xs hover:border-[#C8963E] p-2.5 text-left transition-all cursor-pointer flex flex-col gap-2.5"
              >
                <div className="relative w-full">
                  <StudioCardStage
                    template={tpl}
                    state={createInitialForm(tpl)}
                    interactive={false}
                    maxWidthClass="max-w-full"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#4A1C28] text-[#FFFDF9] text-[10px] font-bold shadow-xs">
                    {tpl.badge}
                  </span>
                </div>
                <div className="px-1">
                  <p className="text-xs sm:text-sm font-bold text-[#231914] truncate group-hover:text-[#4A1C28]">
                    {tpl.title}
                  </p>
                  <p className="text-[11px] text-[#5C4D44]">{tpl.category}</p>
                </div>
              </button>
            ))}
          </div>
            </>
          )}
        </div>
      )}

      {/* INTERACTIVE CARD STUDIO VIEW */}
      {activeTemplate && (
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Static Print-Grade Live Card Stage */}
          <div className="lg:col-span-6 flex flex-col items-center gap-2">
            <StudioCardStage
              template={activeTemplate}
              state={form}
              interactive
              activeFrameId={activeFrameId}
              onSelectFrame={(id) => setActiveFrameId(id)}
              onUploadFrame={triggerUploadForFrame}
              onFrameDragStart={handleFrameDragStart}
            />
            <p className="text-[11px] text-[#5C4D44]">
              Click any frame to upload • Drag inside frame to pan
            </p>
          </div>

          {/* Right: 6 Text Layers + Photo & Accent Controls */}
          <div className="lg:col-span-6 space-y-4">
            {/* Photo Frame Controls */}
            <div className="rounded-2xl border border-[#E5D9C5] bg-[#FFFFFF] shadow-xs p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#4A1C28] flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-[#C8963E]" />
                  <span>Photo Frame Controls</span>
                </p>

                <div className="flex items-center gap-2">
                  {activeTemplate.frames.length > 1 && (
                    <div className="flex rounded-full bg-[#F3ECE1] p-0.5 border border-[#E5D9C5]">
                      {activeTemplate.frames.map((f, idx) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setActiveFrameId(f.id)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                            activeFrameId === f.id
                              ? 'bg-[#C8963E] text-[#1C120D]'
                              : 'text-[#5C4D44]'
                          }`}
                        >
                          Frame {idx + 1}
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => triggerUploadForFrame(activeFrameId)}
                    className="px-3 py-1.5 rounded-full bg-[#C8963E] hover:bg-[#B5832E] text-[#1C120D] text-xs font-bold cursor-pointer"
                  >
                    {currentFrameState.photoPreviewUrl ? 'Change Photo' : 'Upload Photo'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="flex items-center gap-1 text-[#231914] font-medium">
                    <ZoomIn className="w-3.5 h-3.5 text-[#C8963E]" />
                    Zoom ({Math.round(Number(currentFrameState.zoom || 1) * 100)}%)
                  </span>
                  <input
                    type="range"
                    min="0.5"
                    max="2.5"
                    step="0.05"
                    value={currentFrameState.zoom || 1}
                    onChange={(e) => updateActiveFrame({ zoom: Number(e.target.value) })}
                    className="w-full accent-[#C8963E]"
                  />
                </label>

                <label className="space-y-1">
                  <span className="flex items-center gap-1 text-[#231914] font-medium">
                    <RotateCw className="w-3.5 h-3.5 text-[#C8963E]" />
                    Rotate ({currentFrameState.rotate || 0}°)
                  </span>
                  <input
                    type="range"
                    min="-45"
                    max="45"
                    step="1"
                    value={currentFrameState.rotate || 0}
                    onChange={(e) => updateActiveFrame({ rotate: Number(e.target.value) })}
                    className="w-full accent-[#C8963E]"
                  />
                </label>

                <label className="space-y-1">
                  <span className="flex items-center gap-1 text-[#231914] font-medium">
                    <Move className="w-3.5 h-3.5 text-[#C8963E]" />
                    Pan X ({currentFrameState.panX || 0}px)
                  </span>
                  <input
                    type="range"
                    min="-160"
                    max="160"
                    step="1"
                    value={currentFrameState.panX || 0}
                    onChange={(e) => updateActiveFrame({ panX: Number(e.target.value) })}
                    className="w-full accent-[#C8963E]"
                  />
                </label>

                <label className="space-y-1">
                  <span className="flex items-center gap-1 text-[#231914] font-medium">
                    <Move className="w-3.5 h-3.5 text-[#C8963E]" />
                    Pan Y ({currentFrameState.panY || 0}px)
                  </span>
                  <input
                    type="range"
                    min="-160"
                    max="160"
                    step="1"
                    value={currentFrameState.panY || 0}
                    onChange={(e) => updateActiveFrame({ panY: Number(e.target.value) })}
                    className="w-full accent-[#C8963E]"
                  />
                </label>
              </div>
            </div>

            {/* 6 Rich Editable Text Layers */}
            <div className="rounded-2xl border border-[#E5D9C5] bg-[#FFFFFF] shadow-xs p-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#4A1C28] flex items-center gap-1.5">
                <Type className="w-4 h-4 text-[#C8963E]" />
                <span>Edit Card Text Layers (6 Fields)</span>
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <input
                  type="text"
                  maxLength={42}
                  value={form.topTag}
                  onChange={(e) => setForm((p) => ({ ...p, topTag: e.target.value }))}
                  placeholder="1. Top Tag / Occasion Label"
                  className="px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#D8C9B4] text-[#231914] placeholder:text-[#8A796E] outline-none focus:border-[#C8963E]"
                />
                <input
                  type="text"
                  maxLength={40}
                  value={form.recipientLine}
                  onChange={(e) => setForm((p) => ({ ...p, recipientLine: e.target.value }))}
                  placeholder="2. Recipient Line (To)"
                  className="px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#D8C9B4] text-[#231914] placeholder:text-[#8A796E] outline-none focus:border-[#C8963E]"
                />
                <input
                  type="text"
                  maxLength={32}
                  value={form.headline}
                  onChange={(e) => setForm((p) => ({ ...p, headline: e.target.value }))}
                  placeholder="3. Main Script / Serif Headline"
                  className="px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#D8C9B4] text-[#231914] placeholder:text-[#8A796E] outline-none focus:border-[#C8963E]"
                />
                <input
                  type="text"
                  maxLength={48}
                  value={form.senderSignOff}
                  onChange={(e) => setForm((p) => ({ ...p, senderSignOff: e.target.value }))}
                  placeholder="6. Sender Sign-Off & Date (From)"
                  className="px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#D8C9B4] text-[#231914] placeholder:text-[#8A796E] outline-none focus:border-[#C8963E]"
                />
              </div>

              <input
                type="text"
                maxLength={85}
                value={form.quoteBanner}
                onChange={(e) => setForm((p) => ({ ...p, quoteBanner: e.target.value }))}
                placeholder="4. Highlighted Quote / Sub-Banner"
                className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#D8C9B4] text-xs text-[#231914] placeholder:text-[#8A796E] outline-none focus:border-[#C8963E]"
              />

              <textarea
                rows={3}
                maxLength={240}
                value={form.message}
                onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                placeholder="5. Detailed Main Message / Letter Body..."
                className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#D8C9B4] text-xs text-[#231914] placeholder:text-[#8A796E] outline-none focus:border-[#C8963E] resize-none"
              />
            </div>

            {/* Accent Color & Text Scale */}
            <div className="rounded-2xl border border-[#E5D9C5] bg-[#FFFFFF] shadow-xs p-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#4A1C28] flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-[#C8963E]" />
                <span>Accent Color &amp; Text Scale</span>
              </p>

              <div className="grid grid-cols-2 gap-3 items-center text-xs">
                <label className="flex items-center gap-2 rounded-xl bg-[#F3ECE1] border border-[#D8C9B4] px-3 py-2 cursor-pointer text-[#231914]">
                  <input
                    type="color"
                    value={form.primaryColor}
                    onChange={(e) => setForm((p) => ({ ...p, primaryColor: e.target.value }))}
                    className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
                  />
                  <span className="font-mono uppercase font-semibold">{form.primaryColor}</span>
                </label>

                <label className="space-y-1">
                  <span className="text-[#231914] font-medium">
                    Text Scale ({Math.round(Number(form.textScale || 1) * 100)}%)
                  </span>
                  <input
                    type="range"
                    min="0.8"
                    max="1.2"
                    step="0.02"
                    value={form.textScale}
                    onChange={(e) => setForm((p) => ({ ...p, textScale: Number(e.target.value) }))}
                    className="w-full accent-[#C8963E]"
                  />
                </label>
              </div>
            </div>

            <button
              type="button"
              disabled={exporting}
              onClick={handleUseCard}
              className="w-full py-3.5 rounded-2xl bg-[#C8963E] hover:bg-[#B5832E] text-[#1C120D] text-sm font-bold shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{exporting ? 'Exporting 2x High-Res PNG…' : 'Use This Card'}</span>
            </button>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handlePhotoPicked}
      />
    </div>
  );
}
