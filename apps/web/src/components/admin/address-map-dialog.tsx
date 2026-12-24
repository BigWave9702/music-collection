'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '../ui/controls';
import { AddressMap } from './address-map';
import styles from './address.module.css';

type Point = { lat: number; lng: number };

export function AddressMapDialog({
  value,
  vi,
  onClose,
  onConfirm,
}: {
  value: Point | null;
  vi: boolean;
  onClose: () => void;
  onConfirm: (point: Point) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const active = useRef(true);
  const [position, setPosition] = useState<Point | null>(value);
  const [target, setTarget] = useState<Point | null>(null);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    active.current = true;
    const element = dialog.current;
    element?.showModal();
    return () => {
      active.current = false;
      element?.close();
    };
  }, []);

  function locate() {
    if (!navigator.geolocation) {
      setError(
        vi ? 'Trình duyệt không hỗ trợ định vị.' : 'Geolocation is not supported by this browser.',
      );
      return;
    }
    setLocating(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!active.current) return;
        const point = { lat: coords.latitude, lng: coords.longitude };
        setPosition(point);
        setTarget(point);
        setLocating(false);
      },
      () => {
        if (!active.current) return;
        setLocating(false);
        setError(
          vi
            ? 'Không lấy được vị trí. Hãy kiểm tra quyền truy cập vị trí và thử lại.'
            : 'Could not determine your location. Check location permission and try again.',
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }

  return (
    <dialog
      ref={dialog}
      className={styles.mapDialog}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className={styles.dialogHeader}>
        <div>
          <h2 id={titleId}>{vi ? 'Chọn vị trí trên bản đồ' : 'Choose a location'}</h2>
          <p id={descriptionId}>
            {vi
              ? 'Bấm vào bản đồ để chọn tọa độ, tìm địa điểm hoặc dùng vị trí thiết bị hiện tại.'
              : 'Click the map to choose coordinates, search for a place, or use your current location.'}
          </p>
        </div>
        <Button
          type="button"
          className={styles.dialogClose}
          aria-label={vi ? 'Đóng' : 'Close'}
          onClick={onClose}
        >
          ×
        </Button>
      </header>
      <div className={styles.dialogContent}>
        <AddressMap vi={vi} value={value} target={target} onChange={setPosition} />
      </div>
      <div className={styles.locationBar}>
        <div className={styles.coordinates}>
          <span aria-hidden="true">⌖</span>{' '}
          {position
            ? `${position.lat.toFixed(6)}, ${position.lng.toFixed(6)}`
            : vi
              ? 'Chưa chọn vị trí'
              : 'No location selected'}
        </div>
        <Button type="button" variant="outline" disabled={locating} onClick={locate}>
          <span aria-hidden="true">◎</span>{' '}
          {locating
            ? vi
              ? 'Đang định vị…'
              : 'Locating…'
            : vi
              ? 'Vị trí hiện tại'
              : 'Current location'}
        </Button>
      </div>
      {error && (
        <p className={styles.dialogError} role="alert">
          {error}
        </p>
      )}
      <footer className={styles.dialogFooter}>
        <Button type="button" variant="outline" onClick={onClose}>
          {vi ? 'Hủy' : 'Cancel'}
        </Button>
        <Button
          type="button"
          variant="primary"
          disabled={!position}
          onClick={() => {
            if (position) onConfirm(position);
          }}
        >
          {vi ? 'Xác nhận vị trí' : 'Confirm location'}
        </Button>
      </footer>
    </dialog>
  );
}
