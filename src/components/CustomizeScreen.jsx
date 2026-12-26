import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  FileText,
  Heart,
  Image as ImageIcon,
  Layers,
  Loader2,
  Lock,
  ShoppingCart,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { ENGRAVING_STYLES } from '../data/sweetixData';
import { useSweetix } from '../context/SweetixContext';
import TemplateExplorerPage from './TemplateExplorerPage';

const QUICK_MESSAGES = [
  'Happy Birthday',
  'Happy Anniversary',
  'Forever Yours',
  'Thank You',
  'Happy Diwali',
];

function ChocolateMockup({
  product,
  message,
  styleId,
  includeHearts,
  finish,
  uploadedFile,
  boxCoverEnabled,
  boxCoverFile,
  boxCoverAddonPrice = 100,
}) {
  const styleObj = ENGRAVING_STYLES.find((s) => s.id === styleId) || ENGRAVING_STYLES[0];
  const displayMsg = (message || '').trim() || 'Your Message';
  const formattedText = includeHearts ? `♡ ${displayMsg} ♡` : displayMsg;

  const finishClasses =
    finish === 'Milk'
      ? 'from-[#6B3F2E] via-[#563022] to-[#3B1E14]'
      : finish === 'Gold'
        ? 'from-[#5B3B28] via-[#462A1B] to-[#2C180F]'
        : 'from-[#42231A] via-[#2F1711] to-[#1D0D09]';

  return (
    <div className="space-y-4">
      {/* Studio backdrop */}
      <div className="relative w-full rounded-3xl overflow-hidden bg-gradient-to-br from-[#38221D] via-[#24130F] to-[#1A0D0A] p-4 sm:p-7 shadow-xl border border-[#C6A16B]/30 space-y-5">
        <div className="flex justify-between items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#E2C596]/85">
          <span>
            {product.canEngraveChocolate ? 'Live Engraving Preview' : 'Gift Box Preview'}
          </span>
          <span className="truncate">#{product.productNumber} • {product.series}</span>
        </div>

        {/* Chocolate Engraving Mockup (ONLY for Products #1, #3, #4) */}
        {product.canEngraveChocolate ? (
          <div className="relative mx-auto w-full max-w-md">
            <div
              className={`relative rounded-2xl bg-gradient-to-br ${finishClasses} p-3 sm:p-4 shadow-[0_20px_40px_rgba(0,0,0,0.6),inset_0_2px_4px_rgba(255,220,185,0.22),inset_0_-4px_10px_rgba(0,0,0,0.65)] border border-[#704638]/50`}
            >
              <div className="grid grid-cols-4 gap-1.5 mb-2.5 opacity-80">
                {[0, 1, 2, 3].map((sq) => (
                  <div
                    key={sq}
                    className="h-5 sm:h-6 rounded-md bg-black/15 border border-white/10 shadow-[inset_0_1px_2px_rgba(255,215,175,0.2),inset_0_-2px_3px_rgba(0,0,0,0.5)]"
                  />
                ))}
              </div>

              <div className="relative rounded-xl bg-black/15 border border-[#C6A16B]/25 px-4 py-6 sm:py-8 flex items-center justify-center text-center shadow-[inset_0_3px_10px_rgba(0,0,0,0.55),0_1px_1px_rgba(255,224,185,0.18)]">
                <div className="absolute inset-1.5 rounded-lg border border-white/8 pointer-events-none" />
                <p
                  className={`text-xl sm:text-2xl leading-snug break-words max-w-full chocolate-gold-emboss ${styleObj.fontClass}`}
                >
                  {formattedText}
                </p>
              </div>

              <div className="grid grid-cols-4 gap-1.5 mt-2.5 opacity-80">
                {[0, 1, 2, 3].map((sq) => (
                  <div
                    key={sq}
                    className="h-5 sm:h-6 rounded-md bg-black/15 border border-white/10 shadow-[inset_0_1px_2px_rgba(255,215,175,0.2),inset_0_-2px_3px_rgba(0,0,0,0.5)]"
                  />
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Signature Contained Product Showcase for Products #2, #5, #6, #7 */
          <div className="aspect-[5/4] w-full max-w-sm mx-auto rounded-2xl overflow-hidden border border-[#C6A16B]/40 bg-[#FAF0DC]">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover object-center"
            />
          </div>
        )}

        {/* Custom Box Cover Lid Preview (+₹100 if selected) */}
        {boxCoverEnabled && (
          <div className="rounded-2xl bg-[#FFF8EF] text-[#24130F] p-3.5 border-2 border-[#C6A16B] flex items-center gap-3 shadow-md">
            <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#24130F] border border-[#C6A16B] shrink-0 flex items-center justify-center">
              {boxCoverFile?.previewUrl ? (
                <img
                  src={boxCoverFile.previewUrl}
                  alt="Box cover preview"
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <Layers className="w-6 h-6 text-[#C6A16B]" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#24130F] truncate">
                Custom Box Cover (+₹{boxCoverAddonPrice})
              </p>
              <p className="text-[11px] text-[#704638] truncate">
                {boxCoverFile
                  ? `Artwork: ${boxCoverFile.name}`
                  : 'Upload your custom box lid photo in Step 1'}
              </p>
            </div>
          </div>
        )}

        {/* Uploaded Greeting Card / Photo Preview */}
        {uploadedFile && (
          <div className="rounded-2xl bg-[#FFF8EF] text-[#24130F] p-3.5 border border-[#C6A16B]/60 flex items-center gap-3 shadow-md">
            {uploadedFile.previewUrl && uploadedFile.type?.startsWith('image/') ? (
              <img
                src={uploadedFile.previewUrl}
                alt="Uploaded greeting preview"
                className="w-12 h-12 rounded-xl object-cover border border-[#704638]/20 shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-[#24130F] text-[#C6A16B] flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#24130F] truncate">
                Greeting / Photo Attached: {uploadedFile.name}
              </p>
              <p className="text-[11px] text-[#704638]">
                Printed separately on ivory paper &amp; packed inside your gift box.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CustomizeScreen() {
  const {
    catalogProducts,
    customDraft,
    setCustomDraft,
    addToCart,
    saveCustomDesign,
    setCartOpen,
    showToast,
    requestConfirm,
    uploadCustomizationFile,
    sessionUser,
    boxCoverAddonPrice,
    shopCategory,
  } = useSweetix();

  const [uploadError, setUploadError] = useState('');
  const [boxCoverError, setBoxCoverError] = useState('');
  const [greetingUploadProgress, setGreetingUploadProgress] = useState(null);
  const [coverUploadProgress, setCoverUploadProgress] = useState(null);
  const [includeHearts, setIncludeHearts] = useState(true);
  const [finish, setFinish] = useState('Dark');
  const [isDragging, setIsDragging] = useState(false);
  const [exploreTemplatesOpen, setExploreTemplatesOpen] = useState(false);
  const [exploreInitialTab, setExploreInitialTab] = useState('templates');
  const [templateConfig, setTemplateConfig] = useState({
    selectedTemplateId: '',
    templateTitle: '',
    compositePreviewUrl: '',
    compositeUrl: '',
    customFields: {},
  });

  const fileInputRef = useRef(null);
  const boxCoverInputRef = useRef(null);

  const selectedProduct =
    catalogProducts.find((p) => p.id === customDraft.productId) || catalogProducts[0];

  const finalPrice =
    selectedProduct.price + (customDraft.boxCoverEnabled ? boxCoverAddonPrice : 0);

  const handleFile = async (file) => {
    setUploadError('');
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    const allowedExt = /\.(jpe?g|png|pdf)$/i.test(file.name);
    if (!allowedTypes.includes(file.type) && !allowedExt) {
      const msg = 'Please upload a JPG, PNG, or PDF file.';
      setUploadError(msg);
      showToast(msg, 'info');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      const msg = 'File exceeds 5MB limit. Please choose a smaller file.';
      setUploadError(msg);
      showToast(msg, 'info');
      return;
    }

    try {
      setGreetingUploadProgress(5);
      const uploaded = await uploadCustomizationFile({
        bucket: 'greeting-letters',
        file,
        onProgress: (pct) => setGreetingUploadProgress(pct),
      });
      setGreetingUploadProgress(null);
      setCustomDraft((prev) => ({
        ...prev,
        uploadedFile: {
          name: file.name,
          size: `${(file.size / 1024).toFixed(0)} KB`,
          type: file.type || (file.name.endsWith('.pdf') ? 'application/pdf' : 'image/png'),
          previewUrl: uploaded.dataUrl,
          storagePath: uploaded.path,
          signedUrl: uploaded.signedUrl,
          cloudUploaded: uploaded.cloudUploaded,
        },
      }));
      showToast(
        uploaded.cloudUploaded
          ? 'Greeting letter uploaded & verified in cloud!'
          : 'Greeting card attached (uploads securely at checkout).'
      );
    } catch (err) {
      setGreetingUploadProgress(null);
      const msg = err?.message || 'Cloud upload failed. Please try again.';
      setUploadError(msg);
      showToast(msg, 'info');
    }
  };

  const handleBoxCoverFile = async (file) => {
    setBoxCoverError('');
    if (!file) return;

    const isImg =
      file.type?.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(file.name);
    if (!isImg) {
      const msg = 'Please upload a JPG or PNG image for the box cover.';
      setBoxCoverError(msg);
      showToast(msg, 'info');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      const msg = 'Box cover image exceeds 5MB limit.';
      setBoxCoverError(msg);
      showToast(msg, 'info');
      return;
    }

    try {
      setCoverUploadProgress(5);
      const uploaded = await uploadCustomizationFile({
        bucket: 'box-covers',
        file,
        onProgress: (pct) => setCoverUploadProgress(pct),
      });
      setCoverUploadProgress(null);
      setCustomDraft((prev) => ({
        ...prev,
        boxCoverEnabled: true,
        boxCoverFile: {
          name: file.name,
          size: `${(file.size / 1024).toFixed(0)} KB`,
          type: file.type || 'image/png',
          previewUrl: uploaded.dataUrl,
          storagePath: uploaded.path,
          signedUrl: uploaded.signedUrl,
          cloudUploaded: uploaded.cloudUploaded,
        },
      }));
      showToast(
        uploaded.cloudUploaded
          ? 'Box cover uploaded & verified in cloud (+₹100)!'
          : 'Box cover attached (+₹100, uploads at checkout).'
      );
    } catch (err) {
      setCoverUploadProgress(null);
      const msg = err?.message || 'Box cover upload failed. Please try again.';
      setBoxCoverError(msg);
      showToast(msg, 'info');
    }
  };

  const handleSaveDesign = () => {
    saveCustomDesign({
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      price: finalPrice,
      message: selectedProduct.canEngraveChocolate
        ? customDraft.message.trim() || 'Happy Birthday'
        : 'Greeting & Box Cover Pack',
      style: customDraft.style,
      includeHearts,
      finish,
      uploadedFileName: customDraft.uploadedFile?.name || null,
      boxCoverEnabled: Boolean(customDraft.boxCoverEnabled),
    });
  };

  const handleAddCustomizedToCart = () => {
    const cleanMsg = selectedProduct.canEngraveChocolate
      ? customDraft.message.trim()
      : '';

    addToCart({
      productId: selectedProduct.id,
      name: selectedProduct.name,
      packLabel: selectedProduct.packLabel,
      minOrder: selectedProduct.minOrder,
      basePrice: selectedProduct.price,
      price: finalPrice,
      image: selectedProduct.image,
      customMessage: cleanMsg,
      style: customDraft.style,
      printedLetterName: customDraft.uploadedFile?.name || null,
      printedLetterDataUrl: customDraft.uploadedFile?.previewUrl || null,
      printedLetterPath: customDraft.uploadedFile?.storagePath || null,
      printedLetterUrl: customDraft.uploadedFile?.signedUrl || null,
      printedLetterName: templateConfig.selectedTemplateId
        ? `${templateConfig.templateTitle || 'Custom HTML Greeting Card'}.png`
        : customDraft.uploadedFile?.name || null,
      printedLetterPreviewUrl: templateConfig.selectedTemplateId
        ? templateConfig.compositePreviewUrl || null
        : customDraft.uploadedFile?.previewUrl || null,
      printedLetterPath: customDraft.uploadedFile?.storagePath || null,
      printedLetterUrl: templateConfig.selectedTemplateId
        ? templateConfig.compositeUrl || templateConfig.compositePreviewUrl || null
        : customDraft.uploadedFile?.signedUrl || null,
      boxCoverEnabled: Boolean(customDraft.boxCoverEnabled),
      boxCoverImageName: customDraft.boxCoverEnabled
        ? customDraft.boxCoverFile?.name || 'Custom Box Cover'
        : null,
      boxCoverPreviewUrl: customDraft.boxCoverEnabled
        ? customDraft.boxCoverFile?.previewUrl || null
        : null,
      boxCoverPath: customDraft.boxCoverEnabled
        ? customDraft.boxCoverFile?.storagePath || null
        : null,
      boxCoverUrl: customDraft.boxCoverEnabled
        ? customDraft.boxCoverFile?.signedUrl || null
        : null,
      selectedTemplate: templateConfig.selectedTemplateId || null,
      templateTitle: templateConfig.templateTitle || null,
      uploadedPhotoUrls: templateConfig.compositeUrl ? [templateConfig.compositeUrl] : [],
      customNote: templateConfig.customFields?.message?.trim() || null,
    });
    setCartOpen(true);
  };

  const steps = [
    { num: 1, label: 'Upload' },
    { num: 2, label: 'Design' },
    { num: 3, label: 'Preview' },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Header + 3-Step Stepper */}
      <div className="w-full bg-white rounded-3xl border border-[#704638]/15 p-4 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-center sm:text-left">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#704638]">
              Customize Studio
            </span>
            <h1 className="font-luxury text-2xl sm:text-3xl font-bold text-[#24130F]">
              {customDraft.step === 3 ? 'Preview Your Creation' : 'Personalize Your Gift'}
            </h1>
          </div>

          <div className="text-xs text-[#704638] bg-[#FFF8EF] px-3.5 py-2 rounded-full border border-[#C6A16B]/40 font-medium self-center sm:self-auto">
            #{selectedProduct.productNumber} {selectedProduct.shortName} •{' '}
            <strong className="text-[#24130F]">₹{finalPrice}</strong>
          </div>
        </div>

        {/* 3-Step Interactive Progress Bar */}
        <div className="relative flex items-center justify-between max-w-xl mx-auto pt-1">
          <div className="absolute top-5 left-8 right-8 h-0.5 bg-[#704638]/15 -z-0" />
          <div
            className="absolute top-5 left-8 h-0.5 bg-[#C6A16B] transition-all duration-300 -z-0"
            style={{ width: customDraft.step === 1 ? '0%' : customDraft.step === 2 ? '45%' : '85%' }}
          />
          {steps.map((s) => {
            const isCompleted = customDraft.step > s.num;
            const isActive = customDraft.step === s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setCustomDraft((prev) => ({ ...prev, step: s.num }))}
                className="relative z-10 flex flex-col items-center gap-1.5 cursor-pointer group"
              >
                <span
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all border-2 ${
                    isActive
                      ? 'bg-[#C6A16B] border-[#C6A16B] text-[#24130F] shadow-md scale-105'
                      : isCompleted
                        ? 'bg-[#24130F] border-[#24130F] text-[#C6A16B]'
                        : 'bg-white border-[#704638]/25 text-[#704638] group-hover:border-[#C6A16B]'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : s.num}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    isActive || isCompleted ? 'text-[#24130F]' : 'text-[#704638]'
                  }`}
                >
                  {s.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      {customDraft.step < 3 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Left Panel */}
          <div className="lg:col-span-7 min-w-0 w-full bg-white rounded-3xl border border-[#704638]/15 p-4 sm:p-7 shadow-xs space-y-5 sm:space-y-6">
            {/* Base Product Switcher (contained 2-col mobile / 4-col desktop grid — zero horizontal movement) */}
            <div className="min-w-0">
              <div className="flex items-center justify-between mb-2.5">
                <label className="block text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#704638]">
                  Select Product (#1, #3, #4 support Chocolate Engraving)
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {catalogProducts.map((prod) => {
                  const active = prod.id === selectedProduct.id;
                  return (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => setCustomDraft((prev) => ({ ...prev, productId: prod.id }))}
                      className={`min-w-0 w-full p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#24130F] text-[#FFF8EF] border-[#24130F] shadow-sm'
                          : 'bg-[#FFF8EF]/60 text-[#24130F] border-[#704638]/20 hover:border-[#C6A16B]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold opacity-80">#{prod.productNumber}</span>
                        {prod.canEngraveChocolate && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-[#C6A16B] text-[#24130F] font-bold">
                            Engrave
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold line-clamp-1 mt-0.5">{prod.shortName}</p>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          active ? 'text-[#C6A16B]' : 'text-[#704638]'
                        }`}
                      >
                        ₹{prod.price}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {customDraft.step === 1 && (
              <>
                {/* 1. Upload Greeting Card / Photo OR Explore template (Mutually Exclusive) */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <label className="text-sm font-bold text-[#24130F]">
                      Upload your greeting
                    </label>
                    <span className="text-[11px] font-medium text-[#704638]">
                      Available for all products
                    </span>
                  </div>

                  {!templateConfig.selectedTemplateId && (
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        handleFile(e.dataTransfer.files?.[0]);
                      }}
                      onClick={() => fileInputRef.current?.click()}
                      className={`relative rounded-2xl border-2 border-dashed p-5 text-center transition-all cursor-pointer ${
                        isDragging
                          ? 'border-[#24130F] bg-[#C6A16B]/15'
                          : 'border-[#C6A16B] bg-[#FFF8EF]/60 hover:bg-[#FFF8EF]'
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf"
                        className="hidden"
                        onChange={(e) => handleFile(e.target.files?.[0])}
                      />

                      {greetingUploadProgress !== null ? (
                        <div className="space-y-2 py-2" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#24130F]">
                            <Loader2 className="w-4 h-4 animate-spin text-[#C6A16B]" />
                            <span>Uploading... {greetingUploadProgress}%</span>
                          </div>
                          <div className="w-full max-w-xs mx-auto h-2 rounded-full bg-[#704638]/15 overflow-hidden">
                            <div
                              className="h-full bg-[#C6A16B] transition-all duration-200"
                              style={{ width: `${greetingUploadProgress}%` }}
                            />
                          </div>
                        </div>
                      ) : !customDraft.uploadedFile ? (
                        <div className="space-y-1.5">
                          <div className="w-11 h-11 rounded-full bg-white border border-[#C6A16B]/50 flex items-center justify-center mx-auto shadow-xs">
                            <Upload className="w-5 h-5 text-[#704638]" />
                          </div>
                          <p className="text-sm font-bold text-[#24130F]">
                            Upload your greeting
                          </p>
                          <p className="text-xs text-[#704638]">
                            JPG, PNG, PDF (Max 5MB) • Printed separately inside your gift box
                          </p>
                        </div>
                      ) : (
                        <div
                          className="flex items-center justify-between gap-3 bg-white rounded-xl p-3 border border-[#C6A16B]/50 text-left"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {customDraft.uploadedFile.previewUrl &&
                            customDraft.uploadedFile.type?.startsWith('image/') ? (
                              <img
                                src={customDraft.uploadedFile.previewUrl}
                                alt="Uploaded letter"
                                className="w-12 h-12 rounded-lg object-cover border border-[#704638]/20 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-lg bg-[#24130F] text-[#C6A16B] flex items-center justify-center shrink-0">
                                <ImageIcon className="w-5 h-5" />
                              </div>
                            )}
                            <div className="min-w-0 space-y-0.5">
                              <p className="text-xs sm:text-sm font-bold text-[#24130F] truncate">
                                {customDraft.uploadedFile.name}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[11px] text-[#704638]">
                                  {customDraft.uploadedFile.size}
                                </span>
                                {customDraft.uploadedFile.cloudUploaded ? (
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                                    ✓ Uploaded &amp; Verified
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded-full bg-[#FFF8EF] border border-[#C6A16B]/50 text-[#704638] text-[10px] font-semibold">
                                    {sessionUser ? 'Ready' : 'Syncs at checkout'}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setCustomDraft((prev) => ({ ...prev, uploadedFile: null }));
                              showToast('Uploaded greeting removed', 'info');
                            }}
                            className="px-3 py-1.5 rounded-full bg-[#FFF8EF] border border-[#704638]/20 text-[11px] font-semibold text-[#704638] hover:text-[#24130F] cursor-pointer shrink-0"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {!customDraft.uploadedFile && greetingUploadProgress === null && (
                    <>
                      {!templateConfig.selectedTemplateId ? (
                        <div className="space-y-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setExploreInitialTab('templates');
                              setExploreTemplatesOpen(true);
                            }}
                            className="w-full py-3 px-4 rounded-2xl bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
                          >
                            <Sparkles className="w-4 h-4 text-[#C6A16B]" />
                            <span>Explore template</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setExploreInitialTab('prompts');
                              setExploreTemplatesOpen(true);
                            }}
                            className="w-full py-1.5 px-3 rounded-xl border border-[#C6A16B]/35 bg-[#FFF8EF]/70 hover:bg-[#FFF8EF] text-[#24130F] text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3 text-[#C6A16B]" />
                            <span>AI Prompts (658+ for Gemini / ChatGPT)</span>
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-3 bg-white rounded-2xl p-3 border border-[#C6A16B]/50">
                          <div className="flex items-center gap-3 min-w-0">
                            {templateConfig.compositePreviewUrl && (
                              <img
                                src={templateConfig.compositePreviewUrl}
                                alt={templateConfig.templateTitle}
                                className="w-11 h-16 rounded-lg object-cover border border-[#C6A16B]/40 shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-bold text-[#24130F] truncate">
                                {templateConfig.templateTitle || 'Custom HTML Template'}
                              </p>
                              <p className="text-[11px] font-semibold text-emerald-700">
                                ✓ Template Customized &amp; Ready
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setExploreInitialTab('templates');
                                setExploreTemplatesOpen(true);
                              }}
                              className="px-3 py-1.5 rounded-full bg-[#24130F] text-[#FFF8EF] text-[11px] font-semibold cursor-pointer"
                            >
                              Edit Template
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setTemplateConfig({
                                  selectedTemplateId: '',
                                  templateTitle: '',
                                  compositePreviewUrl: '',
                                  compositeUrl: '',
                                  customFields: {},
                                });
                                showToast('Template removed', 'info');
                              }}
                              className="px-3 py-1.5 rounded-full bg-[#FFF8EF] border border-[#704638]/20 text-[11px] font-semibold text-[#704638] hover:text-[#24130F] cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  <TemplateExplorerPage
                    open={exploreTemplatesOpen}
                    initialValue={templateConfig.customFields}
                    initialTab={exploreInitialTab}
                    sessionUser={sessionUser}
                    onClose={() => setExploreTemplatesOpen(false)}
                    onSelectTemplate={(payload) => setTemplateConfig(payload)}
                  />

                  {uploadError && (
                    <p className="text-xs font-medium text-red-700">{uploadError}</p>
                  )}
                </div>

                {/* 2. Optional +₹100 Box Cover Customization (ALL Products) */}
                <div
                  className={`rounded-2xl border p-4 transition-all space-y-3 ${
                    customDraft.boxCoverEnabled
                      ? 'bg-[#FFF8EF] border-[#C6A16B]'
                      : 'bg-[#FFF8EF]/40 border-[#704638]/20'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setCustomDraft((prev) => ({
                        ...prev,
                        boxCoverEnabled: !prev.boxCoverEnabled,
                      }))
                    }
                    className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                          customDraft.boxCoverEnabled
                            ? 'bg-[#24130F] border-[#24130F] text-[#C6A16B]'
                            : 'bg-white border-[#704638]/40'
                        }`}
                      >
                        {customDraft.boxCoverEnabled && (
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        )}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#24130F] flex items-center gap-1.5">
                          <Layers className="w-4 h-4 text-[#C6A16B]" />
                          <span>Customize Your Chocolate Box Cover</span>
                        </p>
                        <p className="text-xs text-[#704638]">
                          Click to add custom photo/artwork on the gift box lid (+₹
                          {boxCoverAddonPrice})
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-white border border-[#C6A16B] text-xs font-bold text-[#24130F] shrink-0">
                      +₹{boxCoverAddonPrice}
                    </span>
                  </button>

                  {customDraft.boxCoverEnabled && (
                    <div className="space-y-2 pt-1">
                      <input
                        ref={boxCoverInputRef}
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        className="hidden"
                        onChange={(e) => handleBoxCoverFile(e.target.files?.[0])}
                      />

                      {coverUploadProgress !== null ? (
                        <div className="p-3 rounded-xl bg-white border border-[#C6A16B] space-y-2">
                          <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#24130F]">
                            <Loader2 className="w-4 h-4 animate-spin text-[#C6A16B]" />
                            <span>Uploading box cover... {coverUploadProgress}%</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-[#704638]/15 overflow-hidden">
                            <div
                              className="h-full bg-[#C6A16B] transition-all duration-200"
                              style={{ width: `${coverUploadProgress}%` }}
                            />
                          </div>
                        </div>
                      ) : !customDraft.boxCoverFile ? (
                        <button
                          type="button"
                          onClick={() => boxCoverInputRef.current?.click()}
                          className="w-full py-3 px-4 rounded-xl border-2 border-dashed border-[#24130F]/40 bg-white hover:bg-[#FFF8EF] text-xs font-semibold text-[#24130F] flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <ImageIcon className="w-4 h-4 text-[#C6A16B]" />
                          <span>Upload Image for Box Cover Customization (JPG, PNG)</span>
                        </button>
                      ) : (
                        <div className="flex items-center justify-between gap-3 bg-white rounded-xl p-2.5 border border-[#C6A16B]">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={customDraft.boxCoverFile.previewUrl}
                              alt="Box Cover Upload"
                              className="w-11 h-11 rounded-lg object-cover border border-[#704638]/20 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#24130F] truncate">
                                {customDraft.boxCoverFile.name}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                                <span className="text-[11px] text-[#704638]">
                                  +₹{boxCoverAddonPrice} applied
                                </span>
                                {customDraft.boxCoverFile.cloudUploaded && (
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                                    ✓ Uploaded &amp; Verified
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              requestConfirm({
                                title: 'Remove Box Cover Image?',
                                message: `Remove uploaded box cover "${customDraft.boxCoverFile.name}"?`,
                                confirmLabel: 'Remove',
                                cancelLabel: 'Keep',
                                onConfirm: () => {
                                  setCustomDraft((prev) => ({ ...prev, boxCoverFile: null }));
                                  showToast('Box cover image removed', 'info');
                                },
                              })
                            }
                            className="p-1.5 text-[#704638] hover:text-[#24130F] cursor-pointer"
                            aria-label="Remove box cover image"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      {boxCoverError && (
                        <p className="text-xs font-medium text-red-700">{boxCoverError}</p>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* 3. Chocolate Engraving Section (ONLY Products #1, #3, #4) */}
            {selectedProduct.canEngraveChocolate ? (
              <>
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="custom-message-input"
                      className="text-sm font-bold text-[#24130F]"
                    >
                      Chocolate Engraving Message
                    </label>
                    <span className="text-xs text-[#704638]">
                      {customDraft.message.length}/32 chars
                    </span>
                  </div>
                  <input
                    id="custom-message-input"
                    type="text"
                    maxLength={32}
                    value={customDraft.message}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({ ...prev, message: e.target.value }))
                    }
                    placeholder="e.g. Happy Birthday!"
                    className="w-full px-4 py-3.5 rounded-2xl bg-[#FFF8EF] border border-[#704638]/25 text-sm sm:text-base text-[#24130F] placeholder:text-[#704638]/55 focus:outline-none focus:border-[#C6A16B]"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {QUICK_MESSAGES.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          setCustomDraft((prev) => ({ ...prev, message: preset }))
                        }
                        className="px-3 py-1 rounded-full text-[11px] font-medium bg-[#FFF8EF] hover:bg-[#C6A16B]/25 border border-[#704638]/15 text-[#38221D] cursor-pointer transition-colors"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <label className="block text-sm font-bold text-[#24130F]">Choose Style</label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {ENGRAVING_STYLES.map((style) => {
                      const active = customDraft.style === style.id;
                      return (
                        <button
                          key={style.id}
                          type="button"
                          onClick={() =>
                            setCustomDraft((prev) => ({ ...prev, style: style.id }))
                          }
                          className={`py-3 px-3 rounded-2xl border text-center transition-all cursor-pointer ${
                            active
                              ? 'bg-[#C6A16B]/30 border-[#C6A16B] text-[#24130F] font-bold shadow-xs'
                              : 'bg-white border-[#704638]/20 text-[#38221D] hover:border-[#C6A16B]'
                          }`}
                        >
                          <span className="block text-sm">{style.label}</span>
                          <span className="hidden sm:block text-[10px] text-[#704638] mt-0.5 font-normal">
                            {style.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {customDraft.step === 2 && (
                  <div className="grid sm:grid-cols-2 gap-4 pt-1">
                    <div className="space-y-2">
                      <span className="block text-xs font-bold uppercase tracking-wider text-[#704638]">
                        Chocolate Couverture
                      </span>
                      <div className="flex gap-2">
                        {['Dark', 'Milk', 'Gold'].map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => setFinish(f)}
                            className={`flex-1 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                              finish === f
                                ? 'bg-[#24130F] text-[#FFF8EF] border-[#24130F]'
                                : 'bg-[#FFF8EF] text-[#38221D] border-[#704638]/20'
                            }`}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="block text-xs font-bold uppercase tracking-wider text-[#704638]">
                        Engraved Flourish
                      </span>
                      <button
                        type="button"
                        onClick={() => setIncludeHearts((prev) => !prev)}
                        className={`w-full py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-2 cursor-pointer ${
                          includeHearts
                            ? 'bg-[#C6A16B]/25 border-[#C6A16B] text-[#24130F]'
                            : 'bg-[#FFF8EF] border-[#704638]/20 text-[#38221D]'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${includeHearts ? 'fill-[#C6A16B]' : ''}`} />
                        <span>{includeHearts ? 'Heart Frame Enabled (♡)' : 'Plain Engraving'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl bg-[#F6EBDC]/70 border border-[#704638]/20 p-4 flex items-start gap-3">
                <Lock className="w-4 h-4 text-[#704638] shrink-0 mt-0.5" />
                <div className="text-xs text-[#38221D] space-y-1">
                  <p className="font-bold text-[#24130F]">
                    Pre-Molded Signature Chocolates (Product #{selectedProduct.productNumber})
                  </p>
                  <p>
                    Chocolate text engraving is available exclusively on Products #1, #3, and #4. For this item, you can attach a Greeting Card / Photo above and add Custom Box Cover Printing (+₹100)!
                  </p>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {customDraft.step === 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() => setCustomDraft((prev) => ({ ...prev, step: 2 }))}
                    className="sm:w-auto px-5 py-3.5 rounded-full border border-[#704638]/30 text-[#24130F] hover:bg-[#FFF8EF] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-[#C6A16B]" />
                    <span>Design Options</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomDraft((prev) => ({ ...prev, step: 3 }))}
                    className="flex-1 py-3.5 px-6 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
                  >
                    <span>Preview Design</span>
                    <ArrowRight className="w-4 h-4 text-[#C6A16B]" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setCustomDraft((prev) => ({ ...prev, step: 1 }))}
                    className="px-5 py-3.5 rounded-full border border-[#704638]/30 text-[#24130F] hover:bg-[#FFF8EF] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Upload</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomDraft((prev) => ({ ...prev, step: 3 }))}
                    className="flex-1 py-3.5 px-6 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
                  >
                    <span>Preview Design</span>
                    <ArrowRight className="w-4 h-4 text-[#C6A16B]" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right Panel: Live Desktop & Mobile Preview */}
          <div className="lg:col-span-5 min-w-0 w-full lg:sticky lg:top-24">
            <ChocolateMockup
              product={selectedProduct}
              message={customDraft.message}
              styleId={customDraft.style}
              includeHearts={includeHearts}
              finish={finish}
              uploadedFile={customDraft.uploadedFile}
              boxCoverEnabled={customDraft.boxCoverEnabled}
              boxCoverFile={customDraft.boxCoverFile}
              boxCoverAddonPrice={boxCoverAddonPrice}
            />
          </div>
        </div>
      ) : (
        /* Step 3: Live Preview Screen */
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#704638]/15 p-5 sm:p-8 shadow-sm space-y-6">
          <ChocolateMockup
            product={selectedProduct}
            message={customDraft.message}
            styleId={customDraft.style}
            includeHearts={includeHearts}
            finish={finish}
            uploadedFile={customDraft.uploadedFile}
            boxCoverEnabled={customDraft.boxCoverEnabled}
            boxCoverFile={customDraft.boxCoverFile}
            boxCoverAddonPrice={boxCoverAddonPrice}
          />

          <div className="text-center space-y-1.5 pt-1">
            <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-[#24130F]">
              Your Design is Ready!
            </h2>
            <p className="text-sm sm:text-base text-[#704638]">
              A perfect blend of love &amp; chocolate
            </p>
          </div>

          {/* Summary Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="px-3 py-1.5 rounded-full bg-[#FFF8EF] border border-[#C6A16B]/50 text-[#24130F] font-medium">
              {selectedProduct.name} • ₹{finalPrice}
            </span>
            {selectedProduct.minOrder > 1 && (
              <span className="px-3 py-1.5 rounded-full bg-[#FFF8EF] border border-[#C6A16B]/50 text-[#24130F] font-medium">
                {selectedProduct.packLabel} (Min. Order {selectedProduct.minOrder})
              </span>
            )}
            {customDraft.boxCoverEnabled && (
              <span className="px-3 py-1.5 rounded-full bg-[#C6A16B]/25 border border-[#C6A16B] text-[#24130F] font-bold">
                Custom Box Cover (+₹{boxCoverAddonPrice})
              </span>
            )}
          </div>

          {/* Dual Action Buttons */}
          <div className="grid sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={handleSaveDesign}
              className="py-3.5 px-6 rounded-full border-2 border-[#24130F] text-[#24130F] hover:bg-[#FFF8EF] font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Bookmark className="w-4 h-4" />
              <span>Save Design</span>
            </button>
            <button
              type="button"
              onClick={handleAddCustomizedToCart}
              className="py-3.5 px-6 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 text-[#C6A16B]" />
              <span>Add to Cart • ₹{finalPrice}</span>
            </button>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setCustomDraft((prev) => ({ ...prev, step: 1 }))}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#704638] hover:text-[#24130F] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Edit upload, box cover, or message</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
