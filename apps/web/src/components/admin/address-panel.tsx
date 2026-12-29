'use client';
import { useEffect, useState } from 'react';
import { Button, Input, Select } from '../ui/controls';
import { AddressMapDialog } from './address-map-dialog';
import styles from './address.module.css';

type Unit = { code: string; name: string; type: string };
type Address = {
  id?: string;
  isDefault?: boolean;
  provinceName?: string;
  wardName?: string;
  recipientName?: string;
  recipientPhone?: string;
  country: string;
  provinceCode: string;
  wardCode: string;
  streetAddress: string;
  latitude: number | null;
  longitude: number | null;
  locationExpiresAt?: string | null;
};
const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
const empty: Address = {
  country: 'VN',
  provinceCode: '',
  wardCode: '',
  streetAddress: '',
  latitude: null,
  longitude: null,
};
async function request(path: string, init?: RequestInit) {
  const response = await fetch(`${base}/${path.startsWith('users/') ? path : `profile/${path}`}`, {
    credentials: 'include',
    cache: 'no-store',
    ...init,
  });
  if (!response.ok) throw new Error('Request failed');
  return response.json();
}
export function AddressPanel({
  vi,
  account,
  userId,
  readOnly = false,
  onEditingChange,
}: {
  vi: boolean;
  account: { displayName: string; phone: string | null };
  userId?: string;
  readOnly?: boolean;
  onEditingChange?: (editing: boolean) => void;
}) {
  const addressPath = userId ? `users/${encodeURIComponent(userId)}/addresses` : 'me/addresses';
  const [saved, setSaved] = useState<Address | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [savedCountry, setSavedCountry] = useState('VN');
  const [draft, setDraft] = useState<Address>(empty);
  const [provinces, setProvinces] = useState<Unit[]>([]);
  const [wards, setWards] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingWards, setLoadingWards] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    onEditingChange?.(editing);
    return () => onEditingChange?.(false);
  }, [editing, onEditingChange]);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    Promise.all([
      request(addressPath, { signal: controller.signal }),
      readOnly
        ? Promise.resolve({ units: [] })
        : request('address-units/provinces', { signal: controller.signal }).catch(() => {
            if (!controller.signal.aborted)
              setError(
                vi
                  ? 'Không thể tải danh mục tỉnh. Vui lòng thử lại để chỉnh sửa địa chỉ.'
                  : 'Could not load provinces. Retry to edit addresses.',
              );
            return { units: [] };
          }),
    ])
      .then(([address, units]) => {
        const savedAddress = address.addresses[0] ?? null;
        const country = savedAddress?.country ?? 'VN';
        setAddresses(address.addresses);
        setSavedCountry(country);
        setSaved(savedAddress);
        setDraft(savedAddress ?? { ...empty, country });
        setProvinces(units.units);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError(
            vi
              ? 'Không thể tải địa chỉ hoặc danh mục tỉnh. Vui lòng thử lại.'
              : 'Could not load address data. Please retry.',
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [vi, retry, addressPath, readOnly]);
  useEffect(() => {
    if (readOnly || !draft.provinceCode) {
      setWards([]);
      setLoadingWards(false);
      return;
    }
    const controller = new AbortController();
    setLoadingWards(true);
    setWards([]);
    request(`address-units/provinces/${encodeURIComponent(draft.provinceCode)}/wards`, {
      signal: controller.signal,
    })
      .then((data) => setWards(data.units))
      .catch(() => {
        if (!controller.signal.aborted)
          setError(vi ? 'Không thể tải danh sách phường/xã.' : 'Could not load wards.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingWards(false);
      });
    return () => controller.abort();
  }, [draft.provinceCode, vi, retry, readOnly]);
  const update = (changes: Partial<Address>) => {
    if ('provinceCode' in changes || 'wardCode' in changes) setShowMap(false);
    setDraft((current) => ({ ...current, ...changes }));
    setError('');
    setNotice('');
  };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!editing || busy) return;
    if (draft.country !== 'VN') {
      setError(
        vi
          ? 'Hiện chỉ hỗ trợ địa chỉ tại Việt Nam. Hãy chọn Việt Nam để lưu.'
          : 'Only addresses in Vietnam are supported. Select Vietnam to save.',
      );
      return;
    }
    if (!draft.provinceCode || !draft.wardCode || !draft.streetAddress.trim()) {
      setError(
        vi
          ? 'Hãy chọn tỉnh, phường/xã và nhập địa chỉ chi tiết.'
          : 'Choose a province and ward and enter your street address.',
      );
      return;
    }
    setBusy(true);
    setError('');
    try {
      const result = await request(
        draft.id ? `${addressPath}/${encodeURIComponent(draft.id)}` : addressPath,
        {
          method: draft.id ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            country: draft.country,
            recipientName: draft.recipientName?.trim() ?? '',
            recipientPhone: draft.recipientPhone?.trim() ?? '',
            provinceCode: draft.provinceCode,
            wardCode: draft.wardCode,
            streetAddress: draft.streetAddress.trim(),
            latitude: draft.latitude,
            longitude: draft.longitude,
          }),
        },
      );
      setAddresses(result.addresses);
      setSavedCountry(result.addresses[0]?.country ?? 'VN');
      setSaved(result.addresses[0] ?? null);
      setDraft(result.addresses[0] ?? empty);
      setEditing(false);
      setShowMap(false);
      setNotice(vi ? 'Đã lưu địa chỉ.' : 'Address saved.');
    } catch {
      setError(
        vi
          ? 'Không thể lưu địa chỉ. Hãy kiểm tra kết nối và thử lại.'
          : 'Could not save the address. Please retry.',
      );
    } finally {
      setBusy(false);
    }
  };
  const changeAddress = async (address: Address, action: 'default' | 'delete') => {
    if (!address.id || busy) return;
    if (
      action === 'delete' &&
      !window.confirm(vi ? 'Bạn muốn xóa địa chỉ này?' : 'Delete this address?')
    )
      return;
    setBusy(true);
    setError('');
    try {
      const result = await request(
        `${addressPath}/${encodeURIComponent(address.id)}${action === 'default' ? '/default' : ''}`,
        {
          method: action === 'default' ? 'PUT' : 'DELETE',
        },
      );
      setAddresses(result.addresses);
      setSaved(result.addresses[0] ?? null);
      setDraft(result.addresses[0] ?? empty);
      setNotice(
        action === 'default'
          ? vi
            ? 'Đã đổi địa chỉ mặc định.'
            : 'Default address updated.'
          : vi
            ? 'Đã xóa địa chỉ.'
            : 'Address deleted.',
      );
    } catch {
      setError(
        vi
          ? 'Không thể cập nhật địa chỉ. Vui lòng thử lại.'
          : 'Could not update the address. Please retry.',
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className={styles.section}>
      <h2>
        {userId
          ? vi
            ? 'Địa chỉ nhận hàng'
            : 'Delivery addresses'
          : vi
            ? 'Địa chỉ của bạn'
            : 'Your addresses'}
      </h2>
      <p>
        {readOnly
          ? vi
            ? 'Các địa chỉ nhận hàng đã lưu.'
            : 'Saved delivery addresses.'
          : vi
            ? 'Quản lý các địa chỉ nhận hàng và chọn địa chỉ mặc định.'
            : 'Manage delivery addresses and choose a default.'}
      </p>
      {loading && <p role="status">{vi ? 'Đang tải địa chỉ…' : 'Loading address…'}</p>}
      {error && (
        <p className={styles.message} role="alert">
          {error}{' '}
          <Button type="button" variant="ghost" onClick={() => setRetry((n) => n + 1)}>
            {vi ? 'Thử lại' : 'Retry'}
          </Button>
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
      {!loading && (
        <>
          <div className={styles.addressList}>
            {addresses.map((address) => (
              <div key={address.id} className={styles.addressCard}>
                <div>
                  <strong>{address.recipientName || (vi ? 'Người nhận' : 'Recipient')}</strong>
                  {address.recipientPhone && <> · {address.recipientPhone}</>}
                  {address.isDefault && (
                    <span className={styles.defaultBadge}>{vi ? 'Mặc định' : 'Default'}</span>
                  )}
                  <p>
                    {address.streetAddress}, {address.wardName}, {address.provinceName},{' '}
                    {address.country === 'VN' ? (vi ? 'Việt Nam' : 'Vietnam') : address.country}
                  </p>
                </div>
                {!readOnly && (
                  <div className={styles.cardActions}>
                    {!address.isDefault && (
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={busy || editing}
                        onClick={() => void changeAddress(address, 'default')}
                      >
                        {vi ? 'Đặt mặc định' : 'Set default'}
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      className={styles.editAddress}
                      disabled={busy || editing || !provinces.length}
                      onClick={() => {
                        setDraft(address);
                        setEditing(true);
                        setNotice('');
                      }}
                    >
                      {vi ? 'Chỉnh sửa' : 'Edit'}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className={styles.deleteAddress}
                      disabled={busy || editing}
                      onClick={() => void changeAddress(address, 'delete')}
                    >
                      {vi ? 'Xóa' : 'Delete'}
                    </Button>
                  </div>
                )}
              </div>
            ))}
            {addresses.length === 0 && !error && (
              <p>
                {userId
                  ? vi
                    ? 'Người dùng chưa có địa chỉ nhận hàng.'
                    : 'This user has no delivery addresses.'
                  : vi
                    ? 'Bạn chưa có địa chỉ nhận hàng.'
                    : 'No delivery addresses yet.'}
              </p>
            )}
          </div>
        </>
      )}
      {!loading && editing && provinces.length > 0 && (
        <form onSubmit={submit}>
          <div className={styles.fields}>
            <label>
              {vi ? 'Tên người nhận' : 'Recipient name'}
              <Input
                value={draft.recipientName ?? ''}
                maxLength={120}
                disabled={busy}
                onChange={(event) => update({ recipientName: event.target.value })}
              />
            </label>
            <label>
              {vi ? 'Số điện thoại người nhận' : 'Recipient phone'}
              <Input
                value={draft.recipientPhone ?? ''}
                maxLength={30}
                disabled={busy}
                onChange={(event) => update({ recipientPhone: event.target.value })}
              />
            </label>
            <Button
              type="button"
              variant="outline"
              className={styles.accountInfoButton}
              disabled={busy}
              onClick={() => {
                update({
                  recipientName: account.displayName,
                  ...(account.phone ? { recipientPhone: account.phone } : {}),
                });
                if (!account.phone)
                  setNotice(
                    vi
                      ? 'Tài khoản chưa có số điện thoại. Vui lòng nhập số điện thoại người nhận.'
                      : 'Your account has no phone number. Please enter the recipient phone number.',
                  );
              }}
            >
              {vi ? 'Dùng thông tin tài khoản' : 'Use account information'}
            </Button>
            <label>
              {vi ? 'Quốc gia' : 'Country'}
              <Select
                value={draft.country}
                disabled={!editing || busy}
                onChange={(event) => update({ country: event.target.value })}
              >
                {draft.country !== 'VN' && (
                  <option value={draft.country} disabled>
                    {draft.country} {vi ? '(chưa được hỗ trợ)' : '(not supported)'}
                  </option>
                )}
                <option value="VN">{vi ? 'Việt Nam' : 'Vietnam'}</option>
              </Select>
            </label>
            <label>
              {vi ? 'Tỉnh / thành phố' : 'Province / city'}
              <Select
                value={draft.provinceCode}
                disabled={!editing || busy}
                onChange={(event) =>
                  update({
                    provinceCode: event.target.value,
                    wardCode: '',
                    latitude: null,
                    longitude: null,
                  })
                }
              >
                <option value="">{vi ? 'Chọn tỉnh / thành phố' : 'Choose a province'}</option>
                {provinces.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.type} {item.name}
                  </option>
                ))}
              </Select>
            </label>
            <label>
              {vi ? 'Phường / xã / đặc khu' : 'Ward / commune'}
              <Select
                value={draft.wardCode}
                disabled={!editing || busy || !draft.provinceCode || loadingWards}
                onChange={(event) =>
                  update({ wardCode: event.target.value, latitude: null, longitude: null })
                }
              >
                <option value="">
                  {loadingWards
                    ? vi
                      ? 'Đang tải…'
                      : 'Loading…'
                    : vi
                      ? 'Chọn phường / xã'
                      : 'Choose a ward'}
                </option>
                {wards.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.type} {item.name}
                  </option>
                ))}
              </Select>
            </label>
            <label className={styles.streetField}>
              {vi ? 'Địa chỉ chi tiết' : 'Street address'}
              <Input
                value={draft.streetAddress}
                disabled={!editing || busy}
                maxLength={300}
                placeholder={
                  vi ? 'Số nhà, tên đường, thôn / xóm…' : 'House number, street, apartment…'
                }
                onChange={(event) => update({ streetAddress: event.target.value })}
              />
            </label>
            <div className={styles.mapField}>
              <span>{vi ? 'Vị trí trên bản đồ' : 'Map location'}</span>
              <Button
                type="button"
                variant="outline"
                disabled={!editing || busy}
                onClick={() => setShowMap(true)}
              >
                {vi ? 'Chọn vị trí trên bản đồ' : 'Choose on map'}
              </Button>
            </div>
          </div>
          {editing && (
            <>
              {showMap && (
                <AddressMapDialog
                  vi={vi}
                  value={
                    draft.latitude !== null && draft.longitude !== null
                      ? { lat: draft.latitude, lng: draft.longitude }
                      : null
                  }
                  onClose={() => setShowMap(false)}
                  onConfirm={(point, address) => {
                    update({
                      latitude: point.lat,
                      longitude: point.lng,
                      locationExpiresAt: null,
                      ...(address?.streetAddress ? { streetAddress: address.streetAddress } : {}),
                    });
                    if (address) {
                      const normalize = (value: string) =>
                        value
                          .normalize('NFD')
                          .replace(/[\u0300-\u036f]/g, '')
                          .toLowerCase()
                          .replace(/đ/g, 'd')
                          .replace(/^(tinh|thanh pho|phuong|xa|dac khu)\s+/, '')
                          .trim();
                      const province = provinces.find((item) => item.code === draft.provinceCode);
                      const ward = wards.find((item) => item.code === draft.wardCode);
                      if (
                        (address.province &&
                          province &&
                          normalize(address.province) !== normalize(province.name)) ||
                        (address.ward && ward && normalize(address.ward) !== normalize(ward.name))
                      ) {
                        setNotice(
                          vi
                            ? 'Vị trí trên bản đồ có thể không khớp với tỉnh hoặc phường đã chọn. Vui lòng kiểm tra trước khi lưu.'
                            : 'The map location may not match the selected province or ward. Please check before saving.',
                        );
                      }
                    }
                    setShowMap(false);
                  }}
                />
              )}
              <p>
                {vi
                  ? 'Vị trí trên bản đồ được lưu tối đa 29 ngày; địa chỉ bạn nhập vẫn được lưu.'
                  : 'Map locations are stored for up to 29 days; your entered address remains saved.'}
              </p>
            </>
          )}
          <div className={styles.actions}>
            {editing ? (
              <>
                <Button type="submit" variant="primary" disabled={busy || loadingWards}>
                  {busy
                    ? vi
                      ? 'Đang lưu…'
                      : 'Saving…'
                    : draft.id
                      ? vi
                        ? 'Lưu địa chỉ'
                        : 'Save address'
                      : vi
                        ? 'Thêm địa chỉ'
                        : 'Add address'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() => {
                    setDraft(saved ?? { ...empty, country: savedCountry });
                    setEditing(false);
                    setShowMap(false);
                    setError('');
                  }}
                >
                  {vi ? 'Hủy' : 'Cancel'}
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  setEditing(true);
                  setNotice('');
                }}
              >
                {saved
                  ? vi
                    ? 'Chỉnh sửa địa chỉ'
                    : 'Edit address'
                  : vi
                    ? 'Thêm địa chỉ'
                    : 'Add address'}
              </Button>
            )}
          </div>
        </form>
      )}
      {!readOnly && !loading && (!editing || draft.id) && (
        <div className={`${styles.actions} ${editing ? styles.addAddressSeparated : ''}`}>
          <span
            className={styles.addAddressWrapper}
            tabIndex={editing ? 0 : undefined}
            title={
              editing
                ? vi
                  ? 'Vui lòng lưu hoặc hủy địa chỉ đang chỉnh sửa trước.'
                  : 'Save or cancel the current address first.'
                : undefined
            }
          >
            <Button
              type="button"
              variant="outline"
              disabled={busy || editing || !provinces.length}
              onClick={() => {
                setDraft({ ...empty });
                setEditing(true);
                setNotice('');
              }}
            >
              {vi ? 'Thêm địa chỉ' : 'Add address'}
            </Button>
          </span>
        </div>
      )}
      <p className={styles.source}>
        {vi ? 'Nguồn dữ liệu hành chính: ' : 'Administrative data: '}
        <a href="https://tinhthanhpho.com" target="_blank" rel="noreferrer">
          tinhthanhpho.com
        </a>{' '}
        · CC BY 4.0
      </p>
    </section>
  );
}
