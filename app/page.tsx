/* eslint-disable @next/next/no-img-element */
"use client";
import React, { useState, useEffect, FormEvent, useRef } from 'react';
import {
  Download,
  Link as LinkIcon,
  Video,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Terminal,
  Music,
  RefreshCw,
  ClipboardPaste,
  X,
  Heart,
  MessageCircle,
  Share2,
  Images,
  ExternalLink,
  Globe,
  Smartphone,
} from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface AndroidDownloaderBridge {
  downloadUrl: (url: string, fileName: string, mimeType: string) => void;
}

declare global {
  interface Window {
    AndroidDownloader?: AndroidDownloaderBridge;
  }
}

type PlatformId = 'tiktok' | 'ytmusic' | 'instagram' | 'facebook';

interface PlatformItem {
  id: PlatformId;
  label: string;
  heroHeading: string;
  heroHighlight: string;
  heroDesc: string;
  externalUrl?: string;
  siteName?: string;
  domain?: string;
  badges: { text: string }[];
}

interface TikTokResult {
  platform: string;
  title: string;
  thumbnail: string;
  hd?: string;
  sd?: string;
  audio?: string;
  images?: string[];
  type?: string;
  author?: {
    nickname: string;
    username: string;
    avatar?: string;
  };
  stats?: {
    likes: number;
    comments: number;
    shares: number;
    views: number;
  };
}

function PlatformIcon({ id, className = 'w-4 h-4' }: { id: PlatformId; className?: string }) {
  switch (id) {
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
        </svg>
      );
    case 'ytmusic':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 16.5c-3.58 0-6.5-2.92-6.5-6.5S8.42 5.5 12 5.5s6.5 2.92 6.5 6.5-2.92 6.5-6.5 6.5zm0-11.5c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm-1.5 7.5v-5l4.25 2.5-4.25 2.5z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6zm9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25zM12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
        </svg>
      );
  }
}

const PLATFORMS: PlatformItem[] = [
  {
    id: 'tiktok',
    label: 'TikTok',
    heroHeading: 'Unduh TikTok',
    heroHighlight: 'Kualitas HD.',
    heroDesc:
      'Bypass & unduh video dari TikTok tanpa watermark. Tersedia opsi Video HD, Slide Foto, dan Audio MP3. Cepat & aman.',
    badges: [
      { text: 'Ultra HD' },
      { text: 'Tanpa Watermark' },
      { text: 'Auto Audio MP3' },
    ],
  },
  {
    id: 'ytmusic',
    label: 'YT Music',
    heroHeading: 'Unduh Musik',
    heroHighlight: 'YouTube MP3.',
    heroDesc:
      'Cari judul lagu atau tempel link YouTube lewat MP3Juice untuk mengunduh audio MP3 dengan cepat & gratis.',
    externalUrl: 'https://v1.mp3juice.sc/',
    siteName: 'MP3Juice',
    domain: 'v1.mp3juice.sc',
    badges: [
      { text: 'Cari Judul Lagu' },
      { text: 'Audio MP3 Cepat' },
      { text: 'Gratis Tanpa Login' },
    ],
  },
  {
    id: 'instagram',
    label: 'Instagram',
    heroHeading: 'Unduh Instagram',
    heroHighlight: 'Reels & Foto.',
    heroDesc:
      'Unduh video Reels, Foto, Carousel, hingga IGTV dari Instagram kualitas asli melalui layanan FastDL.',
    externalUrl: 'https://fastdl.app/id3Uw',
    siteName: 'FastDL',
    domain: 'fastdl.app',
    badges: [
      { text: 'Reels & Video HD' },
      { text: 'Foto & Carousel' },
      { text: 'Cepat & Aman' },
    ],
  },
  {
    id: 'facebook',
    label: 'Facebook',
    heroHeading: 'Unduh Facebook',
    heroHighlight: 'Video Full HD.',
    heroDesc:
      'Unduh video Facebook dan FB Reels hingga resolusi Full HD 1080p / 2K / 4K menggunakan SnapSave.',
    externalUrl: 'https://snapsave.app/id',
    siteName: 'SnapSave',
    domain: 'snapsave.app',
    badges: [
      { text: 'Full HD 1080p / 4K' },
      { text: 'FB Reels & Video' },
      { text: 'Cepat & Praktis' },
    ],
  },
];

export default function App() {
  const [activePlatform, setActivePlatform] = useState<PlatformId>('tiktok');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TikTokResult | null>(null);
  const [error, setError] = useState('');

  const [downloadingUrl, setDownloadingUrl] = useState<string>('');
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const activeIndex = PLATFORMS.findIndex((p) => p.id === activePlatform);
  const currentPlatform = PLATFORMS[activeIndex] ?? PLATFORMS[0];

  const formatNumber = (num?: number) => {
    if (!num) return '0';
    if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
    if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
    return num.toLocaleString();
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        const match = text.match(/https?:\/\/[^\s]+/i);
        setUrl(match ? match[0] : text.trim());
        setError('');
        if (inputRef.current) inputRef.current.focus();
      }
    } catch {
      if (inputRef.current) inputRef.current.focus();
    }
  };

  const handleFetch = async (e: FormEvent) => {
    e.preventDefault();

    if (inputRef.current) {
      inputRef.current.blur();
    }

    const targetUrl = url.match(/https?:\/\/[^\s]+/i)?.[0] || url.trim();

    if (!targetUrl) {
      setError('Error: URL_TIDAK_DITEMUKAN. Masukkan target URL!');
      return;
    }

    if (!targetUrl.includes('tiktok.com')) {
      setError('Error: LINK_TIDAK_VALID. Silakan masukkan link khusus dari TikTok.');
      return;
    }

    setError('');
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl }),
      });

      const data = await res.json();

      if (!data.success) {
        setError(`Error: ${data.error}`);
        setLoading(false);
        return;
      }

      setResult(data.data);
    } catch {
      setError('Error: KONEKSI_GAGAL. Server tidak merespon.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setUrl('');
    setResult(null);
    setError('');
    setTimeout(() => {
      if (inputRef.current) inputRef.current.focus();
    }, 100);
  };

  const handleDownloadFile = async (
    downloadUrl: string | undefined,
    quality: string,
    type: string = 'video',
    customName?: string
  ) => {
    if (!downloadUrl) {
      setError(`Error: Format ${quality} tidak tersedia untuk konten ini.`);
      return;
    }

    let finalUrl = downloadUrl;
    if (finalUrl.startsWith('//')) {
      finalUrl = 'https:' + finalUrl;
    } else if (finalUrl.startsWith('/')) {
      finalUrl = 'https://www.tikwm.com' + finalUrl;
    }

    setDownloadingUrl(finalUrl);

    const rawTitle = customName || result?.title || 'Unduhan';
    const cleanTitle =
      rawTitle
        .replace(/[^a-zA-Z0-9 \-]/g, '')
        .trim()
        .replace(/\s+/g, '_')
        .substring(0, 40) || 'Unduhan';

    const extension = type === 'audio' ? 'mp3' : type === 'image' ? 'jpg' : 'mp4';
    const mimeType =
      type === 'audio'
        ? 'audio/mpeg'
        : type === 'image'
          ? 'image/jpeg'
          : 'video/mp4';
    const fileName = `${cleanTitle}_${quality}.${extension}`;

    // Jika dibuka dari APK Android WebView, langsung pakai native DownloadManager
    if (typeof window !== 'undefined' && window.AndroidDownloader) {
      try {
        window.AndroidDownloader.downloadUrl(finalUrl, fileName, mimeType);
      } finally {
        setDownloadingUrl('');
      }
      return;
    }

    try {
      const response = await fetch(finalUrl);
      if (!response.ok) throw new Error('CORS Terblokir');

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      const a = document.createElement('a');
      a.href = finalUrl;
      a.target = '_blank';
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setDownloadingUrl('');
    }
  };

  const badgeIcons = [CheckCircle2, ShieldCheck, Music];

  return (
    <div
      className="min-h-screen text-slate-300 font-mono selection:bg-[#06c8ff]/30 selection:text-cyan-50 overflow-x-hidden relative flex flex-col"
      style={{
        background:
          'radial-gradient(85% 55% at 50% 0%, #152036 0%, #0c1220 50%, #080c15 100%)',
      }}
    >
      {/* KUMPULAN CSS ANIMASI KUSTOM */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes panelFade {
          from { opacity: 0; transform: translateY(14px) scale(0.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-9px); }
        }
        @keyframes textGradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes pulseGlow {
          0%, 100% { opacity: 0.22; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.08); }
        }
        @keyframes shine {
          from { transform: translateX(-100%); }
          to { transform: translateX(200%); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.75s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          opacity: 0;
        }
        .animate-panel-fade {
          animation: panelFade 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-float {
          animation: float 4s ease-in-out infinite;
        }
        .animate-text-gradient {
          background-size: 200% auto;
          animation: textGradient 4s linear infinite;
        }
        .animate-pulse-glow {
          animation: pulseGlow 6s ease-in-out infinite;
        }
        .btn-shine {
          position: relative;
          overflow: hidden;
        }
        .btn-shine::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 50%;
          height: 100%;
          background: linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(255,255,255,0.22) 50%, rgba(255,255,255,0) 100%);
          transform: skewX(-20deg) translateX(-150%);
          animation: shine 3.2s infinite;
        }
        .delay-100 { animation-delay: 100ms; }
        .delay-200 { animation-delay: 200ms; }
        .delay-300 { animation-delay: 300ms; }
        .delay-400 { animation-delay: 400ms; }
      `,
        }}
      />

      {/* BACKGROUND ORBS MELAYANG — WARNA SESUAI LOGO (BIRU -> CYAN -> HIJAU MINT) */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] md:w-[30vw] md:h-[30vw] bg-[#2563ff]/20 blur-[120px] rounded-full animate-pulse-glow pointer-events-none -z-10"></div>
      <div
        className="absolute top-[38%] right-[-10%] w-[42vw] h-[42vw] md:w-[26vw] md:h-[26vw] bg-[#3ef59b]/15 blur-[120px] rounded-full animate-pulse-glow pointer-events-none -z-10"
        style={{ animationDelay: '3s' }}
      ></div>

      {/* NAVBAR */}
      <header className="bg-[#0b101d]/70 backdrop-blur-xl border-b border-slate-800/60 sticky top-0 z-50 shadow-[0_4px_30px_rgba(6,200,240,0.08)] transition-all duration-300">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between animate-fade-in-up">
          <button
            type="button"
            onClick={() => setActivePlatform('tiktok')}
            className="flex items-center gap-3 group cursor-pointer"
          >
            <div className="w-9 h-9 md:w-10 md:h-10 bg-[#0e1627] border border-[#06d6f0]/30 rounded-xl overflow-hidden flex items-center justify-center shadow-[0_0_16px_rgba(6,200,240,0.25)] group-hover:shadow-[0_0_24px_rgba(62,245,155,0.4)] group-hover:border-[#3ef59b]/60 transition-all duration-500">
              <img
                src="/icon-square.png"
                alt="Za_Downloader Logo"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            </div>
            <h1 className="font-bold text-lg md:text-xl tracking-wider text-white transition-colors duration-300">
              Za_
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3b82f6] via-[#06d6f0] to-[#3ef59b] animate-text-gradient">
                Downloader
              </span>
            </h1>
          </button>

          {installPrompt && (
            <button
              type="button"
              onClick={handleInstallApp}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-sans font-semibold text-white bg-gradient-to-r from-[#2563eb] via-[#06b6d4] to-[#22c55e] hover:brightness-110 shadow-[0_0_16px_rgba(6,200,240,0.3)] transition-all active:scale-95 cursor-pointer"
            >
              <Smartphone size={14} />
              <span>Install App</span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-4xl w-full mx-auto px-4 py-8 md:py-12 relative z-10 flex-1">
        {/* HERO SECTION */}
        <div key={`hero-${activePlatform}`} className="text-center mb-7 md:mb-9 animate-panel-fade">
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 tracking-tight">
            {currentPlatform.heroHeading} <br className="md:hidden" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2563ff] via-[#06d6f0] to-[#3ef59b] animate-text-gradient cursor-default">
              {currentPlatform.heroHighlight}
            </span>
          </h2>
          <p className="text-sm md:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            {currentPlatform.heroDesc}
          </p>
        </div>

        {/* PEMILIH 4 PLATFORM (SLIDING PILL SESUAI WARNA LOGO) */}
        <div className="animate-fade-in-up delay-200 max-w-2xl mx-auto mb-6">
          <div className="p-1.5 rounded-2xl bg-[#0e1526]/80 backdrop-blur-md border border-slate-800/80 shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
            <div className="relative grid grid-cols-4">
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-1/4 rounded-xl bg-gradient-to-r from-[#2563ff]/25 via-[#06d6f0]/20 to-[#3ef59b]/25 border border-[#06d6f0]/40 shadow-[0_0_20px_rgba(6,214,240,0.2)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ transform: `translateX(${activeIndex * 100}%)` }}
              />
              {PLATFORMS.map((platform) => {
                const isActive = activePlatform === platform.id;
                return (
                  <button
                    key={platform.id}
                    type="button"
                    onClick={() => setActivePlatform(platform.id)}
                    className={`relative z-10 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2.5 px-1 sm:px-2 rounded-xl text-[11px] sm:text-sm font-sans font-semibold transition-colors duration-200 cursor-pointer select-none ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <PlatformIcon
                      id={platform.id}
                      className={`w-4 h-4 transition-all duration-300 ${
                        isActive ? 'text-[#3ef59b] scale-110' : ''
                      }`}
                    />
                    <span className="truncate">{platform.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* WORKSPACE AREA */}
        <div key={activePlatform} className="animate-panel-fade">
          {activePlatform === 'tiktok' ? (
            <>
              {/* INPUT CARD TIKTOK */}
              <div className="bg-[#0f172a]/55 backdrop-blur-md rounded-2xl shadow-[0_0_30px_rgba(0,0,0,0.55)] border border-slate-800/80 p-3 md:p-5 mb-8 max-w-2xl mx-auto relative overflow-hidden group hover:border-[#06d6f0]/50 hover:shadow-[0_0_40px_rgba(6,214,240,0.18)] transition-all duration-500">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-[#2563ff] via-[#06d6f0] to-[#3ef59b] opacity-40 group-hover:opacity-100 transition-opacity duration-700"></div>

                <form
                  onSubmit={handleFetch}
                  className="flex flex-col md:flex-row gap-3 md:gap-4 relative z-10"
                >
                  <div className="relative flex-1 group/input">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <LinkIcon className="h-5 w-5 text-slate-500 group-focus-within/input:text-[#06d6f0] group-focus-within/input:scale-110 transition-all duration-300" />
                    </div>
                    <input
                      ref={inputRef}
                      type="text"
                      value={url}
                      onChange={(e) => {
                        const val = e.target.value;
                        const match = val.match(/https?:\/\/[^\s]+/i);
                        setUrl(match ? match[0] : val);
                      }}
                      placeholder="Paste URL video TikTok di sini..."
                      className="w-full pl-12 pr-28 py-4 md:py-3.5 bg-[#090f1d]/85 border border-slate-700/60 rounded-xl focus:outline-none focus:border-[#06d6f0] focus:ring-2 focus:ring-[#06d6f0]/20 transition-all text-slate-100 placeholder:text-slate-500 font-sans text-base shadow-inner"
                      required
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      {url ? (
                        <button
                          type="button"
                          onClick={() => {
                            setUrl('');
                            inputRef.current?.focus();
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                          title="Hapus URL"
                        >
                          <X size={16} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handlePaste}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-[#06d6f0] bg-[#0c2138]/80 border border-[#06d6f0]/30 hover:bg-[#0f2f4d] hover:text-white transition-all shadow-sm active:scale-95 cursor-pointer"
                          title="Tempel dari Clipboard"
                        >
                          <ClipboardPaste size={13} />
                          <span>Tempel</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-shine bg-gradient-to-r from-[#2563eb] via-[#06b6d4] to-[#22c55e] hover:brightness-110 text-white font-bold py-4 md:py-3.5 px-8 rounded-xl transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2 md:min-w-[160px] shadow-[0_0_22px_rgba(6,182,212,0.4)] hover:shadow-[0_0_32px_rgba(62,245,155,0.45)] hover:-translate-y-1 active:translate-y-0 active:scale-95 font-sans text-base cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Memproses...
                      </>
                    ) : (
                      <>
                        <Zap
                          size={18}
                          className="animate-bounce"
                          style={{ animationDuration: '2s' }}
                        />
                        Mulai
                      </>
                    )}
                  </button>
                </form>
                {error && (
                  <p className="text-red-400 text-xs md:text-sm mt-4 ml-2 font-medium flex items-center gap-1.5">
                    <Terminal size={14} /> {error}
                  </p>
                )}
              </div>

              {/* FEATURES BADGES */}
              {!result && !loading && (
                <div className="flex flex-wrap justify-center gap-3 md:gap-5 mt-8 md:mt-12">
                  {currentPlatform.badges.map((item, idx) => {
                    const Icon = badgeIcons[idx % badgeIcons.length];
                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-2 text-slate-200/85 bg-[#0f172a]/70 backdrop-blur-sm px-4 py-2.5 rounded-xl border border-slate-800/70 hover:bg-[#132038] hover:border-[#06d6f0]/40 hover:text-[#3ef59b] hover:-translate-y-1 hover:scale-105 transition-all duration-300 cursor-default animate-float shadow-lg"
                        style={{ animationDelay: `${idx * 0.2}s` }}
                      >
                        <Icon className="h-4 w-4 text-[#06d6f0]" />
                        <span className="text-xs md:text-sm font-semibold tracking-wide">
                          {item.text}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* RESULT CARD TIKTOK */}
              {result && (
                <div className="max-w-2xl mx-auto bg-[#0f172a]/70 backdrop-blur-xl rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-[#06d6f0]/25 overflow-hidden animate-panel-fade font-sans">
                  <div className="flex flex-col sm:flex-row p-1.5 gap-1.5">
                    {/* Thumbnail / Media Info */}
                    <div className="sm:w-2/5 relative rounded-xl overflow-hidden bg-[#090e1a] flex-shrink-0 group">
                      <img
                        src={result.thumbnail}
                        alt="Thumbnail"
                        className="w-full h-48 sm:h-full object-cover sm:opacity-85 sm:mix-blend-luminosity group-hover:mix-blend-normal group-hover:opacity-100 group-hover:scale-110 transition-all duration-700 ease-out"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#090e1a]/90 via-[#0f172a]/20 to-transparent"></div>
                      <div className="absolute top-3 left-3 bg-[#0c1425]/85 backdrop-blur-md border border-[#06d6f0]/40 text-[#06d6f0] text-[10px] md:text-xs font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 shadow-lg">
                        {result.type === 'images' ? (
                          <>
                            <Images size={12} className="text-[#3ef59b]" />
                            Slide Foto
                          </>
                        ) : (
                          <>
                            <Video size={12} className="animate-pulse" />
                            {result.platform}
                          </>
                        )}
                      </div>
                    </div>

                    {/* Details & Actions */}
                    <div className="p-4 md:p-5 sm:w-3/5 flex flex-col justify-between bg-[#0d1526]/50 rounded-xl">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                          <div className="flex items-center gap-2 bg-[#3ef59b]/10 px-2.5 py-1 rounded-md border border-[#3ef59b]/35">
                            <span className="w-2 h-2 rounded-full bg-[#3ef59b] animate-[pulse_1.5s_ease-in-out_infinite] shadow-[0_0_8px_rgba(62,245,155,0.8)]"></span>
                            <span className="text-[10px] md:text-xs text-[#3ef59b] font-bold tracking-wider">
                              BERHASIL
                            </span>
                          </div>

                          {result.stats && (
                            <div className="flex items-center gap-2.5 text-slate-400 text-[11px] font-mono">
                              <span className="flex items-center gap-1" title="Suka">
                                <Heart size={12} className="text-rose-400" />{' '}
                                {formatNumber(result.stats.likes)}
                              </span>
                              <span className="flex items-center gap-1" title="Komentar">
                                <MessageCircle size={12} className="text-[#06d6f0]" />{' '}
                                {formatNumber(result.stats.comments)}
                              </span>
                              <span className="flex items-center gap-1" title="Bagikan">
                                <Share2 size={12} className="text-[#3ef59b]" />{' '}
                                {formatNumber(result.stats.shares)}
                              </span>
                            </div>
                          )}
                        </div>

                        {result.author && (
                          <div className="flex items-center gap-2.5 mb-2.5 bg-[#090f1d]/70 p-2 rounded-xl border border-slate-800/80">
                            {result.author.avatar ? (
                              <img
                                src={result.author.avatar}
                                alt="Author"
                                className="w-7 h-7 rounded-full object-cover border border-[#06d6f0]/50"
                              />
                            ) : (
                              <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center text-[#06d6f0] font-bold text-xs">
                                {result.author.nickname?.charAt(0) || 'U'}
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-semibold text-slate-200 truncate">
                                {result.author.nickname}
                              </div>
                              {result.author.username && (
                                <div className="text-[10px] text-[#06d6f0]/80 truncate">
                                  @{result.author.username}
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        <h3 className="font-bold text-base md:text-lg text-white line-clamp-2 mb-2 leading-snug">
                          {result.title}
                        </h3>
                        <p className="text-xs text-slate-400/80 mb-4 font-mono">
                          Pilih format unduhan di bawah 👇
                        </p>
                      </div>

                      {/* PILIHAN UNDUHAN FOTO SLIDE ATAU VIDEO */}
                      {result.type === 'images' &&
                      result.images &&
                      result.images.length > 0 ? (
                        <div className="flex flex-col gap-2.5">
                          <div className="flex items-center justify-between text-xs text-slate-300 mb-1">
                            <span className="flex items-center gap-1.5 font-bold text-[#06d6f0]">
                              <Images size={14} /> Total {result.images.length} Gambar
                            </span>
                          </div>

                          <div className="max-h-52 overflow-y-auto pr-1 space-y-2">
                            {result.images.map((imgUrl, index) => (
                              <div
                                key={index}
                                className="flex items-center justify-between gap-3 p-2 bg-[#090f1d]/80 rounded-xl border border-slate-800/70 hover:border-[#06d6f0]/40 transition-all"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <img
                                    src={imgUrl}
                                    alt={`Foto ${index + 1}`}
                                    className="w-9 h-9 object-cover rounded-lg border border-slate-700/60"
                                  />
                                  <span className="text-xs font-medium text-slate-200 truncate">
                                    Foto #{index + 1}
                                  </span>
                                </div>
                                <button
                                  onClick={() =>
                                    handleDownloadFile(
                                      imgUrl,
                                      `Foto_${index + 1}`,
                                      'image'
                                    )
                                  }
                                  disabled={downloadingUrl === imgUrl}
                                  className="px-3 py-1.5 bg-gradient-to-r from-[#2563eb] via-[#06b6d4] to-[#22c55e] hover:brightness-110 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 disabled:opacity-50 cursor-pointer"
                                >
                                  {downloadingUrl === imgUrl ? (
                                    <Loader2 size={13} className="animate-spin" />
                                  ) : (
                                    <Download size={13} />
                                  )}
                                  Unduh
                                </button>
                              </div>
                            ))}
                          </div>

                          {result.audio && (
                            <button
                              onClick={() =>
                                handleDownloadFile(result.audio, 'MP3', 'audio')
                              }
                              disabled={downloadingUrl === result.audio}
                              className="group w-full bg-[#0d1829] hover:bg-[#13233b] text-[#3ef59b] font-medium py-2.5 px-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 border border-[#3ef59b]/35 disabled:opacity-70 text-sm hover:-translate-y-1 active:scale-95 cursor-pointer"
                            >
                              {downloadingUrl === result.audio ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <Music size={16} />
                              )}
                              Unduh Musik Sound (MP3)
                            </button>
                          )}

                          <button
                            onClick={handleClear}
                            className="group w-full bg-transparent hover:bg-slate-800/50 text-slate-400 hover:text-[#06d6f0] font-medium py-2 px-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 text-xs active:scale-95 cursor-pointer"
                          >
                            <RefreshCw
                              size={14}
                              className="group-hover:rotate-180 transition-transform duration-500"
                            />
                            Unduh Konten Lainnya
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2.5">
                          {/* 1. Tombol HD */}
                          <button
                            onClick={() => handleDownloadFile(result.hd, 'HD')}
                            disabled={downloadingUrl === result.hd}
                            className="btn-shine group w-full bg-gradient-to-r from-[#2563eb] via-[#06b6d4] to-[#22c55e] hover:brightness-110 text-white font-semibold py-2.5 md:py-3 px-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_18px_rgba(6,182,212,0.35)] hover:shadow-[0_8px_25px_rgba(62,245,155,0.4)] border border-[#06d6f0]/40 disabled:opacity-70 text-sm md:text-base hover:-translate-y-1 active:translate-y-0 active:scale-95 cursor-pointer"
                          >
                            {downloadingUrl === result.hd ? (
                              <Loader2 size={18} className="animate-spin" />
                            ) : (
                              <Download
                                size={18}
                                className="group-hover:translate-y-1 transition-transform duration-300"
                              />
                            )}
                            Unduh HD
                          </button>

                          {/* 2. Tombol SD */}
                          <button
                            onClick={() => handleDownloadFile(result.sd, 'SD')}
                            disabled={downloadingUrl === result.sd}
                            className="group w-full bg-slate-800/90 hover:bg-slate-700/90 text-slate-200 font-medium py-2.5 md:py-3 px-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 border border-slate-700 disabled:opacity-70 text-sm md:text-base hover:-translate-y-1 active:translate-y-0 active:scale-95 hover:border-[#2563ff]/60 hover:shadow-[0_5px_15px_rgba(0,0,0,0.3)] cursor-pointer"
                          >
                            {downloadingUrl === result.sd ? (
                              <Loader2 size={18} className="animate-spin" />
                            ) : (
                              <Download
                                size={18}
                                className="group-hover:translate-y-1 transition-transform duration-300 text-slate-400 group-hover:text-white"
                              />
                            )}
                            Unduh Standar (SD)
                          </button>

                          {/* 3. Tombol Audio (MP3) */}
                          <button
                            onClick={() =>
                              handleDownloadFile(result.audio, 'MP3', 'audio')
                            }
                            disabled={downloadingUrl === result.audio}
                            className="group w-full bg-[#0d1829] hover:bg-[#13233b] text-[#3ef59b] font-medium py-2.5 md:py-3 px-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 border border-[#3ef59b]/35 disabled:opacity-70 text-sm md:text-base hover:-translate-y-1 active:translate-y-0 active:scale-95 hover:border-[#3ef59b]/70 hover:shadow-[0_5px_20px_rgba(62,245,155,0.2)] cursor-pointer"
                          >
                            {downloadingUrl === result.audio ? (
                              <Loader2 size={18} className="animate-spin" />
                            ) : (
                              <Music
                                size={18}
                                className="group-hover:scale-125 transition-transform duration-300"
                              />
                            )}
                            Unduh Audio (MP3)
                          </button>

                          {/* 4. Tombol Unduh URL Lainnya */}
                          <button
                            onClick={handleClear}
                            className="group w-full bg-transparent hover:bg-slate-800/50 text-slate-400 hover:text-[#06d6f0] font-medium py-2 md:py-2.5 px-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 text-xs md:text-sm mt-1 active:scale-95 cursor-pointer"
                          >
                            <RefreshCw
                              size={14}
                              className="group-hover:rotate-180 transition-transform duration-500"
                            />
                            Unduh Video Lainnya
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              {/* CARD LINK EKSTERNAL (YT MUSIC / INSTAGRAM / FACEBOOK) */}
              <div className="bg-[#0f172a]/55 backdrop-blur-md rounded-2xl shadow-[0_0_30px_rgba(0,0,0,0.55)] border border-slate-800/80 p-5 md:p-6 mb-8 max-w-2xl mx-auto relative overflow-hidden group hover:border-[#06d6f0]/50 hover:shadow-[0_0_40px_rgba(6,214,240,0.18)] transition-all duration-500 font-sans">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-[#2563ff] via-[#06d6f0] to-[#3ef59b] opacity-45 group-hover:opacity-100 transition-opacity duration-700"></div>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#2563ff]/20 via-[#06d6f0]/15 to-[#3ef59b]/20 border border-[#06d6f0]/35 flex items-center justify-center text-[#06d6f0] shrink-0 shadow-[0_0_20px_rgba(6,214,240,0.15)]">
                      <PlatformIcon id={currentPlatform.id} className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-base md:text-lg font-bold text-white">
                        {currentPlatform.label} via {currentPlatform.siteName}
                      </h3>
                      <p className="text-xs text-slate-400 font-mono flex items-center gap-1.5 mt-1">
                        <Globe size={12} className="text-[#3ef59b]" />
                        <span>{currentPlatform.domain}</span>
                      </p>
                    </div>
                  </div>

                  <a
                    href={currentPlatform.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-shine bg-gradient-to-r from-[#2563eb] via-[#06b6d4] to-[#22c55e] hover:brightness-110 text-white font-bold py-3.5 px-7 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_22px_rgba(6,182,212,0.4)] hover:shadow-[0_0_32px_rgba(62,245,155,0.45)] hover:-translate-y-1 active:translate-y-0 active:scale-95 text-sm md:text-base shrink-0"
                  >
                    <span>Buka {currentPlatform.siteName}</span>
                    <ExternalLink size={16} />
                  </a>
                </div>
              </div>

              {/* FEATURES BADGES MELAYANG */}
              <div className="flex flex-wrap justify-center gap-3 md:gap-5 mt-8 md:mt-12">
                {currentPlatform.badges.map((item, idx) => {
                  const Icon = badgeIcons[idx % badgeIcons.length];
                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-2 text-slate-200/85 bg-[#0f172a]/70 backdrop-blur-sm px-4 py-2.5 rounded-xl border border-slate-800/70 hover:bg-[#132038] hover:border-[#06d6f0]/40 hover:text-[#3ef59b] hover:-translate-y-1 hover:scale-105 transition-all duration-300 cursor-default animate-float shadow-lg"
                      style={{ animationDelay: `${idx * 0.2}s` }}
                    >
                      <Icon className="h-4 w-4 text-[#06d6f0]" />
                      <span className="text-xs md:text-sm font-semibold tracking-wide">
                        {item.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </main>

      {/* FOOTER */}
      <footer className="mt-16 py-6 border-t border-slate-800/50 text-center text-xs text-slate-500 font-sans">
        <p>
          © {new Date().getFullYear()} Za_Downloader • TikTok, YouTube Music,
          Instagram &amp; Facebook
        </p>
      </footer>
    </div>
  );
}
