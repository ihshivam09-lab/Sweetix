import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  FileText,
  Heart,
  Image as ImageIcon,
  Layers,
  Loader2,
  MapPin,
  Navigation,
  PenTool,
  Play,
  ShieldCheck,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Star,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSweetix } from '../context/SweetixContext';
import TemplateExplorerPage from './TemplateExplorerPage';
import {
  fetchIpLocationFallback,
  reverseGeocodeWithGoogleMaps,
} from '../lib/locationTelemetry';

export default function ProductModal() {
  const {
    selectedProduct,
    setSelectedProduct,
    wishlist,
    toggleWishlist,
    addToCart,
    startCustomization,
    setCustomDraft,
    showToast,
    requestConfirm,
    productReviews,
    uploadCustomizationFile,
    detectedLocation,
    saveDetectedLocation,
    customerProfile,
    sessionUser,
    boxCoverAddonPrice,
    storeSettings,
    navigateTo,
    goBack,
  } = useSweetix();

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [videoMuted, setVideoMuted] = useState(false);
  const [videoAspect, setVideoAspect] = useState(null);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [deliveryResult, setDeliveryResult] = useState(null);
  const [pincodeInput, setPincodeInput] = useState('');
  const [pincodeResult, setPincodeResult] = useState('');
  const [greetingFile, setGreetingFile] = useState(null);
  const [greetingUploadPct, setGreetingUploadPct] = useState(null);
  const [boxCoverEnabled, setBoxCoverEnabled] = useState(false);
  const [boxCoverFile, setBoxCoverFile] = useState(null);
  const [boxCoverUploadPct, setBoxCoverUploadPct] = useState(null);
  const [modalError, setModalError] = useState('');
  const [openAccordion, setOpenAccordion] = useState('reviews'); // 'ingredients' | 'letter' | 'reviews'
  const [exploreTemplatesOpen, setExploreTemplatesOpen] = useState(false);
  const [exploreInitialTab, setExploreInitialTab] = useState('templates');
  const [templateConfig, setTemplateConfig] = useState({
    selectedTemplateId: '',
    templateTitle: '',
    compositePreviewUrl: '',
    compositeUrl: '',
    customFields: {},
  });

  useEffect(() => {
    const savedLabel =
      detectedLocation?.label ||
      customerProfile?.detected_location_label ||
      [customerProfile?.city, customerProfile?.state].filter(Boolean).join(', ');
    if (savedLabel && !deliveryResult) {
      setDeliveryResult({
        ok: true,
        area: savedLabel,
        text: `✓ Insulated Ice-Pack Delivery Available to ${savedLabel} • Free Greeting Card Included (Est. 2–3 days)`,
      });
    }
  }, [detectedLocation, customerProfile, deliveryResult]);

  useEffect(() => {
    if (!selectedProduct) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setActivePhotoIdx(0);
        setSelectedVariantId(null);
        setGreetingFile(null);
        setGreetingUploadPct(null);
        setBoxCoverEnabled(false);
        setBoxCoverFile(null);
        setBoxCoverUploadPct(null);
        setModalError('');
        setSelectedProduct(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [selectedProduct, setSelectedProduct]);

  const greetingInputRef = useRef(null);
  const boxCoverInputRef = useRef(null);
  const videoElRef = useRef(null);

  const variants = useMemo(() => {
    if (!selectedProduct) return [];
    return [
      {
        id: 'standard',
        label: selectedProduct.packLabel || selectedProduct.weight || 'Standard Pack',
        priceDelta: 0,
      },
    ];
  }, [selectedProduct]);

  const activeVariant =
    variants.find((v) => v.id === selectedVariantId) || variants[0] || { label: '', priceDelta: 0 };

  const reviewsList = useMemo(
    () => (selectedProduct ? productReviews[selectedProduct.id] || [] : []),
    [productReviews, selectedProduct]
  );

  const ratingBreakdown = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviewsList.forEach((r) => {
      const k = Math.min(5, Math.max(1, Math.round(r.rating)));
      counts[k] += 1;
    });
    const total = reviewsList.length || 1;
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: counts[star],
      pct: Math.round((counts[star] / total) * 100),
    }));
  }, [reviewsList]);

  const mediaItems = useMemo(() => {
    if (!selectedProduct) return [];
    const seen = new Set();
    const list = [];
    const pushImg = (src, label, isLogo = false) => {
      if (!src || seen.has(src)) return;
      seen.add(src);
      list.push({ type: 'image', src, label, isLogo });
    };

    pushImg(selectedProduct.image, 'Main Photo');
    if (Array.isArray(selectedProduct.galleryImages)) {
      selectedProduct.galleryImages.forEach((imgUrl, idx) => {
        pushImg(imgUrl, `View ${idx + 2}`);
      });
    }
    if (selectedProduct.videoUrl) {
      list.splice(1, 0, {
        type: 'video',
        src: selectedProduct.videoUrl,
        poster: selectedProduct.image,
        label: 'Video',
      });
    }
    return list;
  }, [selectedProduct]);

  useEffect(() => {
    if (!selectedProduct) return;
    setSelectedVariantId('standard');
    setVideoAspect(null);
    setVideoMuted(false);
    setGreetingFile(null);
    setGreetingUploadPct(null);
    setBoxCoverEnabled(false);
    setBoxCoverFile(null);
    setBoxCoverUploadPct(null);
    setModalError('');
    if (selectedProduct._openVideo && selectedProduct.videoUrl) {
      const vidIdx = mediaItems.findIndex((m) => m.type === 'video');
      setActivePhotoIdx(vidIdx >= 0 ? vidIdx : 0);
    } else {
      setActivePhotoIdx(0);
    }
  }, [selectedProduct?.id, selectedProduct?._openVideo]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeMediaForEffect = mediaItems[activePhotoIdx];
  useEffect(() => {
    const vid = videoElRef.current;
    if (!selectedProduct || activeMediaForEffect?.type !== 'video' || !vid) return;
    let cancelled = false;
    vid.volume = 1;
    vid.muted = false;
    setVideoMuted(false);

    const startPlayback = async () => {
      try {
        await vid.play();
      } catch {
        if (cancelled) return;
        // Browser autoplay policy blocked unmuted playback before gesture: play muted with visible Unmute pill
        vid.muted = true;
        setVideoMuted(true);
        vid.play().catch(() => {});
      }
    };
    startPlayback();

    return () => {
      cancelled = true;
    };
  }, [selectedProduct?.id, activeMediaForEffect?.src, activeMediaForEffect?.type]);

  if (!selectedProduct) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center py-16 space-y-4">
        <p className="font-luxury text-2xl font-bold text-[#24130F]">Product not found</p>
        <p className="text-sm text-[#704638]">
          Please choose a handcrafted chocolate box from our catalogue.
        </p>
        <button
          type="button"
          onClick={() => navigateTo('shop', { category: 'All' })}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#24130F] text-[#FFF8EF] text-sm font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#C6A16B]" />
          <span>Back to Shop</span>
        </button>
      </div>
    );
  }

  const isWishlisted = wishlist.includes(selectedProduct.id);
  const activeMedia = mediaItems[activePhotoIdx] || mediaItems[0] || {
    type: 'image',
    src: selectedProduct.image,
    label: 'Product View',
  };

  const finalUnitPrice =
    Number(selectedProduct.price || 0) +
    (boxCoverEnabled ? Number(boxCoverAddonPrice || 100) : 0);

  const resetAndClose = () => {
    setActivePhotoIdx(0);
    setVideoAspect(null);
    setSelectedVariantId(null);
    setGreetingFile(null);
    setGreetingUploadPct(null);
    setBoxCoverEnabled(false);
    setBoxCoverFile(null);
    setBoxCoverUploadPct(null);
    setModalError('');
    setSelectedProduct(null);
  };

  const reverseGeocodeCoords = async (lat, lng) => {
    const restGoogle = await reverseGeocodeWithGoogleMaps(lat, lng);
    if (restGoogle) {
      const label = [
        restGoogle.street,
        restGoogle.city !== restGoogle.street ? restGoogle.city : '',
        restGoogle.state,
        restGoogle.pincode,
      ]
        .filter(Boolean)
        .join(', ');
      if (label) {
        return {
          label,
          googlePlaceId: restGoogle.googlePlaceId || '',
          locationSource: 'google_maps_gps',
        };
      }
    }

    try {
      if (window.google?.maps?.Geocoder) {
        const geocoder = new window.google.maps.Geocoder();
        const res = await new Promise((resolve) => {
          geocoder.geocode({ location: { lat, lng } }, (results, status) => {
            if (status === 'OK' && results?.[0]) resolve(results[0]);
            else resolve(null);
          });
        });
        if (res) {
          const comps = res.address_components || [];
          const area =
            comps.find((c) => c.types.includes('sublocality_level_1'))?.long_name ||
            comps.find((c) => c.types.includes('locality'))?.long_name ||
            '';
          const city = comps.find((c) => c.types.includes('locality'))?.long_name || '';
          const state =
            comps.find((c) => c.types.includes('administrative_area_level_1'))?.short_name || '';
          const pin = comps.find((c) => c.types.includes('postal_code'))?.long_name || '';
          const label = [area, city !== area ? city : '', state, pin].filter(Boolean).join(', ');
          if (label) {
            return {
              label,
              googlePlaceId: res.place_id || '',
              locationSource: 'google_maps_gps',
            };
          }
          if (res.formatted_address) {
            return {
              label: res.formatted_address.split(',').slice(0, 3).join(', '),
              googlePlaceId: res.place_id || '',
              locationSource: 'google_maps_gps',
            };
          }
        }
      }
    } catch {
      // Fall back to OpenStreetMap Nominatim below
    }

    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`
      );
      if (resp.ok) {
        const json = await resp.json();
        const addr = json?.address || {};
        const area = addr.suburb || addr.neighbourhood || addr.town || addr.village || '';
        const city = addr.city || addr.state_district || addr.county || '';
        const state = addr.state || '';
        const pin = addr.postcode || '';
        const label = [area, city !== area ? city : '', state, pin].filter(Boolean).join(', ');
        if (label) {
          return { label, googlePlaceId: '', locationSource: 'browser_gps' };
        }
      }
    } catch {
      // Coordinate fallback below
    }
    return {
      label: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
      googlePlaceId: '',
      locationSource: 'browser_gps',
    };
  };

  const handleDetectDeliveryLocation = async () => {
    setDetectingLocation(true);
    const ipInfo = await fetchIpLocationFallback();
    if (!ipInfo || !ipInfo.city) {
      setDetectingLocation(false);
      setDeliveryResult({
        ok: true,
        area: 'Pan-India',
        text: '✓ Insulated Ice-Pack Delivery Active Across India • Free Greeting Card Included',
      });
      return;
    }
    const areaLabel = [ipInfo.city, ipInfo.state, ipInfo.pincode].filter(Boolean).join(', ');
    await saveDetectedLocation({
      latitude: ipInfo.latitude,
      longitude: ipInfo.longitude,
      label: areaLabel,
      locationSource: 'ip_auto_detect',
    });
    setDeliveryResult({
      ok: true,
      area: areaLabel,
      text: `✓ Insulated Ice-Pack Delivery Available to ${areaLabel} • Free Greeting Card Included`,
    });
    setDetectingLocation(false);
    showToast(`Location detected via IP: ${areaLabel}`);
  };

  const handleUpload = async (file, target) => {
    setModalError('');
    if (!file) return;
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    const isImg =
      file.type?.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(file.name);

    if (target === 'boxCover' && !isImg) {
      const msg = 'Box cover customization accepts JPG or PNG images.';
      setModalError(msg);
      showToast(msg, 'info');
      return;
    }
    if (target === 'greeting' && !isImg && !isPdf) {
      const msg = 'Greeting card / photo upload accepts JPG, PNG, or PDF files.';
      setModalError(msg);
      showToast(msg, 'info');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      const msg = 'File exceeds 5MB limit.';
      setModalError(msg);
      showToast(msg, 'info');
      return;
    }

    const setPct = target === 'greeting' ? setGreetingUploadPct : setBoxCoverUploadPct;
    try {
      setPct(5);
      const uploaded = await uploadCustomizationFile({
        bucket: target === 'boxCover' ? 'box-covers' : 'greeting-letters',
        file,
        onProgress: (pct) => setPct(pct),
      });
      setPct(null);
      const payload = {
        name: file.name,
        size: `${(file.size / 1024).toFixed(0)} KB`,
        type: file.type || (isPdf ? 'application/pdf' : 'image/png'),
        previewUrl: uploaded.dataUrl,
        storagePath: uploaded.path,
        signedUrl: uploaded.signedUrl,
        cloudUploaded: uploaded.cloudUploaded,
      };
      if (target === 'greeting') {
        setGreetingFile(payload);
        showToast(
          uploaded.cloudUploaded
            ? 'Greeting card uploaded & verified in cloud!'
            : 'Greeting card attached (uploads securely at checkout).'
        );
      } else {
        setBoxCoverFile(payload);
        showToast(
          uploaded.cloudUploaded
            ? 'Box cover uploaded & verified in cloud!'
            : 'Box cover attached (uploads securely at checkout).'
        );
      }
    } catch (err) {
      setPct(null);
      const msg = err?.message || 'Cloud upload failed. Please try again.';
      setModalError(msg);
      showToast(msg, 'info');
    }
  };

  const handleAddToCart = ({ goToCart = false } = {}) => {
    if (greetingUploadPct !== null || boxCoverUploadPct !== null) {
      showToast('Please wait for your file upload to finish.', 'info');
      return;
    }
    addToCart({
      productId: selectedProduct.id,
      name:
        activeVariant.priceDelta > 0
          ? `${selectedProduct.name} (${activeVariant.label})`
          : selectedProduct.name,
      packLabel: activeVariant.label || selectedProduct.packLabel,
      minOrder: selectedProduct.minOrder,
      basePrice: selectedProduct.price + (activeVariant.priceDelta || 0),
      price: finalUnitPrice,
      image: selectedProduct.image,
      printedLetterName: greetingFile?.name || null,
      printedLetterDataUrl: greetingFile?.previewUrl || null,
      printedLetterName: templateConfig.selectedTemplateId
        ? `${templateConfig.templateTitle || 'Custom HTML Greeting Card'}.png`
        : greetingFile?.name || null,
      printedLetterPreviewUrl: templateConfig.selectedTemplateId
        ? templateConfig.compositePreviewUrl || null
        : greetingFile?.previewUrl || null,
      printedLetterPath: greetingFile?.storagePath || null,
      printedLetterUrl: templateConfig.selectedTemplateId
        ? templateConfig.compositeUrl || templateConfig.compositePreviewUrl || null
        : greetingFile?.signedUrl || null,
      boxCoverEnabled,
      boxCoverImageName: boxCoverEnabled ? boxCoverFile?.name || 'Custom Box Cover' : null,
      boxCoverPreviewUrl: boxCoverEnabled ? boxCoverFile?.previewUrl || null : null,
      boxCoverPath: boxCoverEnabled ? boxCoverFile?.storagePath || null : null,
      boxCoverUrl: boxCoverEnabled ? boxCoverFile?.signedUrl || null : null,
      selectedTemplate: templateConfig.selectedTemplateId || null,
      templateTitle: templateConfig.templateTitle || null,
      templateAccentTheme: templateConfig.customFields?.accentId || null,
      templateHeadline: templateConfig.customFields?.mainTitle || null,
      uploadedPhotoUrls: templateConfig.compositeUrl
        ? [templateConfig.compositeUrl]
        : [],
      customNote: templateConfig.customFields?.message?.trim() || null,
    });
    if (goToCart) {
      navigateTo('cart');
    }
  };

  const handleOpenStudio = () => {
    const prod = selectedProduct;
    setCustomDraft((prev) => ({
      ...prev,
      productId: prod.id,
      step: 1,
      uploadedFile: greetingFile || prev.uploadedFile,
      boxCoverEnabled,
      boxCoverFile: boxCoverFile || prev.boxCoverFile,
    }));
    startCustomization({ productId: prod.id, step: 1 });
  };

  return (
    <div className="min-h-[75vh] pb-12 space-y-5">
      {/* Top Full-Page Back & Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goBack('shop')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#704638]/20 text-[#24130F] hover:border-[#C6A16B] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#704638]" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-[#704638]">
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'All' })}
            className="hover:text-[#24130F] cursor-pointer"
          >
            Shop
          </button>
          <span>/</span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#24130F] text-[#E2C596] text-[10px] font-bold uppercase tracking-wider">
            {selectedProduct.series}
          </span>
          <span className="hidden sm:inline">/</span>
          <span className="hidden sm:inline font-semibold text-[#24130F] truncate max-w-[220px]">
            {selectedProduct.name}
          </span>
        </div>
      </div>

      <div className="w-full rounded-[28px] bg-gradient-to-br from-[#24130F] via-[#1B0D09] to-[#140803] text-[#FFF8EF] border border-[#EAC58D]/35 shadow-[0_24px_60px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col">
        {/* Header bar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-white/5 border-b border-[#EAC58D]/20">
          <div className="flex items-center gap-2">
            <span className="px-3 py-0.5 rounded-full bg-[#EAC58D] text-[#140803] text-[10px] font-bold uppercase tracking-wider">
              {selectedProduct.series}
            </span>
            <span className="text-xs font-semibold text-[#EAC58D]">
              Product #{selectedProduct.productNumber}
            </span>
          </div>
          <span className="text-[11px] font-semibold text-[#FFF8EF]/75">
            {selectedProduct.weight || selectedProduct.packLabel}
          </span>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 lg:p-8 grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-8 flex-1">
          {/* Left: Flipkart-Style Multi-Image & Video Gallery + Delivery Checker */}
          <div className="md:col-span-5 min-w-0 space-y-3">
            <div className="flex flex-col-reverse sm:flex-row gap-2.5 items-start">
              {/* Vertical (Desktop) / Horizontal (Mobile) Thumbnail Strip */}
              <div className="flex sm:flex-col gap-2 w-full sm:w-auto overflow-x-auto sm:overflow-y-auto sm:max-h-[420px] pb-1 sm:pb-0 sm:pr-0.5 shrink-0">
                {mediaItems.map((media, idx) => {
                  const isActive = activePhotoIdx === idx;
                  const isVideo = media.type === 'video';
                  return (
                    <button
                      key={`${media.type}-${media.src}-${idx}`}
                      type="button"
                      onClick={() => {
                        setVideoMuted(false);
                        setActivePhotoIdx(idx);
                        if (isVideo) {
                          requestAnimationFrame(() => {
                            if (videoElRef.current) {
                              videoElRef.current.muted = false;
                              videoElRef.current.volume = 1;
                              videoElRef.current.play().catch(() => {});
                            }
                          });
                        }
                      }}
                      className={`relative ${
                        isVideo ? 'w-20 sm:w-16' : 'w-16 sm:w-16'
                      } shrink-0 rounded-xl overflow-hidden border-2 p-0.5 text-center cursor-pointer transition-all ${
                        isActive
                          ? 'border-[#C6A16B] bg-white shadow-sm'
                          : 'border-[#704638]/15 bg-white/70 opacity-85 hover:opacity-100'
                      }`}
                      aria-label={isVideo ? 'Play product video' : media.label}
                    >
                      <div
                        className={`relative aspect-square w-full rounded-lg overflow-hidden ${
                          media.isLogo ? 'bg-[#FFF4E0] p-1' : 'bg-[#FAF0DC]'
                        }`}
                      >
                        <img
                          src={isVideo ? media.poster || selectedProduct.image : media.src}
                          alt={media.label}
                          className={`w-full h-full object-center ${
                            media.isLogo ? 'object-contain' : 'object-cover'
                          } ${isVideo ? 'brightness-75' : ''}`}
                        />
                        {isVideo && (
                          <span className="absolute inset-0 flex items-center justify-center bg-[#24130F]/35">
                            <span className="w-6 h-6 rounded-full bg-[#24130F]/95 border border-[#C6A16B] flex items-center justify-center shadow-md">
                              <Play className="w-3 h-3 fill-[#C6A16B] text-[#C6A16B] ml-0.5" />
                            </span>
                          </span>
                        )}
                      </div>
                      <span
                        className={`block text-[9px] font-bold py-0.5 truncate ${
                          isVideo ? 'text-[#24130F]' : 'text-[#38221D]'
                        }`}
                      >
                        {isVideo ? '▶ Video' : media.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Main Showcase Frame */}
              {activeMedia.type === 'video' ? (
                <div className="flex-1 w-full min-w-0 flex flex-col items-center gap-2.5">
                  <div className="w-full flex items-center justify-between gap-2 px-1">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#24130F] border border-[#C6A16B]/60 text-[#E2C596] text-[10px] font-bold uppercase tracking-wider">
                      <Play className="w-2.5 h-2.5 fill-[#C6A16B] text-[#C6A16B]" />
                      <span>Product Video</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const vid = videoElRef.current;
                          const nextMuted = !videoMuted;
                          if (vid) {
                            vid.muted = nextMuted;
                            if (!nextMuted) {
                              vid.volume = 1;
                              vid.play().catch(() => {});
                            }
                          }
                          setVideoMuted(nextMuted);
                        }}
                        className={`px-3 py-1.5 rounded-full border text-[10px] font-bold inline-flex items-center gap-1 shadow-xs cursor-pointer transition-colors ${
                          videoMuted
                            ? 'bg-[#C6A16B] border-[#C6A16B] text-[#24130F] animate-pulse'
                            : 'bg-white border-[#C6A16B]/60 text-[#24130F] hover:bg-[#FFF8EF]'
                        }`}
                        aria-label={videoMuted ? 'Unmute video' : 'Mute video'}
                      >
                        {videoMuted ? (
                          <>
                            <VolumeX className="w-3.5 h-3.5 text-[#24130F]" />
                            <span>Tap for Sound</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5 text-[#C6A16B]" />
                            <span>Sound On</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(selectedProduct.id, selectedProduct.name)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center shadow-xs border cursor-pointer ${
                          isWishlisted
                            ? 'bg-[#24130F] border-[#24130F] text-[#C6A16B]'
                            : 'bg-white border-[#704638]/20 text-[#24130F]'
                        }`}
                        aria-label="Toggle wishlist"
                      >
                        <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#C6A16B]' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* YouTube-Style Widescreen 16:9 / Natural Aspect Video Container (Zero Black Borders) */}
                  <div
                    className="w-full max-h-[500px] rounded-2xl overflow-hidden border border-[#D4AF37]/30 shadow-lg"
                    style={{ aspectRatio: videoAspect || '16 / 9' }}
                  >
                    <video
                      ref={videoElRef}
                      key={activeMedia.src}
                      src={activeMedia.src}
                      poster={activeMedia.poster || selectedProduct.image}
                      controls
                      loop
                      playsInline
                      preload="auto"
                      onVolumeChange={(e) => {
                        const isM = Boolean(e.currentTarget.muted || e.currentTarget.volume === 0);
                        setVideoMuted(isM);
                      }}
                      onLoadedMetadata={(e) => {
                        const vw = e.currentTarget.videoWidth;
                        const vh = e.currentTarget.videoHeight;
                        if (vw && vh) setVideoAspect(`${vw} / ${vh}`);
                      }}
                      className="w-full h-full block object-contain"
                    />
                  </div>
                </div>
              ) : (
                <div
                  className={`relative flex-1 aspect-[5/4] sm:aspect-square w-full rounded-2xl overflow-hidden border border-[#704638]/15 ${
                    activeMedia.isLogo ? 'bg-[#FFF4E0] p-4' : 'bg-[#FAF0DC]'
                  }`}
                >
                  <img
                    src={activeMedia.src || selectedProduct.image}
                    alt={selectedProduct.name}
                    className={`w-full h-full object-center ${
                      activeMedia.isLogo ? 'object-contain' : 'object-cover'
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => toggleWishlist(selectedProduct.id, selectedProduct.name)}
                    className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-md cursor-pointer ${
                      isWishlisted ? 'bg-[#24130F] text-[#C6A16B]' : 'bg-white text-[#24130F]'
                    }`}
                    aria-label="Toggle wishlist"
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#C6A16B]' : ''}`} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right: Variants, Greeting Upload, +₹100 Box Cover, Accordions & Reviews */}
          <div className="md:col-span-7 min-w-0 flex flex-col gap-4">
            <div className="space-y-3">
              <div>
                <p className="text-xs text-[#EAC58D] font-medium">{selectedProduct.weight}</p>
                <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-[#FFF8EF] mt-0.5">
                  {selectedProduct.name}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-2xl font-bold text-[#EAC58D]">₹{finalUnitPrice}</span>
                {boxCoverEnabled && (
                  <span className="text-xs font-semibold px-3 py-0.5 rounded-full bg-[#EAC58D]/20 text-[#EAC58D]">
                    Includes +₹{boxCoverAddonPrice} Box Cover
                  </span>
                )}
                {reviewsList.length > 0 ? (
                  <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-white/10 border border-[#EAC58D]/35 text-xs font-semibold text-[#FFF8EF]">
                    <Star className="w-3.5 h-3.5 fill-[#EAC58D] text-[#EAC58D]" />
                    {(
                      reviewsList.reduce((s, r) => s + Number(r.rating || 0), 0) /
                      reviewsList.length
                    ).toFixed(1)}{' '}
                    ({reviewsList.length} verified)
                  </span>
                ) : (
                  <span className="px-3 py-0.5 rounded-full bg-white/10 border border-[#EAC58D]/35 text-[11px] font-semibold text-[#EAC58D]">
                    New Launch • Be the first verified buyer to review
                  </span>
                )}
              </div>

              <p className="text-xs font-semibold text-[#FFF8EF]/75">
                {selectedProduct.priceSublabel}
              </p>

              {/* No Return / 50% Cashback Guarantee Badge */}
              <div className="px-3.5 py-2.5 rounded-2xl bg-white/5 border border-[#EAC58D]/25 flex items-start gap-2 text-[11px] text-[#FFF8EF]/85">
                <ShieldCheck className="w-4 h-4 text-[#EAC58D] shrink-0 mt-0.5" />
                <p className="leading-snug font-semibold">
                  No Return Policy • 50% Cashback within 48 hrs if broken or melted (product opening
                  video required)
                </p>
              </div>

              {/* Pack Variant Summary (Single Source of Truth from Live Catalog) */}
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#704638]">
                  Pack Variant
                </span>
                <div className="flex flex-wrap gap-2">
                  {variants.map((variant) => (
                    <span
                      key={variant.id}
                      className="px-3.5 py-2 rounded-full border text-xs font-semibold bg-[#EAC58D]/15 text-[#EAC58D] border-[#EAC58D]/40"
                    >
                      {variant.label} • ₹{Number(selectedProduct.price || 0)}
                    </span>
                  ))}
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#FFF8EF]/85 leading-relaxed">
                {selectedProduct.description}
              </p>

              {/* Greeting Card / Photo Upload (Available on ALL Products) */}
              <div className="p-3.5 rounded-2xl bg-white border border-[#C6A16B]/50 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-xs font-bold text-[#24130F] flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#C6A16B]" />
                    <span>Greeting Card / Photo Upload (Complimentary)</span>
                  </span>
                  <span className="text-[10px] text-[#704638]">Printed inside box</span>
                </div>

                <input
                  ref={greetingInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  className="hidden"
                  onChange={(e) => handleUpload(e.target.files?.[0], 'greeting')}
                />

                {/* Mutually Exclusive: Upload your greeting OR Explore template */}
                {!templateConfig.selectedTemplateId && (
                  <>
                    {greetingUploadPct !== null ? (
                      <div className="rounded-xl p-3 bg-[#FFF8EF] border border-[#C6A16B]/50 space-y-2">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#24130F]">
                          <span className="flex items-center gap-1.5">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C6A16B]" />
                            <span>Uploading to secure cloud...</span>
                          </span>
                          <span>{greetingUploadPct}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-[#704638]/15 overflow-hidden">
                          <div
                            className="h-full bg-[#C6A16B] transition-all duration-200"
                            style={{ width: `${greetingUploadPct}%` }}
                          />
                        </div>
                      </div>
                    ) : !greetingFile ? (
                      <button
                        type="button"
                        onClick={() => greetingInputRef.current?.click()}
                        className="w-full py-2.5 px-3 rounded-xl border border-dashed border-[#C6A16B] bg-[#FFF8EF]/70 hover:bg-[#FFF8EF] text-xs font-semibold text-[#24130F] flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#704638]" />
                        <span>Upload your greeting (JPG, PNG, PDF)</span>
                      </button>
                    ) : (
                      <div className="flex items-center justify-between gap-2 bg-[#FFF8EF] rounded-xl p-2 border border-[#C6A16B]/40">
                        <div className="flex items-center gap-2 min-w-0">
                          {greetingFile.previewUrl && greetingFile.type?.startsWith('image/') ? (
                            <img
                              src={greetingFile.previewUrl}
                              alt="Greeting preview"
                              className="w-9 h-9 rounded-lg object-cover shrink-0"
                            />
                          ) : (
                            <FileText className="w-5 h-5 text-[#704638] shrink-0" />
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#24130F] truncate">
                              {greetingFile.name}
                            </p>
                            <p className="text-[10px] font-semibold flex items-center gap-1 text-emerald-700">
                              <CheckCircle2 className="w-3 h-3 shrink-0" />
                              <span>
                                {greetingFile.cloudUploaded
                                  ? 'Uploaded & Verified'
                                  : 'Attached • Uploads at checkout'}
                              </span>
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setGreetingFile(null);
                            showToast('Uploaded greeting removed', 'info');
                          }}
                          className="px-2.5 py-1 rounded-full bg-white border border-[#704638]/20 text-[11px] font-semibold text-[#704638] hover:text-[#24130F] cursor-pointer shrink-0"
                        >
                          Remove Uploaded Greeting
                        </button>
                      </div>
                    )}
                  </>
                )}

                {!greetingFile && greetingUploadPct === null && (
                  <>
                    {!templateConfig.selectedTemplateId ? (
                      <div className="space-y-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setExploreInitialTab('templates');
                            setExploreTemplatesOpen(true);
                          }}
                          className="w-full py-2.5 px-3.5 rounded-xl bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#C6A16B]" />
                          <span>Explore template</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setExploreInitialTab('prompts');
                            setExploreTemplatesOpen(true);
                          }}
                          className="w-full py-1.5 px-3 rounded-lg border border-[#C6A16B]/35 bg-[#FFF8EF]/70 hover:bg-[#FFF8EF] text-[#24130F] text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3 text-[#C6A16B]" />
                          <span>AI Prompts (658+ for Gemini / ChatGPT)</span>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2 bg-[#FFF8EF] rounded-xl p-2.5 border border-[#C6A16B]/50">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {templateConfig.compositePreviewUrl && (
                            <img
                              src={templateConfig.compositePreviewUrl}
                              alt={templateConfig.templateTitle}
                              className="w-10 h-14 rounded-lg object-cover border border-[#C6A16B]/40 shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#24130F] truncate">
                              {templateConfig.templateTitle || 'Custom HTML Template'}
                            </p>
                            <p className="text-[10px] font-semibold text-emerald-700 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 shrink-0" />
                              <span>Template Customized ✓</span>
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
                            className="px-2.5 py-1 rounded-full bg-[#24130F] text-[#FFF8EF] text-[11px] font-semibold cursor-pointer"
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
                            className="px-2.5 py-1 rounded-full bg-white border border-[#704638]/20 text-[11px] font-semibold text-[#704638] hover:text-[#24130F] cursor-pointer"
                          >
                            Remove Template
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
              </div>

              {/* Opt-in +₹100 Customize Your Chocolate Box Cover (ALL Products) */}
              <div
                className={`p-3.5 rounded-2xl border transition-all space-y-2.5 ${
                  boxCoverEnabled
                    ? 'bg-white border-[#C6A16B] shadow-xs'
                    : 'bg-white/70 border-[#704638]/20'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setBoxCoverEnabled((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors shrink-0 ${
                        boxCoverEnabled
                          ? 'bg-[#24130F] border-[#24130F] text-[#C6A16B]'
                          : 'bg-[#FFF8EF] border-[#704638]/40'
                      }`}
                    >
                      {boxCoverEnabled && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-[#24130F] flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-[#C6A16B]" />
                        <span>Customize Your Chocolate Box Cover</span>
                      </p>
                      <p className="text-[11px] text-[#704638]">
                        Upload any photo/artwork to print on the gift box lid
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#FFF8EF] border border-[#C6A16B]/50 text-[#24130F] shrink-0">
                    +₹{boxCoverAddonPrice}
                  </span>
                </button>

                {boxCoverEnabled && (
                  <div className="pt-1 space-y-2">
                    <input
                      ref={boxCoverInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      className="hidden"
                      onChange={(e) => handleUpload(e.target.files?.[0], 'boxCover')}
                    />
                    {boxCoverUploadPct !== null ? (
                      <div className="rounded-xl p-3 bg-[#FFF8EF] border border-[#C6A16B]/50 space-y-2">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#24130F]">
                          <span className="flex items-center gap-1.5">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C6A16B]" />
                            <span>Uploading box cover...</span>
                          </span>
                          <span>{boxCoverUploadPct}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-[#704638]/15 overflow-hidden">
                          <div
                            className="h-full bg-[#C6A16B] transition-all duration-200"
                            style={{ width: `${boxCoverUploadPct}%` }}
                          />
                        </div>
                      </div>
                    ) : !boxCoverFile ? (
                      <button
                        type="button"
                        onClick={() => boxCoverInputRef.current?.click()}
                        className="w-full py-2.5 px-3 rounded-xl border border-dashed border-[#24130F]/50 bg-[#FFF8EF] text-xs font-semibold text-[#24130F] flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <ImageIcon className="w-4 h-4 text-[#C6A16B]" />
                        <span>Upload Image for Box Cover Customization</span>
                      </button>
                    ) : (
                      <div className="flex items-center justify-between gap-2 bg-[#FFF8EF] rounded-xl p-2 border border-[#C6A16B]">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={boxCoverFile.previewUrl}
                            alt="Custom Box Cover"
                            className="w-11 h-11 rounded-lg object-cover border border-[#704638]/20 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#24130F] truncate">
                              Box Cover: {boxCoverFile.name}
                            </p>
                            <p className="text-[10px] font-semibold flex items-center gap-1 text-emerald-700">
                              <CheckCircle2 className="w-3 h-3 shrink-0" />
                              <span>
                                {boxCoverFile.cloudUploaded
                                  ? 'Uploaded & Verified'
                                  : 'Attached • Uploads at checkout'}{' '}
                                (+₹{boxCoverAddonPrice})
                              </span>
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: 'Remove Box Cover Image?',
                              message: `Remove uploaded box cover "${boxCoverFile.name}"?`,
                              confirmLabel: 'Remove',
                              cancelLabel: 'Keep',
                              onConfirm: () => {
                                setBoxCoverFile(null);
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
                  </div>
                )}
              </div>

              {modalError && <p className="text-xs font-medium text-red-700">{modalError}</p>}

              {/* Expandable Product Accordions */}
              <div className="rounded-2xl bg-white border border-[#704638]/15 divide-y divide-[#704638]/10 overflow-hidden">
                {/* Accordion 1: Ingredients & Allergens */}
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenAccordion(openAccordion === 'ingredients' ? '' : 'ingredients')
                    }
                    className="w-full px-4 py-3 flex items-center justify-between text-left text-xs font-bold text-[#24130F] cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#C6A16B]" />
                      <span>Ingredients, Allergens &amp; Storage</span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#704638] transition-transform ${
                        openAccordion === 'ingredients' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openAccordion === 'ingredients' && (
                    <div className="px-4 pb-3 space-y-1.5 text-xs text-[#38221D]">
                      <p>
                        <strong>Ingredients:</strong> {selectedProduct.ingredients} (Crafted with
                        Pure Cocoa Butter)
                      </p>
                      <p className="text-[#704638]">
                        <strong>Allergens:</strong> {selectedProduct.allergens} (Contains Dairy;
                        processed in a facility handling Tree Nuts &amp; Soy)
                      </p>
                      <p className="text-[#704638]">
                        <strong>Storage &amp; Shelf Life:</strong> Store in a cool, dry place at{' '}
                        <strong>18°C–22°C</strong> away from direct sunlight. Best before{' '}
                        <strong>6 months</strong> from crafting.
                      </p>
                      {storeSettings?.fssaiNumber && (
                        <p className="text-[11px] font-semibold text-[#24130F]">
                          <strong>FSSAI Reg. No.:</strong> {storeSettings.fssaiNumber}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Accordion 2: Letter Printing Process */}
                <div>
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(openAccordion === 'letter' ? '' : 'letter')}
                    className="w-full px-4 py-3 flex items-center justify-between text-left text-xs font-bold text-[#24130F] cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-[#C6A16B]" />
                      <span>How Your Letter is Printed &amp; Packed</span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#704638] transition-transform ${
                        openAccordion === 'letter' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openAccordion === 'letter' && (
                    <p className="px-4 pb-3 text-xs text-[#38221D] leading-relaxed">
                      Your uploaded letter or photo is printed separately on textured archival ivory card (never on the chocolate itself) and placed inside an envelope sealed with your chocolates and thermal ice-pack wrap.
                    </p>
                  )}
                </div>

                {/* Accordion 3: Verified Ratings & Reviews */}
                <div>
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(openAccordion === 'reviews' ? '' : 'reviews')}
                    className="w-full px-4 py-3 flex items-center justify-between text-left text-xs font-bold text-[#24130F] cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <Star className="w-4 h-4 fill-[#C6A16B] text-[#C6A16B]" />
                      <span>Verified Ratings &amp; Reviews ({reviewsList.length})</span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#704638] transition-transform ${
                        openAccordion === 'reviews' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openAccordion === 'reviews' && (
                    <div className="px-4 pb-4 space-y-3">
                      {/* 5★ to 1★ Distribution */}
                      <div className="space-y-1 bg-[#FFF8EF] p-3 rounded-xl">
                        {ratingBreakdown.map((row) => (
                          <div key={row.star} className="flex items-center gap-2 text-[11px]">
                            <span className="w-6 font-bold text-[#24130F]">{row.star}★</span>
                            <div className="flex-1 h-1.5 rounded-full bg-[#704638]/15 overflow-hidden">
                              <div
                                className="h-full bg-[#C6A16B]"
                                style={{ width: `${row.pct}%` }}
                              />
                            </div>
                            <span className="w-6 text-right text-[#704638]">{row.count}</span>
                          </div>
                        ))}
                      </div>

                      {/* Reviews List */}
                      {reviewsList.length === 0 ? (
                        <p className="text-xs text-[#704638] bg-[#FFF8EF]/70 rounded-xl p-3 border border-[#704638]/10">
                          No verified delivery reviews yet. Customers can review this item in{' '}
                          <strong>My Orders</strong> once delivered (+15 Bonus Points).
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                          {reviewsList.map((rev) => (
                            <div
                              key={rev.id}
                              className="p-2.5 rounded-xl bg-[#FFF8EF]/70 border border-[#704638]/10 text-xs"
                            >
                              <div className="flex items-center justify-between font-semibold text-[#24130F]">
                                <span className="flex flex-wrap items-center gap-1.5">
                                  <span>
                                    {rev.author} • {rev.rating}★
                                  </span>
                                  {rev.city && (
                                    <span className="px-2 py-0.5 rounded-full bg-white border border-[#C6A16B]/40 text-[10px] font-semibold text-[#704638]">
                                      {rev.city}
                                    </span>
                                  )}
                                  {rev.isVerified && (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                                      ✓ Verified Delivery
                                    </span>
                                  )}
                                </span>
                                <span className="text-[10px] text-[#704638] font-normal">
                                  {rev.date}
                                </span>
                              </div>
                              <p className="text-[#38221D] mt-1">{rev.comment}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      <p className="text-[11px] text-[#704638] pt-1 border-t border-[#704638]/10">
                        Only customers with a <strong>Delivered</strong> order can submit a verified
                        review inside <strong>My Orders</strong> (+15 Bonus Points).
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Footer CTAs */}
        <div className="px-4 sm:px-6 py-4 bg-white border-t border-[#704638]/15 flex flex-col sm:flex-row gap-2.5">
          {selectedProduct.canEngraveChocolate && (
            <button
              type="button"
              onClick={handleOpenStudio}
              className="flex-1 py-3 px-4 rounded-xl bg-[#C6A16B] hover:bg-[#b58f58] text-[#24130F] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <PenTool className="w-4 h-4" />
              <span>Customize Engraving</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => handleAddToCart({ goToCart: false })}
            className="flex-1 py-3 px-4 rounded-xl bg-[#FFF8EF] border border-[#24130F] hover:bg-[#F6EBDC] text-[#24130F] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-[#704638]" />
            <span>Add to Cart • ₹{finalUnitPrice}</span>
          </button>
          <button
            type="button"
            onClick={() => handleAddToCart({ goToCart: true })}
            className="flex-1 py-3 px-4 rounded-xl bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Buy Now • ₹{finalUnitPrice}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
