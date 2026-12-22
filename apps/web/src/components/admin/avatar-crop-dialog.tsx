'use client';
import { Range, Input, Button, Select } from '../ui/controls';

import { useEffect, useRef, useState } from 'react';
import styles from './profile.module.css';

type Rect = { x: number; y: number; side: number };
type Handle = 'move' | 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w';
type Settings = {
  rotate: number;
  angle: number;
  flipX: boolean;
  flipY: boolean;
  brightness: number;
  contrast: number;
  saturation: number;
  filter: string;
  removeBackground: boolean;
  outputSize: number;
};
const initial: Settings = {
  rotate: 0,
  angle: 0,
  flipX: false,
  flipY: false,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  filter: 'none',
  removeBackground: false,
  outputSize: 512,
};
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const rotationFactor = (angle: number) => {
  const radians = (angle * Math.PI) / 180;
  return Math.abs(Math.cos(radians)) + Math.abs(Math.sin(radians));
};
function fitCrop(rect: Rect, width: number, height: number, angle: number): Rect {
  if (!width || !height || !rect.side) return rect;
  const factor = rotationFactor(angle);
  const side = Math.min(rect.side, width / factor, height / factor);
  const extent = (side * factor) / 2;
  const cx = clamp(rect.x + rect.side / 2, extent, width - extent);
  const cy = clamp(rect.y + rect.side / 2, extent, height - extent);
  return { x: cx - side / 2, y: cy - side / 2, side };
}
export function AvatarCropDialog({
  file,
  vi,
  onCancel,
  onConfirm,
  active = true,
}: {
  file: File;
  vi: boolean;
  onCancel: () => void;
  onConfirm: (file: File) => void;
  active?: boolean;
}) {
  const [url, setUrl] = useState('');
  const [processed, setProcessed] = useState('');
  const [renderedSettings, setRenderedSettings] = useState<Settings | null>(null);
  const [tab, setTab] = useState<'crop' | 'adjust' | 'filter' | 'background'>('crop');
  const [history, setHistory] = useState<Settings[]>([initial]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const settings = history[historyIndex];
  function change(patch: Partial<Settings>) {
    setError(false);
    setHistory((current) => [...current.slice(0, historyIndex + 1), { ...settings, ...patch }]);
    setHistoryIndex(historyIndex + 1);
  }
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [crop, setCrop] = useState<Rect>({ x: 0, y: 0, side: 0 });
  const [error, setError] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const drag = useRef<{
    type: Handle;
    startX: number;
    startY: number;
    rect: Rect;
    scale: number;
  } | null>(null);
  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    dialog.current?.focus();
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  useEffect(() => {
    if (!url) return;
    let active = true;
    const source = new Image();
    source.onload = () => {
      if (!active) return;
      try {
        const scale = Math.min(1, 2048 / Math.max(source.naturalWidth, source.naturalHeight));
        const w = Math.max(1, Math.round(source.naturalWidth * scale)),
          h = Math.max(1, Math.round(source.naturalHeight * scale));
        const radians = (settings.rotate * Math.PI) / 180;
        const c = document.createElement('canvas');
        c.width = Math.ceil(Math.abs(w * Math.cos(radians)) + Math.abs(h * Math.sin(radians)));
        c.height = Math.ceil(Math.abs(w * Math.sin(radians)) + Math.abs(h * Math.cos(radians)));
        const ctx = c.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error();
        ctx.translate(c.width / 2, c.height / 2);
        ctx.rotate(radians);
        ctx.scale(settings.flipX ? -1 : 1, settings.flipY ? -1 : 1);
        ctx.filter = `brightness(${settings.brightness}%) contrast(${settings.contrast}%) saturate(${settings.saturation}%)${settings.filter === 'none' ? '' : ` ${settings.filter}`}`;
        ctx.drawImage(source, -w / 2, -h / 2, w, h);
        if (settings.removeBackground) {
          const pixels = ctx.getImageData(0, 0, c.width, c.height),
            data = pixels.data,
            count = c.width * c.height;
          const seen = new Uint8Array(count),
            queue = new Int32Array(count);
          let head = 0,
            tail = 0;
          const colors = [0, c.width - 1, (c.height - 1) * c.width, count - 1].map((i) => [
            data[i * 4],
            data[i * 4 + 1],
            data[i * 4 + 2],
          ]);
          function add(i: number) {
            if (seen[i]) return;
            seen[i] = 1;
            if (
              data[i * 4 + 3] === 0 ||
              colors.some(
                (color) =>
                  Math.abs(data[i * 4] - color[0]) +
                    Math.abs(data[i * 4 + 1] - color[1]) +
                    Math.abs(data[i * 4 + 2] - color[2]) <
                  75,
              )
            )
              queue[tail++] = i;
          }
          for (let x = 0; x < c.width; x++) {
            add(x);
            add((c.height - 1) * c.width + x);
          }
          for (let y = 0; y < c.height; y++) {
            add(y * c.width);
            add(y * c.width + c.width - 1);
          }
          while (head < tail) {
            const i = queue[head++];
            data[i * 4 + 3] = 0;
            const x = i % c.width;
            if (x > 0) add(i - 1);
            if (x < c.width - 1) add(i + 1);
            if (i >= c.width) add(i - c.width);
            if (i + c.width < count) add(i + c.width);
          }
          ctx.putImageData(pixels, 0, 0);
        }
        const next = c.toDataURL('image/png');
        const ready = new Image();
        ready.onload = () => {
          if (active) {
            setProcessed(next);
            setRenderedSettings(settings);
          }
        };
        ready.onerror = () => {
          if (active) setError(true);
        };
        ready.src = next;
      } catch {
        setError(true);
      }
    };
    source.onerror = () => {
      if (active) setError(true);
    };
    const timer = window.setTimeout(() => {
      source.src = url;
    }, 100);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [url, settings]);
  useEffect(() => {
    setCrop((current) => fitCrop(current, size.width, size.height, settings.angle));
  }, [settings.angle, size.width, size.height]);
  useEffect(() => {
    if (!active) return;
    dialog.current?.focus();
    const listener = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', listener);
    return () => document.removeEventListener('keydown', listener);
  }, [onCancel, active]);
  function pointerDown(event: React.PointerEvent<HTMLElement>, type: Handle) {
    event.preventDefault();
    event.stopPropagation();
    const bounds = image.current?.getBoundingClientRect();
    if (!bounds?.width) return;
    drag.current = {
      type,
      startX: event.clientX,
      startY: event.clientY,
      rect: crop,
      scale: size.width / bounds.width,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function pointerMove(event: React.PointerEvent<HTMLElement>) {
    const d = drag.current;
    if (!d) return;
    const dx = (event.clientX - d.startX) * d.scale,
      dy = (event.clientY - d.startY) * d.scale;
    const r = d.rect;
    if (d.type === 'move') {
      setCrop(fitCrop({ ...r, x: r.x + dx, y: r.y + dy }, size.width, size.height, settings.angle));
      return;
    }
    const horizontal = d.type.includes('e') ? 1 : d.type.includes('w') ? -1 : 0;
    const vertical = d.type.includes('s') ? 1 : d.type.includes('n') ? -1 : 0;
    const radians = (settings.angle * Math.PI) / 180;
    const localX = dx * Math.cos(radians) + dy * Math.sin(radians);
    const localY = -dx * Math.sin(radians) + dy * Math.cos(radians);
    const delta =
      horizontal && vertical
        ? horizontal * localX + vertical * localY
        : horizontal
          ? 2 * horizontal * localX
          : 2 * vertical * localY;
    const cx = r.x + r.side / 2,
      cy = r.y + r.side / 2;
    const maxSide =
      (2 * Math.min(cx, cy, size.width - cx, size.height - cy)) / rotationFactor(settings.angle);
    const side = clamp(r.side + delta, Math.min(32, maxSide), maxSide);
    setCrop({ x: cx - side / 2, y: cy - side / 2, side });
  }
  function confirm() {
    if (
      !image.current ||
      !image.current.complete ||
      image.current.src !== processed ||
      renderedSettings !== settings ||
      !crop.side
    )
      return;
    const canvas = document.createElement('canvas');
    canvas.width = settings.outputSize;
    canvas.height = settings.outputSize;
    const context = canvas.getContext('2d');
    if (!context) {
      setError(true);
      return;
    }
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.translate(settings.outputSize / 2, settings.outputSize / 2);
    context.scale(settings.outputSize / crop.side, settings.outputSize / crop.side);
    context.rotate((-settings.angle * Math.PI) / 180);
    context.drawImage(image.current, -(crop.x + crop.side / 2), -(crop.y + crop.side / 2));
    canvas.toBlob((blob) => {
      if (!blob || blob.size > 5 * 1024 * 1024) {
        setError(true);
        return;
      }
      onConfirm(new File([blob], 'avatar.png', { type: 'image/png' }));
    }, 'image/png');
  }
  function resizeFromCenter(factor: number) {
    setCrop((current) => {
      const cx = current.x + current.side / 2,
        cy = current.y + current.side / 2;
      const maxSide =
        (2 * Math.min(cx, cy, size.width - cx, size.height - cy)) / rotationFactor(settings.angle);
      const side = clamp(current.side * factor, Math.min(32, maxSide), maxSide);
      return { x: cx - side / 2, y: cy - side / 2, side };
    });
  }
  const handles: Handle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
  const centerX = crop.x + crop.side / 2,
    centerY = crop.y + crop.side / 2;
  const maxCropSide = crop.side
    ? (2 * Math.min(centerX, centerY, size.width - centerX, size.height - centerY)) /
      rotationFactor(settings.angle)
    : 0;
  return (
    <div className={styles.cropOverlay}>
      <div
        ref={dialog}
        className={`${styles.cropDialog} ${styles.editorDialog}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="crop-title"
        tabIndex={-1}
      >
        <h2 id="crop-title">{vi ? 'Chỉnh sửa ảnh đại diện' : 'Edit avatar'}</h2>
        <div className={styles.editorLayout}>
          <nav className={styles.editorTabs} aria-label={vi ? 'Công cụ chỉnh ảnh' : 'Image tools'}>
            {(['crop', 'adjust', 'filter', 'background'] as const).map((item) => {
              const label = vi
                ? {
                    crop: 'Cắt ảnh',
                    adjust: 'Điều chỉnh',
                    filter: 'Bộ lọc',
                    background: 'Xóa nền',
                  }[item]
                : { crop: 'Crop', adjust: 'Adjust', filter: 'Filters', background: 'Background' }[
                    item
                  ];
              return (
                <Button
                  type="button"
                  key={item}
                  aria-label={label}
                  title={label}
                  aria-pressed={tab === item}
                  onClick={() => setTab(item)}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {item === 'crop' ? (
                      <>
                        <path d="M6 3v12a3 3 0 0 0 3 3h12M3 6h12a3 3 0 0 1 3 3v12" />
                      </>
                    ) : item === 'adjust' ? (
                      <>
                        <path d="M4 7h16M4 17h16" />
                        <circle cx="9" cy="7" r="2" fill="var(--ui-surface)" />
                        <circle cx="15" cy="17" r="2" fill="var(--ui-surface)" />
                      </>
                    ) : item === 'filter' ? (
                      <>
                        <circle cx="9" cy="9" r="5" />
                        <circle cx="15" cy="9" r="5" />
                        <circle cx="12" cy="15" r="5" />
                      </>
                    ) : (
                      <>
                        <path d="m4 16 9-10a3 3 0 0 1 4 0l3 3a3 3 0 0 1 0 4l-6 7H8Z" />
                        <path d="m9 11 6 6M4 20h16" />
                      </>
                    )}
                  </svg>
                </Button>
              );
            })}
          </nav>
          <aside className={styles.editorTools}>
            <h3>
              {vi
                ? {
                    crop: 'Cắt ảnh',
                    adjust: 'Điều chỉnh',
                    filter: 'Bộ lọc',
                    background: 'Xóa nền',
                  }[tab]
                : { crop: 'Crop', adjust: 'Adjust', filter: 'Filters', background: 'Background' }[
                    tab
                  ]}
            </h3>
            {tab === 'crop' && (
              <label>
                {vi ? 'Kích thước khung cắt' : 'Crop frame size'}
                <Range
                  min={Math.min(32, maxCropSide)}
                  max={maxCropSide}
                  step="any"
                  value={Math.min(crop.side, maxCropSide)}
                  disabled={!crop.side || maxCropSide <= 0}
                  onChange={(event) => resizeFromCenter(Number(event.target.value) / crop.side)}
                />
              </label>
            )}
            {tab === 'crop' && (
              <>
                <p>{vi ? 'Tỷ lệ avatar: 1:1' : 'Avatar ratio: 1:1'}</p>
                <div className={styles.transformGroup}>
                  <span>{vi ? 'Xoay và lật' : 'Rotate and flip'}</span>
                  <div>
                    <Button
                      type="button"
                      title={vi ? 'Xoay trái 90°' : 'Rotate left 90°'}
                      aria-label={vi ? 'Xoay trái 90 độ' : 'Rotate left 90 degrees'}
                      onClick={() => change({ rotate: settings.rotate - 90 })}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M4 11a8 8 0 1 1 2.3 5.7M4 5v6h6" />
                      </svg>
                    </Button>
                    <Button
                      type="button"
                      title={vi ? 'Xoay phải 90°' : 'Rotate right 90°'}
                      aria-label={vi ? 'Xoay phải 90 độ' : 'Rotate right 90 degrees'}
                      onClick={() => change({ rotate: settings.rotate + 90 })}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6" />
                      </svg>
                    </Button>
                    <Button
                      type="button"
                      title={vi ? 'Lật ngang' : 'Flip horizontal'}
                      aria-label={vi ? 'Lật ngang' : 'Flip horizontal'}
                      onClick={() => change({ flipX: !settings.flipX })}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M12 3v18M9 5 3 12l6 7ZM15 5l6 7-6 7Z" />
                      </svg>
                    </Button>
                    <Button
                      type="button"
                      title={vi ? 'Lật dọc' : 'Flip vertical'}
                      aria-label={vi ? 'Lật dọc' : 'Flip vertical'}
                      onClick={() => change({ flipY: !settings.flipY })}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M3 12h18M5 9l7-6 7 6ZM5 15l7 6 7-6Z" />
                      </svg>
                    </Button>
                  </div>
                </div>
                <label>
                  {vi ? 'Chỉnh góc' : 'Straighten'}: {settings.angle}°
                  <Range
                    min="-180"
                    max="180"
                    value={settings.angle}
                    onChange={(e) => change({ angle: Number(e.target.value) })}
                  />
                </label>
                <label>
                  {vi ? 'Kích thước xuất' : 'Output size'}
                  <Select
                    value={settings.outputSize}
                    onChange={(e) => change({ outputSize: Number(e.target.value) })}
                  >
                    <option value="512">512 × 512</option>
                    <option value="1024">1024 × 1024</option>
                    <option value="2048">2048 × 2048</option>
                  </Select>
                </label>
                <p>
                  {vi
                    ? 'Phóng kích thước dùng nội suy, không tạo chi tiết AI.'
                    : 'Upscaling uses interpolation, not AI detail enhancement.'}
                </p>
              </>
            )}
            {tab === 'adjust' &&
              (['brightness', 'contrast', 'saturation'] as const).map((key) => (
                <label key={key}>
                  {vi
                    ? { brightness: 'Độ sáng', contrast: 'Tương phản', saturation: 'Bão hòa' }[key]
                    : key}
                  : {settings[key]}%
                  <Range
                    min="0"
                    max="200"
                    value={settings[key]}
                    onChange={(e) => change({ [key]: Number(e.target.value) })}
                  />
                </label>
              ))}
            {tab === 'filter' && (
              <label>
                {vi ? 'Bộ lọc' : 'Filter'}
                <Select
                  value={settings.filter}
                  onChange={(e) => change({ filter: e.target.value })}
                >
                  <option value="none">{vi ? 'Không' : 'None'}</option>
                  <option value="grayscale(100%)">{vi ? 'Đen trắng' : 'Black and white'}</option>
                  <option value="sepia(80%)">Sepia</option>
                </Select>
              </label>
            )}
            {tab === 'background' && (
              <>
                <label>
                  <Input
                    type="checkbox"
                    checked={settings.removeBackground}
                    onChange={(e) => change({ removeBackground: e.target.checked })}
                  />{' '}
                  {vi ? 'Xóa nền đơn sắc' : 'Remove solid background'}
                </label>
                <p>
                  {vi
                    ? 'Thử nghiệm: chỉ phù hợp nền đơn sắc nối với mép ảnh; không phải xóa nền AI.'
                    : 'Experimental: for solid backgrounds connected to the image edges; not AI removal.'}
                </p>
              </>
            )}
            <div className={styles.cropKeyboard}>
              <Button
                type="button"
                disabled={historyIndex === 0}
                onClick={() => setHistoryIndex(historyIndex - 1)}
              >
                {vi ? 'Hoàn tác' : 'Undo'}
              </Button>
              <Button
                type="button"
                disabled={historyIndex >= history.length - 1}
                onClick={() => setHistoryIndex(historyIndex + 1)}
              >
                {vi ? 'Làm lại' : 'Redo'}
              </Button>
            </div>
          </aside>
          <div className={styles.editorCanvas}>
            <p>
              {vi
                ? 'Kéo khung để di chuyển; kéo các điểm trên khung để thay đổi kích thước.'
                : 'Drag the frame to move it; drag its handles to resize.'}
            </p>
            <div className={styles.cropStage}>
              {processed && (
                <div className={styles.cropImageBox}>
                  <img
                    ref={image}
                    src={processed}
                    alt={vi ? 'Ảnh để cắt' : 'Image to crop'}
                    onLoad={(event) => {
                      const width = event.currentTarget.naturalWidth,
                        height = event.currentTarget.naturalHeight,
                        side = Math.min(width, height) * 0.8;
                      if (width !== size.width || height !== size.height || !crop.side) {
                        setSize({ width, height });
                        setCrop(
                          fitCrop(
                            { x: (width - side) / 2, y: (height - side) / 2, side },
                            width,
                            height,
                            settings.angle,
                          ),
                        );
                      }
                    }}
                    onError={() => setError(true)}
                  />
                  {!!crop.side && (
                    <div
                      className={styles.cropSelection}
                      style={{
                        left: `${(crop.x / size.width) * 100}%`,
                        top: `${(crop.y / size.height) * 100}%`,
                        width: `${(crop.side / size.width) * 100}%`,
                        height: `${(crop.side / size.height) * 100}%`,
                        transform: `rotate(${settings.angle}deg)`,
                      }}
                      onPointerDown={(event) => pointerDown(event, 'move')}
                      onPointerMove={pointerMove}
                      onPointerUp={() => {
                        drag.current = null;
                      }}
                      onPointerCancel={() => {
                        drag.current = null;
                      }}
                      tabIndex={0}
                      role="group"
                      aria-label={
                        vi
                          ? 'Khung cắt, dùng phím mũi tên để di chuyển'
                          : 'Crop selection, use arrow keys to move'
                      }
                      onKeyDown={(event) => {
                        const step = event.shiftKey ? 10 : 1;
                        const delta = {
                          ArrowLeft: [-step, 0],
                          ArrowRight: [step, 0],
                          ArrowUp: [0, -step],
                          ArrowDown: [0, step],
                        }[event.key];
                        if (delta) {
                          event.preventDefault();
                          setCrop((current) => ({
                            ...current,
                            ...fitCrop(
                              { ...current, x: current.x + delta[0], y: current.y + delta[1] },
                              size.width,
                              size.height,
                              settings.angle,
                            ),
                          }));
                        }
                      }}
                    >
                      <div className={styles.cropGrid} aria-hidden="true" />
                      {handles.map((handle) => (
                        <span
                          key={handle}
                          className={`${styles.cropHandle} ${styles[`crop_${handle}`]}`}
                          onPointerDown={(event) => pointerDown(event, handle)}
                          onPointerMove={pointerMove}
                          onPointerUp={() => {
                            drag.current = null;
                          }}
                          onPointerCancel={() => {
                            drag.current = null;
                          }}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            {error && (
              <p className={styles.formError} role="alert">
                {vi
                  ? 'Không thể xử lý ảnh hoặc ảnh vượt 5 MB. Hãy thử kích thước nhỏ hơn hoặc chọn ảnh khác.'
                  : 'Unable to process the image or it exceeds 5 MB. Try a smaller size or another image.'}
              </p>
            )}
            <div className={styles.cropActions}>
              <Button
                type="button"
                className={styles.cropConfirm}
                onClick={confirm}
                disabled={!processed || renderedSettings !== settings || !crop.side || error}
              >
                {vi ? 'Chọn ảnh này' : 'Use this image'}
              </Button>
              <Button type="button" className={styles.cropCancel} onClick={onCancel}>
                {vi ? 'Hủy' : 'Cancel'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
