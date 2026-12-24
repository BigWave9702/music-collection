'use client';
import { useEffect, useRef, useState } from 'react';
import styles from './address.module.css';
import { AddressSearch } from './address-search';

type Point = { lat: number; lng: number };
type MapInstance = {
  on(name: string, callback: (event: { lngLat: Point }) => void): void;
  remove(): void;
  addControl(control: unknown, position?: string): void;
  flyTo(options: object): void;
};
type MarkerInstance = {
  setLngLat(point: [number, number]): MarkerInstance;
  addTo(map: MapInstance): MarkerInstance;
  on(name: string, callback: () => void): void;
  getLngLat(): Point;
};
type MapLibre = {
  Map: new (options: object) => MapInstance;
  Marker: new (options: object) => MarkerInstance;
  NavigationControl: new () => unknown;
};
declare global {
  interface Window {
    maplibregl?: MapLibre;
  }
}

let loading: Promise<MapLibre> | undefined;
function loadMapLibre(): Promise<MapLibre> {
  if (window.maplibregl) return Promise.resolve(window.maplibregl);
  if (!loading) {
    loading = new Promise<MapLibre>((resolve, reject) => {
      const script = document.createElement('script');
      const timeout = window.setTimeout(fail, 15000);
      function fail() {
        window.clearTimeout(timeout);
        script.remove();
        reject(new Error('MapLibre unavailable'));
      }
      script.src = 'https://unpkg.com/maplibre-gl@5.6.2/dist/maplibre-gl.js';
      script.async = true;
      script.onload = () => {
        window.clearTimeout(timeout);
        if (window.maplibregl) resolve(window.maplibregl);
        else fail();
      };
      script.onerror = fail;
      document.head.appendChild(script);
      if (!document.getElementById('maplibre-css')) {
        const link = document.createElement('link');
        link.id = 'maplibre-css';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/maplibre-gl@5.6.2/dist/maplibre-gl.css';
        document.head.appendChild(link);
      }
    }).catch((error) => {
      loading = undefined;
      throw error;
    });
  }
  return loading;
}

export function AddressMap({
  value,
  onChange,
  vi,
  target,
}: {
  value: Point | null;
  onChange: (point: Point) => void;
  vi: boolean;
  target?: Point | null;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const initial = useRef(value);
  const onChangeRef = useRef(onChange);
  const selectRef = useRef<((point: Point) => void) | null>(null);
  const [status, setStatus] = useState('');
  const [ready, setReady] = useState(false);
  onChangeRef.current = onChange;
  useEffect(() => {
    let active = true;
    let map: MapInstance | undefined;
    let marker: MarkerInstance | undefined;
    setStatus('');
    setReady(false);
    void loadMapLibre()
      .then((lib) => {
        if (!active || !mapRef.current) return;
        const center = initial.current ?? { lat: 16.0471, lng: 108.2068 };
        map = new lib.Map({
          container: mapRef.current,
          style: 'https://tiles.openfreemap.org/styles/liberty',
          center: [center.lng, center.lat],
          zoom: initial.current ? 16 : 5,
        });
        map.addControl(new lib.NavigationControl(), 'bottom-right');
        const createMarker = (point: Point) => {
          if (!map) return;
          marker = new lib.Marker({ draggable: true }).setLngLat([point.lng, point.lat]).addTo(map);
          marker.on('dragend', () => {
            const location = marker?.getLngLat();
            if (location) onChangeRef.current({ lat: location.lat, lng: location.lng });
          });
        };
        selectRef.current = (point) => {
          if (marker) marker.setLngLat([point.lng, point.lat]);
          else createMarker(point);
          map?.flyTo({ center: [point.lng, point.lat], zoom: 16 });
          onChangeRef.current(point);
        };
        setReady(true);
        if (initial.current) createMarker(initial.current);
        map.on('click', (event) => {
          const point = event.lngLat;
          if (marker) marker.setLngLat([point.lng, point.lat]);
          else createMarker(point);
          onChangeRef.current({ lat: point.lat, lng: point.lng });
        });
        map.on('error', () => {
          if (active)
            setStatus(
              vi
                ? 'Không tải được một phần bản đồ. Hãy kiểm tra kết nối mạng và thử lại.'
                : 'Could not load part of the map. Check your connection and try again.',
            );
        });
      })
      .catch(() => {
        if (active)
          setStatus(
            vi
              ? 'Không tải được bản đồ. Hãy kiểm tra kết nối mạng và thử lại.'
              : 'Could not load the map. Check your connection and try again.',
          );
      });
    return () => {
      active = false;
      selectRef.current = null;
      map?.remove();
    };
  }, [vi]);
  useEffect(() => {
    if (ready && target) selectRef.current?.(target);
  }, [ready, target]);
  return (
    <div className={styles.mapBox}>
      <div
        ref={mapRef}
        className={styles.map}
        aria-label={vi ? 'Bản đồ chọn vị trí' : 'Choose a location on the map'}
      />
      <AddressSearch vi={vi} disabled={!ready} onSelect={(point) => selectRef.current?.(point)} />
      {status && (
        <p className={styles.mapError} role="alert">
          {status}
        </p>
      )}
    </div>
  );
}
