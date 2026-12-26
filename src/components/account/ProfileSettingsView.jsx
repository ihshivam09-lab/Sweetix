import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  CreditCard,
  Edit3,
  KeyRound,
  MapPin,
  Plus,
  Shield,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSweetix } from '../../context/SweetixContext';
import { readDeliveryCookie } from '../../utils/deliveryCookie';
import GoogleMapAddressPicker from '../GoogleMapAddressPicker';
import ChocolateGlassCalendar from '../ui/ChocolateGlassCalendar';
import WhatsAppOtpVerify from '../ui/WhatsAppOtpVerify';

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="w-full py-3 flex items-center justify-between gap-4 text-left cursor-pointer"
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[#24130F]">{label}</p>
        <p className="text-xs text-[#704638] mt-0.5">{description}</p>
      </div>
      <span
        role="switch"
        aria-checked={checked}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-[#24130F]' : 'bg-[#704638]/25'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-[#C6A16B] shadow-xs transition-transform mt-0.5 ${
            checked ? 'translate-x-5.5 bg-[#C6A16B]' : 'translate-x-0.5 bg-white'
          }`}
        />
      </span>
    </button>
  );
}

export default function ProfileSettingsView() {
  const {
    user,
    setUser,
    sessionUser,
    customerProfile,
    addresses,
    addAddress,
    setDefaultAddress,
    deleteAddress,
    mapsAvailable,
    saveContactAndLocation,
    saveProfileToDb,
    updatePassword,
    addUpiId,
    removeUpiId,
    requestConfirm,
    deleteUserAccount,
  } = useSweetix();
  const [upiInput, setUpiInput] = useState('');
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [pwError, setPwError] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [bookForm, setBookForm] = useState({
    label: 'Gift Recipient',
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  const [editingAddress, setEditingAddress] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [addressError, setAddressError] = useState('');
  const [addressForm, setAddressForm] = useState({
    name: '',
    phone: '',
    houseNo: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    latitude: null,
    longitude: null,
    formattedMapAddress: '',
  });

  const emailCookie = sessionUser?.email ? readDeliveryCookie(sessionUser.email) : null;
  const primaryAddress = addresses.find((a) => a.isDefault) || addresses[0] || null;
  const currentSavedAddress = customerProfile?.phone_number
    ? {
        full_name: customerProfile.full_name || user.name || '',
        phone_number: customerProfile.phone_number,
        delivery_address:
          customerProfile.delivery_address || customerProfile.location_address || '',
        city: customerProfile.city || '',
        state: customerProfile.state || '',
        pincode: customerProfile.pincode || '',
        latitude: customerProfile.detected_latitude ?? customerProfile.latitude ?? null,
        longitude: customerProfile.detected_longitude ?? customerProfile.longitude ?? null,
      }
    : emailCookie;

  useEffect(() => {
    if (!editingAddress) return;
    setAddressForm({
      name: currentSavedAddress?.full_name || user.name || '',
      phone: String(currentSavedAddress?.phone_number || user.phone || '')
        .replace(/\D/g, '')
        .slice(-10),
      houseNo: primaryAddress?.houseNo || primaryAddress?.addressLine2 || '',
      street:
        primaryAddress?.street ||
        primaryAddress?.addressLine1 ||
        currentSavedAddress?.delivery_address ||
        '',
      city: currentSavedAddress?.city || primaryAddress?.city || '',
      state: currentSavedAddress?.state || primaryAddress?.state || '',
      pincode: currentSavedAddress?.pincode || primaryAddress?.pincode || '',
      latitude:
        typeof currentSavedAddress?.latitude === 'number'
          ? currentSavedAddress.latitude
          : primaryAddress?.latitude ?? null,
      longitude:
        typeof currentSavedAddress?.longitude === 'number'
          ? currentSavedAddress.longitude
          : primaryAddress?.longitude ?? null,
      formattedMapAddress:
        primaryAddress?.formattedMapAddress || currentSavedAddress?.delivery_address || '',
    });
    setAddressError('');
  }, [editingAddress]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setAddressError('');
    setSavingAddress(true);
    const res = await saveContactAndLocation({
      name: addressForm.name,
      phone: addressForm.phone,
      address: {
        label: 'Home',
        houseNo: addressForm.houseNo,
        street: addressForm.street,
        addressLine1: addressForm.street,
        addressLine2: addressForm.houseNo,
        city: addressForm.city,
        state: addressForm.state,
        pincode: addressForm.pincode,
        latitude: addressForm.latitude,
        longitude: addressForm.longitude,
        formattedMapAddress: addressForm.formattedMapAddress,
      },
    });
    setSavingAddress(false);
    if (!res?.ok) {
      setAddressError(res?.message || 'Please enter a valid +91 mobile and delivery address.');
      return;
    }
    setEditingAddress(false);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const cleanHandle = user.username?.trim()
      ? user.username.trim().startsWith('@')
        ? user.username.trim()
        : `@${user.username.trim()}`
      : '@sweetix_lover';
    await saveProfileToDb({ ...user, username: cleanHandle });
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError('');
    if (!pwForm.current || pwForm.next.length < 6) {
      setPwError('New password must be at least 6 characters.');
      return;
    }
    if (pwForm.next !== pwForm.confirm) {
      setPwError('Passwords do not match.');
      return;
    }
    const ok = await updatePassword(pwForm.next);
    if (ok) {
      setPwForm({ current: '', next: '', confirm: '' });
      setPwModalOpen(false);
    }
  };

  return (
    <div className="space-y-6 w-full min-w-0">
      <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-[#24130F]">
        Edit Profile &amp; Settings
      </h2>

      {/* Personal Information */}
      <form
        onSubmit={handleProfileSave}
        className="w-full min-w-0 liquid-glass-card p-4 sm:p-6 space-y-4 overflow-hidden"
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#704638]">
          <UserCheck className="w-4 h-4 text-[#C6A16B]" />
          <span>Personal Information</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 min-w-0">
          <div className="min-w-0">
            <label className="block text-xs font-bold text-[#704638] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={user.name || ''}
              onChange={(e) => setUser((p) => ({ ...p, name: e.target.value }))}
              className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
            />
          </div>

          <div className="min-w-0">
            <label className="block text-xs font-bold text-[#704638] mb-1">
              Username (Synced with Leaderboard)
            </label>
            <input
              type="text"
              required
              value={user.username || '@sweetix_lover'}
              onChange={(e) => setUser((p) => ({ ...p, username: e.target.value }))}
              className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
            />
          </div>

          <div className="min-w-0">
            <label className="block text-xs font-bold text-[#704638] mb-1">Email</label>
            <input
              type="email"
              required
              value={user.email || ''}
              onChange={(e) => setUser((p) => ({ ...p, email: e.target.value }))}
              className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
            />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
              <label className="block text-xs font-bold text-[#704638]">Mobile Number</label>
              {user.phoneVerified && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" />
                  ✓ WhatsApp Verified
                </span>
              )}
            </div>
            <input
              type="tel"
              maxLength={14}
              value={user.phone || ''}
              onChange={(e) =>
                setUser((p) => ({ ...p, phone: e.target.value, phoneVerified: false }))
              }
              className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
            />
            <WhatsAppOtpVerify
              phone={user.phone || ''}
              verified={Boolean(user.phoneVerified)}
              onVerified={() => setUser((p) => ({ ...p, phoneVerified: true }))}
            />
          </div>

          <div className="min-w-0">
            <label className="block text-xs font-bold text-[#704638] mb-1.5">Gender</label>
            <div className="flex flex-wrap gap-2">
              {['Prefer not to say', 'Female', 'Male', 'Other'].map((g) => {
                const active = (user.gender || 'Prefer not to say') === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setUser((p) => ({ ...p, gender: g }))}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs cursor-pointer ${
                      active ? 'liquid-glass-pill-active' : 'liquid-glass-pill font-semibold'
                    }`}
                  >
                    {active && (
                      <span className="w-4 h-4 rounded-full bg-[#C8963E] text-[#1C120D] inline-flex items-center justify-center text-[10px] font-bold shrink-0">
                        ✓
                      </span>
                    )}
                    <span>{g}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="min-w-0">
            <label className="block text-xs font-bold text-[#704638] mb-1.5">
              Birthday / Anniversary Reminder
            </label>
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap gap-2">
                {['Birthday', 'Anniversary'].map((lbl) => {
                  const active = (user.specialDateLabel || 'Birthday') === lbl;
                  return (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setUser((p) => ({ ...p, specialDateLabel: lbl }))}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs cursor-pointer ${
                        active ? 'liquid-glass-pill-active' : 'liquid-glass-pill font-semibold'
                      }`}
                    >
                      {active && (
                        <span className="w-4 h-4 rounded-full bg-[#C8963E] text-[#1C120D] inline-flex items-center justify-center text-[10px] font-bold shrink-0">
                          ✓
                        </span>
                      )}
                      <span>{lbl}</span>
                    </button>
                  );
                })}
              </div>
              <div className="w-full min-w-0">
                <ChocolateGlassCalendar
                  minDate="1920-01-01"
                  value={user.specialDate || ''}
                  onChange={(val) => setUser((p) => ({ ...p, specialDate: val }))}
                  placeholder="Select Birthday / Anniversary"
                />
              </div>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-sm font-semibold cursor-pointer"
        >
          Save Profile Changes
        </button>
      </form>

      {/* Saved Delivery Address (Only Place to Edit After First Order) */}
      <div className="w-full min-w-0 liquid-glass-card p-5 sm:p-6 space-y-4 overflow-hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#704638]">
            <MapPin className="w-4 h-4 text-[#C6A16B]" />
            <span>Saved Delivery Address</span>
          </div>
          {!editingAddress && (
            <button
              type="button"
              onClick={() => setEditingAddress(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#24130F] text-[#FFF8EF] text-xs font-semibold cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-[#C6A16B]" />
              <span>{currentSavedAddress ? 'Edit Address' : 'Add Address'}</span>
            </button>
          )}
        </div>

        {!editingAddress ? (
          currentSavedAddress?.delivery_address ? (
            <div className="p-4 liquid-glass-card space-y-1 text-xs sm:text-sm">
              <p className="font-bold text-[#24130F]">
                {currentSavedAddress.full_name} • {currentSavedAddress.phone_number}
              </p>
              <p className="text-[#38221D]">
                {currentSavedAddress.delivery_address}
                {currentSavedAddress.city ? `, ${currentSavedAddress.city}` : ''}
                {currentSavedAddress.state ? `, ${currentSavedAddress.state}` : ''}
                {currentSavedAddress.pincode ? ` - ${currentSavedAddress.pincode}` : ''}
              </p>
              <p className="text-[11px] text-[#704638] pt-1">
                Used automatically at Checkout for your email ({user.email}).
              </p>
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-[#704638]">
              No delivery address saved yet for this email. Add it here or during your first checkout.
            </p>
          )
        ) : (
          <form onSubmit={handleSaveAddress} className="space-y-3 p-4 liquid-glass-card">
            <GoogleMapAddressPicker
              mapsAvailable={mapsAvailable}
              latitude={addressForm.latitude}
              longitude={addressForm.longitude}
              formattedMapAddress={addressForm.formattedMapAddress}
              compact
              onLocationChange={(loc) =>
                setAddressForm((p) => ({
                  ...p,
                  latitude: typeof loc.latitude === 'number' ? loc.latitude : p.latitude,
                  longitude: typeof loc.longitude === 'number' ? loc.longitude : p.longitude,
                  formattedMapAddress:
                    loc.formattedMapAddress !== undefined
                      ? loc.formattedMapAddress
                      : p.formattedMapAddress,
                  street: loc.street || p.street,
                  city: loc.city || p.city,
                  state: loc.state || p.state,
                  pincode: loc.pincode || p.pincode,
                }))
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
              <input
                type="text"
                required
                placeholder="Full Name *"
                value={addressForm.name}
                onChange={(e) => setAddressForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
              />
              <input
                type="tel"
                inputMode="numeric"
                required
                maxLength={10}
                placeholder="10-Digit +91 Mobile *"
                value={addressForm.phone}
                onChange={(e) =>
                  setAddressForm((p) => ({
                    ...p,
                    phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                  }))
                }
                className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
              <input
                type="text"
                required
                placeholder="House / Flat No. *"
                value={addressForm.houseNo}
                onChange={(e) => setAddressForm((p) => ({ ...p, houseNo: e.target.value }))}
                className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="Street / Area / Landmark *"
                value={addressForm.street}
                onChange={(e) => setAddressForm((p) => ({ ...p, street: e.target.value }))}
                className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 min-w-0">
              <input
                type="text"
                required
                placeholder="City *"
                value={addressForm.city}
                onChange={(e) => setAddressForm((p) => ({ ...p, city: e.target.value }))}
                className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
              />
              <input
                type="text"
                placeholder="State"
                value={addressForm.state}
                onChange={(e) => setAddressForm((p) => ({ ...p, state: e.target.value }))}
                className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
              />
              <input
                type="text"
                inputMode="numeric"
                required
                maxLength={6}
                placeholder="6-Digit Pincode *"
                value={addressForm.pincode}
                onChange={(e) =>
                  setAddressForm((p) => ({
                    ...p,
                    pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                  }))
                }
                className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
              />
            </div>

            {addressError && (
              <p className="text-xs font-semibold text-red-700">{addressError}</p>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={savingAddress}
                className="px-5 py-2.5 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {savingAddress ? 'Saving...' : 'Save Delivery Address'}
              </button>
              <button
                type="button"
                disabled={savingAddress}
                onClick={() => setEditingAddress(false)}
                className="px-4 py-2.5 rounded-full border border-[#704638]/25 text-[#24130F] text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Notification Preferences */}
      <div className="w-full min-w-0 liquid-glass-card p-5 sm:p-6 divide-y divide-[#704638]/10">
        <div className="pb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#704638]">
          <Bell className="w-4 h-4 text-[#C6A16B]" />
          <span>Notification Preferences</span>
        </div>

        <ToggleRow
          label="WhatsApp Order & Delivery Updates"
          description="Live courier & temperature-safe dispatch alerts on WhatsApp"
          checked={Boolean(user.notifications?.whatsappUpdates)}
          onChange={(val) => {
            saveProfileToDb({
              ...user,
              notifications: { ...user.notifications, whatsappUpdates: val },
            });
          }}
        />
        <ToggleRow
          label="Greeting Print Approval Alerts"
          description="Notify before your separately printed letter is sealed in the box"
          checked={Boolean(user.notifications?.greetingApprovalAlerts)}
          onChange={(val) => {
            saveProfileToDb({
              ...user,
              notifications: { ...user.notifications, greetingApprovalAlerts: val },
            });
          }}
        />
        <ToggleRow
          label="Festive Sale & Coupon Alerts"
          description="Early access to Diwali, Valentine's & New Year hampers"
          checked={Boolean(user.notifications?.festiveSaleAlerts)}
          onChange={(val) => {
            saveProfileToDb({
              ...user,
              notifications: { ...user.notifications, festiveSaleAlerts: val },
            });
          }}
        />
      </div>

      {/* Saved Addresses & Gift Recipients Book */}
      <div className="w-full min-w-0 liquid-glass-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#5C4D44] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#C8963E]" />
              <span>Saved Addresses &amp; Gift Recipients</span>
            </p>
            <p className="text-[11px] text-[#5C4D44] mt-0.5">
              Save Home, Office, or Friend/Loved One addresses for 1-tap auto-fill at Checkout.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBookOpen((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#C8963E] hover:bg-[#B5832E] text-[#1C120D] text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{bookOpen ? 'Close Form' : 'Add Recipient / Address'}</span>
          </button>
        </div>

        {bookOpen && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!bookForm.name.trim() || bookForm.phone.length !== 10 || !bookForm.street.trim()) return;
              const entry = {
                label: bookForm.label,
                name: bookForm.name.trim(),
                phone: bookForm.phone,
                houseNo: bookForm.street.trim(),
                street: bookForm.street.trim(),
                city: bookForm.city.trim(),
                state: bookForm.state.trim(),
                pincode: bookForm.pincode.trim(),
              };
              await addAddress(entry);
              try {
                const prev = JSON.parse(window.localStorage.getItem('sweetix_saved_addresses') || '[]');
                window.localStorage.setItem(
                  'sweetix_saved_addresses',
                  JSON.stringify([{ id: `local-${Date.now()}`, ...entry }, ...(Array.isArray(prev) ? prev : [])])
                );
              } catch {
                // ignore storage errors
              }
              setBookForm({
                label: 'Gift Recipient',
                name: '',
                phone: '',
                street: '',
                city: '',
                state: '',
                pincode: '',
              });
              setBookOpen(false);
            }}
            className="p-4 liquid-glass-card space-y-3"
          >
            <div className="flex flex-wrap gap-2">
              {['Home', 'Office', 'Gift Recipient'].map((tag) => {
                const active = bookForm.label === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setBookForm((f) => ({ ...f, label: tag }))}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs cursor-pointer ${
                      active ? 'liquid-glass-pill-active' : 'liquid-glass-pill font-semibold'
                    }`}
                  >
                    {active && (
                      <span className="w-4 h-4 rounded-full bg-[#C8963E] text-[#1C120D] inline-flex items-center justify-center text-[10px] font-bold shrink-0">
                        ✓
                      </span>
                    )}
                    <span>{tag === 'Gift Recipient' ? 'Gift Recipient (Friend / Loved One)' : tag}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
              <input
                type="text"
                required
                value={bookForm.name}
                onChange={(e) => setBookForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Recipient Full Name *"
                className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-xs sm:text-sm text-[#231914] focus:outline-none"
              />
              <input
                type="tel"
                inputMode="numeric"
                required
                maxLength={10}
                value={bookForm.phone}
                onChange={(e) =>
                  setBookForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                }
                placeholder="10-Digit Mobile *"
                className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-xs sm:text-sm text-[#231914] focus:outline-none"
              />
            </div>

            <input
              type="text"
              required
              value={bookForm.street}
              onChange={(e) => setBookForm((f) => ({ ...f, street: e.target.value }))}
              placeholder="House / Street Address / Landmark *"
              className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-xs sm:text-sm text-[#231914] focus:outline-none"
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 min-w-0">
              <input
                type="text"
                required
                value={bookForm.city}
                onChange={(e) => setBookForm((f) => ({ ...f, city: e.target.value }))}
                placeholder="City *"
                className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-xs sm:text-sm text-[#231914] focus:outline-none"
              />
              <input
                type="text"
                required
                value={bookForm.state}
                onChange={(e) => setBookForm((f) => ({ ...f, state: e.target.value }))}
                placeholder="State *"
                className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-xs sm:text-sm text-[#231914] focus:outline-none"
              />
              <input
                type="text"
                inputMode="numeric"
                required
                maxLength={6}
                value={bookForm.pincode}
                onChange={(e) =>
                  setBookForm((f) => ({ ...f, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) }))
                }
                placeholder="6-Digit PIN *"
                className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-xs sm:text-sm text-[#231914] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#C8963E] hover:bg-[#B5832E] text-[#1C120D] text-xs font-bold cursor-pointer"
            >
              Save to Address Book
            </button>
          </form>
        )}

        {addresses.length > 0 ? (
          <div className="grid sm:grid-cols-2 gap-3">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={`p-3.5 rounded-2xl border text-xs space-y-1.5 ${
                  addr.isDefault
                    ? 'bg-[#FBF8F3] border-[#C8963E]'
                    : 'bg-[#FFFFFF] border-[#E5D9C5]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F3ECE1] border border-[#E5D9C5] text-[10px] font-bold text-[#231914]">
                    {addr.label || 'Home'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {!addr.isDefault ? (
                      <button
                        type="button"
                        onClick={() => setDefaultAddress(addr.id)}
                        className="text-[11px] font-bold text-[#4A1C28] hover:underline cursor-pointer"
                      >
                        Set Default
                      </button>
                    ) : (
                      <span className="text-[10px] font-bold text-emerald-700">✓ Default</span>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteAddress(addr.id)}
                      className="p-1 text-[#5C4D44] hover:text-red-700 cursor-pointer"
                      aria-label="Delete address"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="font-bold text-[#231914]">
                  {addr.name} • {addr.phone}
                </p>
                <p className="text-[#5C4D44]">
                  {addr.houseNo || addr.line1}
                  {addr.street && addr.street !== addr.houseNo ? `, ${addr.street}` : ''}
                  {addr.city ? `, ${addr.city}` : ''}
                  {addr.state ? `, ${addr.state}` : ''}
                  {addr.pincode ? ` - ${addr.pincode}` : ''}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#5C4D44]">No saved addresses yet.</p>
        )}
      </div>

      {/* Security, Saved UPI & Privacy */}
      <div className="w-full min-w-0 liquid-glass-card p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#704638]">
          <Shield className="w-4 h-4 text-[#C6A16B]" />
          <span>Security &amp; Privacy</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 liquid-glass-card">
          <div>
            <p className="text-sm font-bold text-[#24130F]">Account Password</p>
            <p className="text-xs text-[#704638]">
              {user.passwordLastChanged
                ? `Last updated on ${user.passwordLastChanged}`
                : 'Keep your SWEETIX account protected'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPwModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#24130F] text-[#FFF8EF] text-xs font-semibold cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#C6A16B]" />
            <span>Change Password</span>
          </button>
        </div>

        {/* Saved UPI Manager */}
        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[#704638] flex items-center gap-1.5">
            <CreditCard className="w-3.5 h-3.5 text-[#C6A16B]" />
            <span>Saved UPI IDs</span>
          </p>

          <div className="space-y-2">
            {(user.savedUpiIds || []).map((upi) => (
              <div
                key={upi}
                className="flex items-center justify-between px-4 py-2.5 liquid-glass-pill"
              >
                <span className="text-xs sm:text-sm font-semibold text-[#24130F]">{upi}</span>
                <button
                  type="button"
                  onClick={() =>
                    requestConfirm({
                      title: 'Remove UPI ID?',
                      message: `Remove saved UPI ID "${upi}" from your payment methods?`,
                      confirmLabel: 'Remove',
                      cancelLabel: 'Keep',
                      onConfirm: () => removeUpiId(upi),
                    })
                  }
                  className="p-1.5 text-[#704638] hover:text-red-700 cursor-pointer"
                  aria-label={`Remove ${upi}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={upiInput}
              onChange={(e) => setUpiInput(e.target.value)}
              placeholder="Add UPI ID (e.g. yourname@okicici)"
              className="flex-1 min-w-0 px-4 py-2.5 liquid-glass-pill text-xs sm:text-sm focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (addUpiId(upiInput)) setUpiInput('');
              }}
              className="px-4 py-2.5 rounded-full bg-[#C6A16B] text-[#24130F] text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        <div className="border-t border-[#704638]/10 pt-2">
          <ToggleRow
            label="Delete Uploaded Letters After Delivery"
            description="Automatically purge uploaded greeting photos/PDFs once your order is delivered"
            checked={Boolean(user.privacy?.deleteLettersAfterDelivery)}
            onChange={(val) => {
              saveProfileToDb({
                ...user,
                privacy: { ...user.privacy, deleteLettersAfterDelivery: val },
              });
            }}
          />
        </div>
      </div>

      {/* Danger Zone: Delete Account */}
      <div className="bg-red-50/70 rounded-3xl p-5 sm:p-6 border border-red-200 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-red-800">
          <AlertTriangle className="w-4 h-4 text-red-600" />
          <span>Danger Zone: Delete Account</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-[#24130F]">Permanently Delete My SWEETIX Account</p>
            <p className="text-xs text-[#704638]">
              Deletes your personal profile, saved addresses, wishlist, and reward balance, and
              anonymizes your personal contact info on past accounting records.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDeleteConfirmText('');
              setDeleteModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-full bg-red-700 hover:bg-red-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete My Account</span>
          </button>
        </div>
      </div>

      {/* Delete Account Confirmation Modal */}
      {deleteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#24130F]/70 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => !deletingAccount && setDeleteModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-md bg-[#FFF8EF] rounded-t-3xl sm:rounded-3xl border border-red-300 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-red-900 text-white flex items-center justify-between">
              <h3 className="font-luxury text-lg font-bold flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-300" />
                <span>Confirm Account Deletion</span>
              </h3>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setDeleteModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
                aria-label="Close delete account confirmation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs sm:text-sm text-[#38221D] leading-relaxed">
                This action is permanent and cannot be undone. All saved addresses, designs,
                coupons, and reward points will be permanently deleted. Type{' '}
                <strong className="font-mono text-red-700">DELETE</strong> below to confirm.
              </p>

              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="Type DELETE to confirm"
                className="w-full px-4 py-2.5 liquid-glass-pill text-sm font-mono text-[#24130F] focus:outline-none"
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={deletingAccount}
                  onClick={() => setDeleteModalOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-[#704638]/25 bg-white text-xs sm:text-sm font-semibold text-[#24130F] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleteConfirmText !== 'DELETE' || deletingAccount}
                  onClick={async () => {
                    if (deleteConfirmText !== 'DELETE' || deletingAccount) return;
                    setDeletingAccount(true);
                    const res = await deleteUserAccount();
                    setDeletingAccount(false);
                    if (res.ok) setDeleteModalOpen(false);
                  }}
                  className="flex-1 py-2.5 rounded-full bg-red-700 hover:bg-red-800 disabled:bg-red-200 disabled:text-red-500 text-white text-xs sm:text-sm font-bold cursor-pointer disabled:cursor-not-allowed"
                >
                  {deletingAccount ? 'Deleting...' : 'Permanently Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {pwModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#24130F]/60 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setPwModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-md bg-[#FFF8EF] rounded-t-3xl sm:rounded-3xl border border-[#C6A16B]/40 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-white border-b border-[#704638]/15 flex items-center justify-between">
              <h3 className="font-luxury text-lg font-bold text-[#24130F]">Change Password</h3>
              <button
                type="button"
                onClick={() => setPwModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#FFF8EF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handlePasswordChange} className="p-5 space-y-3">
              <input
                type="password"
                placeholder="Current Password"
                value={pwForm.current}
                onChange={(e) => setPwForm((p) => ({ ...p, current: e.target.value }))}
                className="w-full px-4 py-2.5 liquid-glass-pill text-sm focus:outline-none"
              />
              <input
                type="password"
                placeholder="New Password (min 6 chars)"
                value={pwForm.next}
                onChange={(e) => setPwForm((p) => ({ ...p, next: e.target.value }))}
                className="w-full px-4 py-2.5 liquid-glass-pill text-sm focus:outline-none"
              />
              <input
                type="password"
                placeholder="Confirm New Password"
                value={pwForm.confirm}
                onChange={(e) => setPwForm((p) => ({ ...p, confirm: e.target.value }))}
                className="w-full px-4 py-2.5 liquid-glass-pill text-sm focus:outline-none"
              />
              {pwError && <p className="text-xs text-red-700 font-medium">{pwError}</p>}
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#24130F] text-[#FFF8EF] text-sm font-semibold cursor-pointer"
              >
                Update Password
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
