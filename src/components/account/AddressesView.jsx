import { Edit2, MapPin, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useSweetix } from '../../context/SweetixContext';
import GoogleMapAddressPicker from '../GoogleMapAddressPicker';

const ADDRESS_TYPES = ['Home', 'Work', 'Gift Recipient'];

const EMPTY_FORM = {
  label: 'Home',
  name: '',
  phone: '',
  pincode: '',
  houseNo: '',
  street: '',
  city: '',
  state: '',
  latitude: null,
  longitude: null,
  formattedMapAddress: '',
  isDefault: false,
};

export default function AddressesView() {
  const {
    addresses,
    addAddress,
    updateAddress,
    setDefaultAddress,
    deleteAddress,
    user,
    requestConfirm,
    mapsAvailable,
  } = useSweetix();

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_FORM, name: user.name || '', phone: user.phone || '' });
  const [formError, setFormError] = useState('');

  const openNew = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      name: user.name || '',
      phone: user.phone || '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (addr) => {
    setEditingId(addr.id);
    setForm({
      label: addr.label || 'Home',
      name: addr.name || '',
      phone: addr.phone || '',
      pincode: addr.pincode || '',
      houseNo: addr.houseNo || addr.line1 || '',
      street: addr.street || '',
      city: addr.city || '',
      state: addr.state || '',
      latitude: typeof addr.latitude === 'number' ? addr.latitude : null,
      longitude: typeof addr.longitude === 'number' ? addr.longitude : null,
      formattedMapAddress: addr.formattedMapAddress || '',
      isDefault: Boolean(addr.isDefault),
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    if (!/^\d{10}$/.test(form.phone.replace(/\D/g, '').slice(-10))) {
      setFormError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (!/^\d{6}$/.test(form.pincode.trim())) {
      setFormError('Enter a valid 6-digit Indian pincode.');
      return;
    }
    const payload = {
      ...form,
      phone: form.phone.replace(/\D/g, '').slice(-10),
      addressLine1: form.street,
      addressLine2: form.houseNo,
      line1: `${form.houseNo}, ${form.street}`.replace(/^,\s*|,\s*$/g, ''),
    };
    if (editingId) {
      updateAddress(editingId, payload);
    } else {
      addAddress(payload);
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-[#24130F]">
            Saved Addresses
          </h2>
          <p className="text-xs sm:text-sm text-[#704638]">
            Manage home, work, and gift recipient addresses for quick checkout
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-xs sm:text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#C6A16B]" />
          <span>Add a New Address</span>
        </button>
      </div>

      {/* Address Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
        {addresses.map((addr) => (
          <div
            key={addr.id}
            className={`liquid-glass-card p-4 sm:p-5 transition-all flex flex-col justify-between gap-3 min-w-0 ${
              addr.isDefault ? 'ring-1 ring-[#C6A16B]' : ''
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-[#FFF8EF] border border-[#704638]/20 text-[10px] font-bold uppercase tracking-wider text-[#24130F]">
                    {addr.label}
                  </span>
                  {addr.isDefault && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#C6A16B]/25 text-[#24130F] text-[10px] font-bold">
                      Default
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(addr)}
                    className="p-1.5 rounded-lg text-[#704638] hover:text-[#24130F] hover:bg-[#FFF8EF] cursor-pointer"
                    aria-label={`Edit ${addr.label}`}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {addresses.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        requestConfirm({
                          title: 'Delete Address?',
                          message: `Remove "${addr.label}" (${addr.line1}) from saved addresses?`,
                          confirmLabel: 'Delete',
                          cancelLabel: 'Keep',
                          onConfirm: () => deleteAddress(addr.id),
                        })
                      }
                      className="p-1.5 rounded-lg text-[#704638]/75 hover:text-red-700 hover:bg-[#FFF8EF] cursor-pointer"
                      aria-label={`Delete ${addr.label}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="text-xs sm:text-sm space-y-0.5">
                <p className="font-bold text-[#24130F]">
                  {addr.name} • <span className="font-semibold text-[#704638]">{addr.phone}</span>
                </p>
                <p className="text-[#38221D]">
                  {addr.houseNo ? `${addr.houseNo}${addr.street ? `, ${addr.street}` : ''}` : addr.line1}
                </p>
                <p className="text-[#704638]">
                  {addr.city}
                  {addr.state ? `, ${addr.state}` : ''} {addr.pincode ? `- ${addr.pincode}` : ''}
                </p>
                {addr.googleMapsUrl && (
                  <a
                    href={addr.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#704638] hover:text-[#24130F] underline pt-0.5"
                  >
                    <MapPin className="w-3 h-3 text-[#C6A16B]" />
                    <span>Pinned on Google Maps →</span>
                  </a>
                )}
              </div>
            </div>

            {!addr.isDefault && (
              <button
                type="button"
                onClick={() => setDefaultAddress(addr.id)}
                className="self-start inline-flex items-center gap-1.5 text-xs font-semibold text-[#704638] hover:text-[#24130F] cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-[#C6A16B]" />
                <span>Set as Default</span>
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Add / Edit Address Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#24130F]/60 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setFormOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg bg-[#FFF8EF] rounded-t-3xl sm:rounded-3xl border border-[#C6A16B]/40 shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-white border-b border-[#704638]/15 flex items-center justify-between">
              <h3 className="font-luxury text-lg font-bold text-[#24130F]">
                {editingId ? 'Edit Address' : 'Add a New Address'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#FFF8EF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#704638] mb-1.5">Address Type</label>
                <div className="flex flex-wrap gap-2">
                  {ADDRESS_TYPES.map((type) => {
                    const active = form.label === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, label: type }))}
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

              <GoogleMapAddressPicker
                mapsAvailable={mapsAvailable}
                latitude={form.latitude}
                longitude={form.longitude}
                formattedMapAddress={form.formattedMapAddress}
                compact
                onLocationChange={(loc) =>
                  setForm((prev) => ({
                    ...prev,
                    latitude: typeof loc.latitude === 'number' ? loc.latitude : prev.latitude,
                    longitude: typeof loc.longitude === 'number' ? loc.longitude : prev.longitude,
                    formattedMapAddress:
                      loc.formattedMapAddress !== undefined
                        ? loc.formattedMapAddress
                        : prev.formattedMapAddress,
                    street: loc.street || prev.street,
                    city: loc.city || prev.city,
                    state: loc.state || prev.state,
                    pincode: loc.pincode || prev.pincode,
                  }))
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="10-Digit Phone *"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="6-Digit Pincode *"
                  value={form.pincode}
                  onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))}
                  className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="House / Flat No. *"
                  value={form.houseNo}
                  onChange={(e) => setForm((p) => ({ ...p, houseNo: e.target.value }))}
                  className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm focus:outline-none"
                />
              </div>

              <input
                type="text"
                required
                placeholder="Street / Area / Landmark *"
                value={form.street}
                onChange={(e) => setForm((p) => ({ ...p, street: e.target.value }))}
                className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm focus:outline-none"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                <input
                  type="text"
                  required
                  placeholder="City *"
                  value={form.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                  className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="State *"
                  value={form.state}
                  onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                  className="w-full min-w-0 px-4 py-2.5 liquid-glass-pill text-sm focus:outline-none"
                />
              </div>

              {formError && <p className="text-xs font-medium text-red-700">{formError}</p>}

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#24130F] text-[#FFF8EF] text-sm font-semibold cursor-pointer"
              >
                {editingId ? 'Update Address' : 'Save Address'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
