import { Check, Pencil, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { HTML_TEMPLATES } from '../data/htmlTemplates';
import TemplateExplorerPage from './TemplateExplorerPage';

export default function GreetingTemplateSelector({
  selectedTemplateId = '',
  compositePreviewUrl = '',
  customFields = {},
  sessionUser = null,
  onChange,
}) {
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [explorerInitialTab, setExplorerInitialTab] = useState('templates');
  const activeTemplate = HTML_TEMPLATES.find((t) => t.id === selectedTemplateId) || null;

  return (
    <div className="space-y-3 rounded-2xl border border-[#C6A16B]/40 bg-[#FFF8EF]/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#24130F] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#C6A16B]" />
            <span>Explore template</span>
          </p>
          <p className="text-[11px] text-[#704638] mt-0.5">
            Open our official HTML Greeting Card Studio to customize &amp; export a high-res card.
          </p>
        </div>

        {activeTemplate && (
          <button
            type="button"
            onClick={() =>
              onChange?.({
                selectedTemplateId: '',
                templateTitle: '',
                compositePreviewUrl: '',
                compositeUrl: '',
                customFields: {},
              })
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#704638]/20 text-[11px] font-semibold text-[#704638] hover:text-[#24130F] cursor-pointer"
          >
            <X className="w-3 h-3" />
            <span>Remove Template</span>
          </button>
        )}
      </div>

      {activeTemplate ? (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-white border border-[#C6A16B]/50 p-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            {compositePreviewUrl && (
              <img
                src={compositePreviewUrl}
                alt={activeTemplate.title}
                className="w-10 h-14 rounded-lg object-cover border border-[#C6A16B]/40 shrink-0"
              />
            )}
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#24130F] truncate">{activeTemplate.title}</p>
              <p className="text-[10px] font-semibold text-emerald-700 flex items-center gap-1">
                <Check className="w-3 h-3" />
                <span>Customized &amp; Ready</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setExplorerInitialTab('templates');
              setExplorerOpen(true);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#24130F] text-[#FFF8EF] text-[11px] font-semibold cursor-pointer shrink-0"
          >
            <Pencil className="w-3 h-3 text-[#C6A16B]" />
            <span>Edit Template</span>
          </button>
        </div>
      ) : (
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => {
              setExplorerInitialTab('templates');
              setExplorerOpen(true);
            }}
            className="w-full py-2.5 px-3.5 rounded-xl bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C6A16B]" />
            <span>Explore template</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setExplorerInitialTab('prompts');
              setExplorerOpen(true);
            }}
            className="w-full py-1.5 px-3 rounded-lg border border-[#C6A16B]/35 bg-white/80 hover:bg-white text-[#24130F] text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3 h-3 text-[#C6A16B]" />
            <span>AI Prompts (658+ for Gemini / ChatGPT)</span>
          </button>
        </div>
      )}

      <TemplateExplorerPage
        open={explorerOpen}
        initialValue={customFields}
        initialTab={explorerInitialTab}
        sessionUser={sessionUser}
        onClose={() => setExplorerOpen(false)}
        onSelectTemplate={(payload) => onChange?.(payload)}
      />
    </div>
  );
}
