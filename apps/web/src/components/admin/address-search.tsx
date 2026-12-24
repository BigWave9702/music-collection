'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { Input } from '../ui/controls';
import styles from './address.module.css';

type Suggestion = { id: string; label: string };
const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

export function AddressSearch({
  vi,
  disabled,
  onSelect,
}: {
  vi: boolean;
  disabled: boolean;
  onSelect: (point: { lat: number; lng: number }) => void;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Suggestion[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState('');
  const requestId = useRef(0);
  const id = useId();

  useEffect(
    () => () => {
      requestId.current++;
    },
    [],
  );

  useEffect(() => {
    const term = query.trim();
    if (term === selected && term) return;
    const request = ++requestId.current;
    if (term.length < 2) {
      setResults([]);
      setBusy(false);
      setMessage('');
      return;
    }
    const controller = new AbortController();
    setBusy(true);
    setMessage('');
    setResults([]);
    const timer = window.setTimeout(() => {
      void fetch(`${base}/profile/address-search?q=${encodeURIComponent(term)}`, {
        credentials: 'include',
        cache: 'no-store',
        signal: controller.signal,
      })
        .then(async (response) => {
          if (!response.ok) throw new Error('Search failed');
          return response.json();
        })
        .then((data) => {
          if (request === requestId.current) {
            setResults(data.suggestions);
            if (!data.suggestions.length)
              setMessage(vi ? 'Không tìm thấy địa chỉ.' : 'No address found.');
          }
        })
        .catch(() => {
          if (!controller.signal.aborted && request === requestId.current)
            setMessage(
              vi
                ? 'Không tìm được địa chỉ. Bạn vẫn có thể chọn vị trí trực tiếp trên bản đồ.'
                : 'Address search is unavailable. You can still choose a point on the map.',
            );
        })
        .finally(() => {
          if (request === requestId.current) setBusy(false);
        });
    }, 600);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, selected, vi]);

  async function choose(item: Suggestion) {
    const request = ++requestId.current;
    setSelected(item.label);
    setQuery(item.label);
    setResults([]);
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(
        `${base}/profile/address-search/place?id=${encodeURIComponent(item.id)}`,
        { credentials: 'include', cache: 'no-store' },
      );
      if (!response.ok) throw new Error('Place lookup failed');
      const point = (await response.json()) as { lat: number; lng: number };
      if (request === requestId.current) {
        onSelect(point);
        setMessage(
          vi
            ? 'Đã chọn vị trí. Hãy kiểm tra địa chỉ trước khi lưu.'
            : 'Location selected. Check the address before saving.',
        );
      }
    } catch {
      if (request === requestId.current)
        setMessage(
          vi
            ? 'Không lấy được vị trí. Hãy thử lại hoặc chọn trên bản đồ.'
            : 'Could not locate this address. Try again or select a point on the map.',
        );
    } finally {
      if (request === requestId.current) setBusy(false);
    }
  }

  return (
    <div
      className={styles.searchBox}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && results.length) {
          event.preventDefault();
          event.stopPropagation();
          setResults([]);
        }
      }}
    >
      <label htmlFor={id} className={styles.visuallyHidden}>
        {vi ? 'Tìm địa chỉ trên bản đồ' : 'Search for an address'}
      </label>
      <div className={styles.searchField}>
        <Input
          id={id}
          disabled={disabled}
          value={query}
          maxLength={200}
          autoComplete="off"
          placeholder={vi ? 'Tìm địa điểm, địa chỉ' : 'Search places or addresses'}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              if (results[0]) void choose(results[0]);
            }
          }}
          onChange={(event) => {
            requestId.current++;
            setSelected('');
            setQuery(event.target.value);
          }}
        />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m16 16 4 4" />
        </svg>
      </div>
      {busy && <p role="status">{vi ? 'Đang tìm địa chỉ…' : 'Searching…'}</p>}
      {message && <p role="status">{message}</p>}
      {results.length > 0 && (
        <ul
          className={styles.searchResults}
          aria-label={vi ? 'Gợi ý địa chỉ' : 'Address suggestions'}
        >
          {results.map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => void choose(item)}>
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
