import { ArrowLeft, LogOut, MapPin, Smartphone, Sparkles, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSweetix } from '../context/SweetixContext';
import WhatsAppOtpVerify from './ui/WhatsAppOtpVerify';

export default function ContactLocationModal() {
  const {
    contactModalOpen,
    closeContactModal,
    saveContactAndLocation,
    signOutUser,
    hasCompleteCustomerProfile,
    user,
    addresses,
  } = useSweetix();

  const [name, setName] = useState(user.name || '');
  const [phone, setPhone] = useState((user.phone || '').replace(/\D/g, '').slice(-10));
  const [phoneVerified, setPhoneVerified] = useState(Boolean(user.phoneVerified));
  const [label, setLabel] = useState('Home');
  const [houseNo, setHouseNo] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [formattedMapAddress, setFormattedMapAddress] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const hydratedOnOpenRef = useRef(false);

  useEffect(() => {
    if (!contactModalOpen) {
      hydratedOnOpenRef.current = false;
      return;
    }
    if (hydratedOnOpenRef.current) return;
    hydratedOnOpenRef.current = true;
    const primary = addresses.find((a) => a.isDefault) || addresses[0];
    setName(user.name && user.name !== 'Sweetix Lover' ? user.name : '');
    setPhone((user.phone || primary?.phone || '').replace(/\D/g, '').slice(-10));
    if (primary) {
      setLabel(primary.label || 'Home');
      setHouseNo(primary.houseNo || primary.addressLine2 || '');
      setStreet(primary.street || primary.addressLine1 || '');
      setCity(primary.city || '');
      setStateName(primary.state || '');
      setPincode(primary.pincode || '');
      setLatitude(typeof primary.latitude === 'number' ? primary.latitude : null);
      setLongitude(typeof primary.longitude === 'number' ? primary.longitude : null);
      setFormattedMapAddress(primary.formattedMapAddress || '');
    }
    setError('');
  }, [contactModalOpen, user.name, user.phone, addresses]);

  if (!contactModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!phoneVerified) {
      setError('Please verify your +91 mobile number via WhatsApp OTP before continuing.');
      return;
    }
    setSaving(true);
    const res = await saveContactAndLocation({
      name,
      phone,
      phoneVerified: true,
      address: {
        label,
        houseNo,
        street,
        addressLine1: street,
        addressLine2: houseNo,
        city,
        state: stateName,
        pincode,
        latitude,
        longitude,
        formattedMapAddress,
      },
    });
    setSaving(false);
    if (!res.ok) {
      setError(res.message || 'Please check your mobile number and delivery details.');
    }
  };

  return (
    <div className="min-h-[75vh] pb-12 max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        {hasCompleteCustomerProfile ? (
          <button
            type="button"
            onClick={closeContactModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#704638]/20 text-[#24130F] hover:border-[#C6A16B] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#704638]" />
            <span>Back</span>
          </button>
        ) : (
          <span className="text-xs font-bold uppercase tracking-wider text-[#704638]">
            Required One-Time Setup
          </span>
        )}
        <button
          type="button"
          onClick={signOutUser}
          className="px-3.5 py-2 rounded-full bg-white border border-[#704638]/20 hover:border-[#C6A16B] text-xs font-semibold text-[#24130F] inline-flex items-center gap-1.5 cursor-pointer"
          title="Sign out"
        >
          <LogOut className="w-3.5 h-3.5 text-[#704638]" />
          <span>Sign Out</span>
        </button>
      </div>

      <section
        className="w-full liquid-glass-card overflow-hidden flex flex-col"
        aria-labelledby="sweetix-contact-location-title"
      >
        <div className="px-5 sm:px-6 py-4 bg-[#24130F] text-[#FFF8EF]">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A16B] font-bold flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span>One-Time Delivery Setup</span>
          </p>
          <h1
            id="sweetix-contact-location-title"
            className="font-luxury text-xl sm:text-2xl font-bold mt-0.5"
          >
            Set Up Your Delivery Details
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          <p className="text-xs text-[#704638] leading-relaxed">
            Add your active +91 mobile number and delivery address once for this email. You won&apos;t
            be asked again during checkout — update anytime in{' '}
            <strong className="text-[#24130F]">Profile → Settings</strong>.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            <div className="relative min-w-0">
              <User className="w-4 h-4 text-[#704638] absolute left-4 top-1/2 -translate-y-1/2 z-10" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name *"
                className="w-full min-w-0 pl-11 pr-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center liquid-glass-pill overflow-hidden">
                <span className="pl-3.5 pr-2.5 py-2.5 border-r border-[#C8963E]/30 text-xs font-bold text-[#24130F] inline-flex items-center gap-1 shrink-0">
                  <Smartphone className="w-3.5 h-3.5 text-[#704638]" />
                  +91
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  maxLength={10}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                    setPhoneVerified(false);
                  }}
                  placeholder="10-Digit Mobile *"
                  className="w-full min-w-0 px-3 py-2.5 text-sm text-[#24130F] bg-transparent outline-none"
                />
              </div>
              <WhatsAppOtpVerify
                phone={phone}
                verified={phoneVerified}
                autoSendOnTenDigits
                onVerified={() => setPhoneVerified(true)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#704638] mb-1.5">Address Type</label>
            <div className="flex flex-wrap gap-2">
              {['Home', 'Work', 'Gift Recipient'].map((type) => {
                const active = label === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setLabel(type)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs cursor-pointer ${
                      active ? 'liquid-glass-pill-active' : 'liquid-glass-pill font-semibold'
                    }`}
                  >
                    {active && (
                      <span className="w-4 h-4 rounded-full bg-[#C8963E] text-[#1C120D] inline-flex items-center justify-center text-[10px] font-bold shrink-0">
                        ✓
                      </span>
                    )}
                    <span>{type}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            <input
              type="text"
              required
              value={houseNo}
              onChange={(e) => setHouseNo(e.target.value)}
              placeholder="House / Flat No. & Floor *"
              className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
            />
            <input
              type="text"
              inputMode="numeric"
              required
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="6-Digit Pincode *"
              className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
            />
          </div>

          <input
            type="text"
            required
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            placeholder="Street / Area / Landmark *"
            className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City *"
              className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
            />
            <input
              type="text"
              required
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              placeholder="State *"
              className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl p-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving || !phoneVerified}
            className="w-full py-3 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-sm font-bold inline-flex items-center justify-center gap-1.5 shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <MapPin className="w-4 h-4 text-[#C6A16B]" />
            <span>
              {saving
                ? 'Saving Details...'
                : !phoneVerified
                  ? 'Verify WhatsApp OTP to Continue'
                  : 'Save Delivery Details & Continue'}
            </span>
          </button>
        </form>
      </section>
    </div>
  );
}
