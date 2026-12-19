"use client";
import { useEffect } from 'react';

export default function PwaRegister() {
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator &&
      window.isSecureContext
    ) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Abaikan jika browser memblokir pendaftaran service worker
      });
    }
  }, []);

  return null;
}
