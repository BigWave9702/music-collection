'use client';
import { useEffect, useState } from 'react';
import { Button, Input, Select } from '../ui/controls';
import { AddressMapDialog } from './address-map-dialog';
import styles from './address.module.css';

type Unit = { code: string; name: string; type: string };
type Address = {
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
  const response = await fetch(`${base}/profile/${path}`, {
    credentials: 'include',
    cache: 'no-store',
    ...init,
  });
  if (!response.ok) throw new Error('Request failed');
  return response.json();
}
export function AddressPanel({ vi }: { vi: boolean }) {
  const [saved, setSaved] = useState<Address | null>(null);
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
    const controller = new AbortController();
    setLoading(true);
    setError('');
    Promise.all([
      request('me/address', { signal: controller.signal }),
      request('address-units/provinces', { signal: controller.signal }),
    ])
      .then(([address, units]) => {
        const country = address.country ?? 'VN';
        const savedAddress = address.address ? { ...address.address, country } : null;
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
  }, [vi, retry]);
  useEffect(() => {
    if (!draft.provinceCode) {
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
  }, [draft.provinceCode, vi, retry]);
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
      const result = await request('me/address', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          country: draft.country,
          provinceCode: draft.provinceCode,
          wardCode: draft.wardCode,
          streetAddress: draft.streetAddress.trim(),
          latitude: draft.latitude,
          longitude: draft.longitude,
        }),
      });
      setSavedCountry(result.country ?? 'VN');
      setSaved(result.address);
      setDraft(result.address);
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
  return (
    <section className={styles.section}>
      <h2>{vi ? 'Địa chỉ của bạn' : 'Your address'}</h2>
      <p>
        {vi ? 'Lưu một địa chỉ để sử dụng cho tài khoản.' : 'Save one address for your account.'}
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
      {!loading && provinces.length > 0 && (
        <form onSubmit={submit}>
          <div className={styles.fields}>
            <label>
              {vi ? 'Quốc gia hoặc khu vực' : 'Country or region'}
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
          {draft.latitude !== null && draft.longitude !== null && (
            <p>
              {vi ? 'Đã chọn vị trí trên bản đồ.' : 'A map location is selected.'}{' '}
              {draft.locationExpiresAt &&
                `${vi ? 'Vị trí được lưu tạm đến' : 'Location stored until'} ${new Date(draft.locationExpiresAt).toLocaleDateString(vi ? 'vi-VN' : 'en-US')}.`}
            </p>
          )}
          {editing && (
            <>
              {draft.latitude !== null && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setShowMap(false);
                    update({ latitude: null, longitude: null, locationExpiresAt: null });
                  }}
                >
                  {vi ? 'Bỏ vị trí' : 'Remove location'}
                </Button>
              )}
              {showMap && (
                <AddressMapDialog
                  vi={vi}
                  value={
                    draft.latitude !== null && draft.longitude !== null
                      ? { lat: draft.latitude, lng: draft.longitude }
                      : null
                  }
                  onClose={() => setShowMap(false)}
                  onConfirm={(point) => {
                    update({ latitude: point.lat, longitude: point.lng, locationExpiresAt: null });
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
                  {busy ? (vi ? 'Đang lưu…' : 'Saving…') : vi ? 'Lưu địa chỉ' : 'Save address'}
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
