'use client';
import { Input, Button } from '../ui/controls';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './profile.module.css';
import { AvatarCropDialog } from './avatar-crop-dialog';

type Kind = 'avatar' | 'banner';
export function ProfileImageEditor({
  kind,
  url,
  initials,
  enabled,
  vi,
  onSaved,
}: {
  kind: Kind;
  url?: string | null;
  initials?: string;
  enabled: boolean;
  vi: boolean;
  onSaved: (profile: { avatarUrl?: string | null; bannerUrl?: string | null }) => void;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const chooseButton = useRef<HTMLButtonElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const previewDialog = useRef<HTMLDivElement>(null);
  const title = kind === 'avatar' ? (vi ? 'ảnh đại diện' : 'avatar') : vi ? 'ảnh bìa' : 'banner';
  useEffect(() => {
    if (!file) {
      setPreview('');
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  useEffect(() => {
    if (kind === 'avatar' && file && cropFile) previewDialog.current?.focus();
  }, [kind, file, cropFile]);
  async function upload() {
    if (!file || busy) return;
    setBusy(true);
    setError('');
    setSuccess(false);
    try {
      const form = new FormData();
      form.append('file', file);
      const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
      const response = await fetch(`${base}/profile/me/images/${kind}`, {
        method: 'POST',
        credentials: 'include',
        body: form,
      });
      if (response.status === 401) {
        router.replace('/login');
        return;
      }
      if (!response.ok) {
        setError(response.status === 400 || response.status === 413 ? 'invalid' : 'upload');
        return;
      }
      const result = await response.json();
      onSaved(
        kind === 'avatar'
          ? { avatarUrl: result.profile.avatarUrl }
          : { bannerUrl: result.profile.bannerUrl },
      );
      setFile(null);
      setCropFile(null);
      setSuccess(true);
      chooseButton.current?.focus();
    } catch {
      setError('upload');
    } finally {
      setBusy(false);
    }
  }
  const displayed = (kind === 'banner' ? preview : '') || url;
  return (
    <div className={kind === 'avatar' ? styles.avatarEditor : styles.bannerEditor}>
      <div className={kind === 'avatar' ? styles.avatar : styles.cover}>
        {/* External and local preview URLs are dynamic. */}
        {displayed ? (
          <img className={styles.profileImage} src={displayed} alt="" />
        ) : kind === 'avatar' ? (
          initials
        ) : null}
        {enabled && (
          <Button
            ref={chooseButton}
            type="button"
            className={styles.imageChoose}
            disabled={busy}
            onClick={() => input.current?.click()}
            aria-label={`${vi ? 'Chọn' : 'Choose'} ${title}`}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
            </svg>
            <span>{vi ? 'Đổi ảnh' : 'Change'}</span>
          </Button>
        )}
      </div>
      <Input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(event) => {
          const selected = event.target.files?.[0];
          event.target.value = '';
          if (!selected) return;
          setError('');
          setSuccess(false);
          if (
            !['image/jpeg', 'image/png', 'image/webp'].includes(selected.type) ||
            selected.size === 0 ||
            selected.size > 5 * 1024 * 1024
          ) {
            setFile(null);
            setError('invalid');
            return;
          }
          if (kind === 'avatar') setCropFile(selected);
          else setFile(selected);
        }}
      />
      {file && kind === 'banner' && (
        <div className={styles.imageActions}>
          <Button type="button" onClick={() => void upload()} disabled={busy}>
            {busy ? (vi ? 'Đang tải…' : 'Uploading…') : vi ? 'Lưu ảnh' : 'Save image'}
          </Button>
          <Button
            type="button"
            disabled={busy}
            onClick={() => {
              setFile(null);
              setError('');
            }}
          >
            {vi ? 'Hủy' : 'Cancel'}
          </Button>
        </div>
      )}
      {error && !(kind === 'avatar' && file && cropFile) && (
        <p className={styles.imageError} role="alert">
          {error === 'invalid'
            ? vi
              ? 'Chọn ảnh JPEG, PNG hoặc WebP tối đa 5 MB.'
              : 'Choose a JPEG, PNG or WebP image up to 5 MB.'
            : vi
              ? 'Không thể tải ảnh. Vui lòng thử lại.'
              : 'Could not upload the image. Please try again.'}
        </p>
      )}
      {success && (
        <p className={styles.imageSuccess} role="status">
          {vi ? 'Đã cập nhật ảnh.' : 'Image updated.'}
        </p>
      )}
      {cropFile && (
        <div hidden={!!file}>
          <AvatarCropDialog
            file={cropFile}
            vi={vi}
            active={!file}
            onCancel={() => {
              setCropFile(null);
              chooseButton.current?.focus();
            }}
            onConfirm={(cropped) => {
              setError('');
              setFile(cropped);
            }}
          />
        </div>
      )}
      {kind === 'avatar' && cropFile && file && (
        <div className={styles.cropOverlay}>
          <div
            ref={previewDialog}
            className={styles.avatarPreviewDialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="avatar-preview-title"
            tabIndex={-1}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && !busy) {
                setFile(null);
                setCropFile(null);
                setError('');
                chooseButton.current?.focus();
              }
            }}
          >
            <div className={styles.avatarPreviewHeader}>
              <h2 id="avatar-preview-title">{vi ? 'Xem trước' : 'Preview'}</h2>
              <Button
                type="button"
                disabled={busy}
                aria-label={vi ? 'Đóng' : 'Close'}
                onClick={() => {
                  setFile(null);
                  setCropFile(null);
                  setError('');
                  chooseButton.current?.focus();
                }}
              >
                ×
              </Button>
            </div>
            <p>{vi ? 'Ảnh đại diện sau khi cắt' : 'Your cropped avatar'}</p>
            <div className={styles.avatarPreviewImage}>
              {preview && (
                <img src={preview} alt={vi ? 'Xem trước ảnh đại diện' : 'Avatar preview'} />
              )}
            </div>
            {error && (
              <p className={styles.formError} role="alert">
                {error === 'invalid'
                  ? vi
                    ? 'Ảnh không hợp lệ hoặc vượt quá 5 MB.'
                    : 'The image is invalid or exceeds 5 MB.'
                  : vi
                    ? 'Không thể tải ảnh. Vui lòng thử lại.'
                    : 'Could not upload the image. Please try again.'}
              </p>
            )}
            <div className={styles.avatarPreviewActions}>
              <Button
                type="button"
                className={styles.cropConfirm}
                disabled={busy || !preview}
                onClick={() => void upload()}
              >
                {busy ? (vi ? 'Đang lưu…' : 'Saving…') : vi ? 'Lưu' : 'Save'}
              </Button>
              <Button
                type="button"
                disabled={busy}
                onClick={() => {
                  setFile(null);
                  setError('');
                }}
              >
                {vi ? 'Quay lại' : 'Back'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
