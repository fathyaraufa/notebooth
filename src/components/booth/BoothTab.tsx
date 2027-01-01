import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Upload,
  FlipHorizontal2,
  Trash2,
  ArrowRight,
  RotateCcw,
  Square,
  LayoutGrid,
  Rows3,
  Rows4,
  Crop,
  Square as FrameIcon,
  Image as PolaroidIcon,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { getSlotCount, useNoteBoothStore } from '../../store/useNoteBoothStore';
import { playShutterSound } from '../../lib/export';
import { applyFilterToCanvas } from '../../lib/filters';
import { StripLayout } from '../../types';
import { PhotoCropModal } from './PhotoCropModal';

type PreviewBgPattern = 'dots' | 'grid' | 'solid';

const LAYOUT_OPTIONS: { id: StripLayout; label: string; icon: typeof Rows4 }[] = [
  { id: 'strip-3', label: '3 Strip', icon: Rows3 },
  { id: 'strip-4', label: '4 Strip', icon: Rows4 },
  { id: 'grid-4', label: '2×2 Grid', icon: LayoutGrid },
  { id: 'polaroid', label: 'Polaroid', icon: PolaroidIcon },
  { id: 'frame-1', label: 'Bingkai 1', icon: FrameIcon },
];

const PREVIEW_BG_OPTIONS: { id: PreviewBgPattern; label: string }[] = [
  { id: 'dots', label: 'Dot' },
  { id: 'grid', label: 'Grid' },
  { id: 'solid', label: 'Polos' },
];

function getPreviewBgStyle(pattern: PreviewBgPattern): React.CSSProperties {
  if (pattern === 'dots') {
    return {
      backgroundColor: 'var(--bg-subtle)',
      backgroundImage:
        'radial-gradient(color-mix(in srgb, var(--text) 18%, transparent) 1.4px, transparent 1.4px)',
      backgroundSize: '20px 20px',
    };
  }
  if (pattern === 'grid') {
    return {
      backgroundColor: 'var(--bg-subtle)',
      backgroundImage:
        'linear-gradient(to right, color-mix(in srgb, var(--text) 10%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--text) 10%, transparent) 1px, transparent 1px)',
      backgroundSize: '24px 24px',
    };
  }
  return {
    backgroundColor: 'var(--bg-subtle)',
  };
}

export function BoothTab() {
  const layout = useNoteBoothStore((s) => s.layout);
  const setLayout = useNoteBoothStore((s) => s.setLayout);
  const photos = useNoteBoothStore((s) => s.photos);
  const setPhotoAt = useNoteBoothStore((s) => s.setPhotoAt);
  const swapPhotos = useNoteBoothStore((s) => s.swapPhotos);
  const clearPhotos = useNoteBoothStore((s) => s.clearPhotos);
  const setActiveTab = useNoteBoothStore((s) => s.setActiveTab);
  const settings = useNoteBoothStore((s) => s.settings);
  const updateSettings = useNoteBoothStore((s) => s.updateSettings);

  const slotCount = getSlotCount(layout);
  const filledCount = photos.filter(Boolean).length;

  const [mode, setMode] = useState<'camera' | 'upload'>('camera');
  const [previewBg, setPreviewBg] = useState<PreviewBgPattern>('dots');
  const [streamError, setStreamError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isAutoShooting, setIsAutoShooting] = useState(false);
  const [targetSlot, setTargetSlot] = useState<number | null>(null);
  const [showFlash, setShowFlash] = useState(false);
  const [cropState, setCropState] = useState<{
    src: string;
    slotIdx: number;
  } | null>(null);
  const [dragFromIdx, setDragFromIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cancelRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadSlotRef = useRef<number>(0);
  const camWrapRef = useRef<HTMLDivElement | null>(null);
  const [camBox, setCamBox] = useState<{ w: number; h: number } | null>(null);

  // Keep camera preview strictly 4:3 (exact match to photostrip slots)
  useEffect(() => {
    const el = camWrapRef.current;
    if (!el || mode !== 'camera') return;
    const TARGET_RATIO = 4 / 3;
    const recalc = () => {
      const availW = el.clientWidth - 24;
      const availH = el.clientHeight - 24;
      if (availW <= 0 || availH <= 0) return;
      let w = availW;
      let h = w / TARGET_RATIO;
      if (h > availH) {
        h = availH;
        w = h * TARGET_RATIO;
      }
      setCamBox({ w: Math.floor(w), h: Math.floor(h) });
    };
    recalc();
    const ro = new ResizeObserver(recalc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mode]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  }, []);

  useEffect(() => {
    if (mode !== 'camera') {
      stopCamera();
      return;
    }
    let mounted = true;
    setStreamError(null);

    const start = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setStreamError('Browser ini tidak mendukung akses kamera.');
          return;
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 960 },
            facingMode: 'user',
          },
          audio: false,
        });
        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraReady(true);
      } catch {
        if (mounted) {
          setStreamError(
            'Izin kamera ditolak atau tidak ditemukan webcam. Kamu tetap bisa pakai mode Upload Foto!'
          );
        }
      }
    };

    void start();
    return () => {
      mounted = false;
      stopCamera();
    };
  }, [mode, stopCamera]);

  const captureFrame = useCallback((): string | null => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return null;

    const raw = applyFilterToCanvas(
      video,
      'normal',
      960,
      720,
      settings.mirrorCamera
    );

    if (settings.flashEnabled) {
      setShowFlash(true);
      window.setTimeout(() => setShowFlash(false), 360);
    }
    if (settings.soundEnabled) {
      playShutterSound();
    }

    return raw.toDataURL('image/jpeg', 0.92);
  }, [settings.mirrorCamera, settings.flashEnabled, settings.soundEnabled]);

  const runCountdown = (seconds: number): Promise<boolean> => {
    return new Promise((resolve) => {
      let current = seconds;
      setCountdown(current);
      const tick = () => {
        if (cancelRef.current) {
          setCountdown(null);
          resolve(false);
          return;
        }
        current -= 1;
        if (current <= 0) {
          setCountdown(null);
          resolve(true);
        } else {
          setCountdown(current);
          window.setTimeout(tick, 1000);
        }
      };
      window.setTimeout(tick, 1000);
    });
  };

  const shootSequence = useCallback(async () => {
    if (!cameraReady || isAutoShooting) return;

    const currentPhotos = useNoteBoothStore.getState().photos;

    // Manual mode (no countdown): snap 1 photo immediately into the next empty slot
    if (settings.countdownSeconds === 0) {
      const nextEmpty = currentPhotos.findIndex((p) => !p);
      if (nextEmpty === -1) return;
      const frame = captureFrame();
      if (frame) setPhotoAt(nextEmpty, frame);
      return;
    }

    cancelRef.current = false;
    setIsAutoShooting(true);

    const slotsToShoot: number[] = [];
    for (let i = 0; i < slotCount; i++) {
      if (!currentPhotos[i]) slotsToShoot.push(i);
    }
    if (slotsToShoot.length === 0) {
      for (let i = 0; i < slotCount; i++) slotsToShoot.push(i);
    }

    for (const slotIdx of slotsToShoot) {
      if (cancelRef.current) break;
      setTargetSlot(slotIdx);
      const ok = await runCountdown(settings.countdownSeconds);
      if (!ok || cancelRef.current) break;
      const frame = captureFrame();
      if (frame) setPhotoAt(slotIdx, frame);
      await new Promise((r) => window.setTimeout(r, 450));
    }

    setTargetSlot(null);
    setIsAutoShooting(false);
  }, [cameraReady, isAutoShooting, slotCount, settings.countdownSeconds, captureFrame, setPhotoAt]);

  const shootSingleSlot = useCallback(
    async (slotIdx: number) => {
      if (mode !== 'camera') {
        setMode('camera');
        return;
      }
      if (!cameraReady || isAutoShooting) return;
      if (settings.countdownSeconds === 0) {
        const frame = captureFrame();
        if (frame) setPhotoAt(slotIdx, frame);
        return;
      }
      cancelRef.current = false;
      setIsAutoShooting(true);
      setTargetSlot(slotIdx);
      const ok = await runCountdown(settings.countdownSeconds);
      if (ok && !cancelRef.current) {
        const frame = captureFrame();
        if (frame) setPhotoAt(slotIdx, frame);
      }
      setTargetSlot(null);
      setIsAutoShooting(false);
    },
    [mode, cameraReady, isAutoShooting, settings.countdownSeconds, captureFrame, setPhotoAt]
  );

  const cancelShooting = () => {
    cancelRef.current = true;
    setCountdown(null);
    setTargetSlot(null);
    setIsAutoShooting(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.code === 'Space' &&
        mode === 'camera' &&
        cameraReady &&
        !isAutoShooting &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        void shootSequence();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, cameraReady, isAutoShooting, shootSequence]);

  const handleFileForSlot = (file: File, slotIdx: number, openCrop = true) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (openCrop) {
          setCropState({ src: reader.result, slotIdx });
        } else {
          setPhotoAt(slotIdx, reader.result);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerUploadSlot = (slotIdx: number) => {
    uploadSlotRef.current = slotIdx;
    fileInputRef.current?.click();
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    if (files.length === 1) {
      handleFileForSlot(files[0], uploadSlotRef.current, true);
    } else {
      Array.from(files)
        .slice(0, slotCount)
        .forEach((file, offset) => {
          const idx = (uploadSlotRef.current + offset) % slotCount;
          handleFileForSlot(file, idx, false);
        });
    }
    e.target.value = '';
  };

  return (
    <div className="h-full overflow-y-auto lg:overflow-hidden p-3 sm:p-4 lg:p-5">
      <div className="max-w-7xl lg:h-full mx-auto flex flex-col lg:grid lg:grid-cols-[1fr_270px] xl:grid-cols-[1fr_290px] gap-4 lg:min-h-0">
        {/* Left: Clean Main Camera / Upload Area */}
        <div className="flex flex-col gap-3 shrink-0 lg:shrink lg:min-h-0 min-w-0">
          {/* Controls bar */}
          <div className="nb-card-sm p-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMode('camera')}
                className="nb-btn px-3 py-1.5 flex items-center gap-1.5 font-mono-note text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: mode === 'camera' ? 'var(--accent)' : 'var(--bg)',
                  color: mode === 'camera' ? 'var(--accent-text)' : 'var(--text)',
                }}
              >
                <Camera className="w-3.5 h-3.5" />
                Kamera
              </button>
              <button
                type="button"
                onClick={() => setMode('upload')}
                className="nb-btn px-3 py-1.5 flex items-center gap-1.5 font-mono-note text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: mode === 'upload' ? 'var(--accent)' : 'var(--bg)',
                  color: mode === 'upload' ? 'var(--accent-text)' : 'var(--text)',
                }}
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Foto
              </button>
            </div>

            <div className="flex items-center gap-2">
              {LAYOUT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = layout === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLayout(opt.id)}
                    className="nb-btn px-2.5 py-1.5 flex items-center gap-1.5 font-mono-note text-[11px] font-semibold cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--highlight)' : 'var(--bg)',
                      color: active ? '#1f1e1c' : 'var(--text)',
                    }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Camera Viewport */}
          {mode === 'camera' ? (
            <div className="nb-card p-3 sm:p-4 flex flex-col gap-3 lg:flex-1 lg:min-h-0">
              {/* Patterned Backdrop + Exact 4:3 Viewfinder */}
              <div
                ref={camWrapRef}
                className="relative w-full aspect-[4/3] lg:aspect-auto lg:flex-1 lg:min-h-[240px] flex items-center justify-center overflow-hidden rounded-md p-2 lg:p-0"
                style={getPreviewBgStyle(previewBg)}
              >
                <div
                  onClick={() => {
                    if (
                      settings.countdownSeconds === 0 &&
                      cameraReady &&
                      !isAutoShooting &&
                      filledCount < slotCount
                    ) {
                      void shootSequence();
                    }
                  }}
                  title={
                    settings.countdownSeconds === 0 && filledCount < slotCount
                      ? 'Klik untuk langsung jepret 1 foto'
                      : undefined
                  }
                  className="nb-cam-frame relative overflow-hidden border-2 flex items-center justify-center"
                  style={{
                    width: camBox ? camBox.w : '100%',
                    height: camBox ? camBox.h : 'auto',
                    aspectRatio: camBox ? undefined : '4 / 3',
                    borderColor: 'var(--border)',
                    backgroundColor: '#111111',
                    borderRadius: 'var(--btn-radius)',
                    boxShadow: '0 10px 28px rgba(0,0,0,0.16)',
                    cursor:
                      settings.countdownSeconds === 0 &&
                      cameraReady &&
                      filledCount < slotCount
                        ? 'pointer'
                        : 'default',
                  }}
                >
                  {streamError ? (
                    <div className="p-6 text-center text-neutral-200 max-w-md space-y-3">
                      <Camera className="w-10 h-10 mx-auto opacity-50" />
                      <p className="text-sm">{streamError}</p>
                      <button
                        type="button"
                        onClick={() => setMode('upload')}
                        className="nb-btn px-4 py-2 font-mono-note text-xs font-semibold cursor-pointer"
                        style={{
                          backgroundColor: 'var(--highlight)',
                          color: '#1f1e1c',
                        }}
                      >
                        Pindah ke Upload Foto
                      </button>
                    </div>
                  ) : (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                      style={{
                        transform: settings.mirrorCamera ? 'scaleX(-1)' : 'none',
                      }}
                    />
                  )}

                  {/* Framing guide */}
                  {cameraReady && (
                    <div className="pointer-events-none absolute inset-3 border border-dashed border-white/25" />
                  )}

                  {/* Countdown moved outside the viewfinder to the right patterned area */}

                  {/* Screen Flash */}
                  {showFlash && (
                    <div className="absolute inset-0 bg-white animate-flash pointer-events-none" />
                  )}
                </div>

                {/* Countdown Panel on Right Side of Patterned Backdrop */}
                {countdown !== null && (
                  <div
                    className="nb-card absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-20 px-3 py-2 sm:px-4 sm:py-3 flex flex-col items-center gap-0.5 pointer-events-none select-none min-w-[68px] sm:min-w-[84px]"
                    style={{
                      backgroundColor: 'var(--surface)',
                      color: 'var(--text)',
                    }}
                  >
                    {targetSlot !== null && (
                      <span
                        className="font-mono-note text-[9px] sm:text-[10px] font-bold uppercase tracking-wider"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Pose {targetSlot + 1}/{slotCount}
                      </span>
                    )}
                    <span
                      className="font-mono-note text-4xl sm:text-6xl font-bold leading-none tabular-nums"
                      style={{ color: 'var(--accent)' }}
                    >
                      {countdown}
                    </span>
                  </div>
                )}
              </div>

              {/* Camera Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings({ mirrorCamera: !settings.mirrorCamera })
                    }
                    className="nb-btn px-3 py-2 flex items-center gap-1.5 font-mono-note text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: settings.mirrorCamera
                        ? 'var(--bg-subtle)'
                        : 'var(--bg)',
                    }}
                  >
                    <FlipHorizontal2 className="w-4 h-4" />
                    Mirror: {settings.mirrorCamera ? 'ON' : 'OFF'}
                  </button>

                  {/* Preview Background Pattern Toggle */}
                  <div className="flex items-center gap-1">
                    {PREVIEW_BG_OPTIONS.map((bgOpt) => {
                      const active = previewBg === bgOpt.id;
                      return (
                        <button
                          key={bgOpt.id}
                          type="button"
                          onClick={() => setPreviewBg(bgOpt.id)}
                          title={`Background preview: ${bgOpt.label}`}
                          className="nb-btn px-2 py-1.5 font-mono-note text-[10.5px] font-semibold cursor-pointer"
                          style={{
                            backgroundColor: active
                              ? 'var(--accent)'
                              : 'var(--bg)',
                            color: active
                              ? 'var(--accent-text)'
                              : 'var(--text)',
                          }}
                        >
                          {bgOpt.label}
                        </button>
                      );
                    })}
                  </div>

                  <span
                    className="font-mono-note text-xs hidden xl:inline"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {settings.countdownSeconds === 0
                      ? 'Manual · Klik preview / Spasi'
                      : `Countdown ${settings.countdownSeconds}d · Spasi`}
                  </span>
                </div>

                {isAutoShooting ? (
                  <button
                    type="button"
                    onClick={cancelShooting}
                    className="nb-btn px-5 py-2.5 flex items-center gap-2 font-mono-note text-xs font-bold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--danger)',
                      color: '#fff',
                    }}
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                    Stop
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={
                      !cameraReady ||
                      (settings.countdownSeconds === 0 && filledCount === slotCount)
                    }
                    onClick={() => void shootSequence()}
                    className="nb-btn px-6 py-2.5 flex items-center gap-2 font-mono-note text-xs font-bold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-text)',
                    }}
                  >
                    <Camera className="w-4 h-4" />
                    {settings.countdownSeconds === 0
                      ? filledCount === slotCount
                        ? 'Semua Slot Penuh'
                        : `Jepret Pose ${filledCount + 1}/${slotCount}`
                      : filledCount > 0 && filledCount < slotCount
                      ? `Foto Slot Kosong (${slotCount - filledCount})`
                      : filledCount === slotCount
                      ? 'Ulang Semua Pose'
                      : `Mulai Foto (${slotCount} Pose)`}
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Upload Mode Grid */
            <div className="nb-card p-3 sm:p-4 flex flex-col gap-3 lg:flex-1 lg:min-h-0 lg:overflow-y-auto">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-mono-note font-bold text-sm">
                    Upload Foto per Slot
                  </h2>
                  <p
                    className="text-xs"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Klik slot untuk pilih foto, atau seret (drag &amp; drop) langsung dari folder.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => triggerUploadSlot(0)}
                  className="nb-btn px-3 py-1.5 font-mono-note text-xs font-semibold cursor-pointer flex items-center gap-1.5"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-text)',
                  }}
                >
                  <Upload className="w-3.5 h-3.5" />
                  Pilih Sekaligus
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {Array.from({ length: slotCount }).map((_, idx) => {
                  const photo = photos[idx];
                  const isDragOver = dragOverIdx === idx && dragFromIdx !== null && dragFromIdx !== idx;
                  return (
                    <div
                      key={idx}
                      draggable={Boolean(photo)}
                      onDragStart={(e) => {
                        if (!photo) return;
                        setDragFromIdx(idx);
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData('text/plain', String(idx));
                      }}
                      onDragEnd={() => {
                        setDragFromIdx(null);
                        setDragOverIdx(null);
                      }}
                      onClick={() => triggerUploadSlot(idx)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragFromIdx !== null && dragOverIdx !== idx) {
                          setDragOverIdx(idx);
                        }
                      }}
                      onDragLeave={() => {
                        if (dragOverIdx === idx) setDragOverIdx(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const from = dragFromIdx;
                        setDragFromIdx(null);
                        setDragOverIdx(null);
                        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                          handleFileForSlot(e.dataTransfer.files[0], idx);
                          return;
                        }
                        if (from !== null && from !== idx) {
                          swapPhotos(from, idx);
                        }
                      }}
                      className="relative aspect-[4/3] border-2 border-dashed cursor-pointer overflow-hidden flex flex-col items-center justify-center group transition-all"
                      style={{
                        borderColor: isDragOver
                          ? 'var(--accent)'
                          : photo
                          ? 'var(--border)'
                          : 'var(--border-muted)',
                        borderStyle: photo || isDragOver ? 'solid' : 'dashed',
                        backgroundColor: 'var(--bg)',
                        outline: isDragOver ? '2px dashed var(--accent)' : 'none',
                        outlineOffset: '2px',
                        opacity: dragFromIdx === idx ? 0.55 : 1,
                      }}
                    >
                      {photo ? (
                        <>
                          <img
                            src={photo}
                            alt={`Slot ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCropState({ src: photo, slotIdx: idx });
                              }}
                              className="p-1.5 bg-white text-black border border-white cursor-pointer flex items-center gap-1 font-mono-note text-[10px] font-bold"
                              title="Atur posisi & zoom"
                            >
                              <Crop className="w-3.5 h-3.5" />
                              Atur
                            </button>
                            <span className="font-mono-note text-xs text-white font-semibold px-2 py-1 border border-white">
                              Ganti
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPhotoAt(idx, null);
                              }}
                              className="p-1.5 bg-red-600 text-white border border-white cursor-pointer"
                              title="Hapus slot"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <div
                          className="text-center p-4 space-y-1.5"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          <Upload className="w-6 h-6 mx-auto" />
                          <p className="font-mono-note text-xs font-semibold">
                            Slot #{idx + 1}
                          </p>
                          <p className="text-[11px]">Klik atau drop foto</p>
                        </div>
                      )}
                      <span
                        className="absolute top-2 left-2 px-1.5 py-0.5 font-mono-note text-[10px] font-bold"
                        style={{
                          backgroundColor: 'var(--surface)',
                          color: 'var(--text)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        0{idx + 1}
                      </span>
                      {photo && (
                        <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              swapPhotos(idx, idx - 1);
                            }}
                            className="p-0.5 bg-white text-black border border-black cursor-pointer disabled:opacity-35"
                            title="Geser ke slot sebelumnya"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === slotCount - 1}
                            onClick={(e) => {
                              e.stopPropagation();
                              swapPhotos(idx, idx + 1);
                            }}
                            className="p-0.5 bg-white text-black border border-black cursor-pointer disabled:opacity-35"
                            title="Geser ke slot berikutnya"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={onFileInputChange}
          />
        </div>

        {/* Right: Mini Preview Panel */}
        <aside className="nb-card p-3.5 flex flex-col gap-3 shrink-0 lg:shrink lg:min-h-0 lg:h-full">
          <div className="flex items-center justify-between shrink-0">
            <div>
              <h2 className="font-mono-note font-bold text-sm">Mini Preview</h2>
              <p
                className="font-mono-note text-[11px]"
                style={{ color: 'var(--text-muted)' }}
              >
                {filledCount} / {slotCount} foto terisi
              </p>
            </div>
            {filledCount > 0 && (
              <button
                type="button"
                onClick={clearPhotos}
                className="nb-btn p-1.5 cursor-pointer"
                style={{ backgroundColor: 'var(--bg)' }}
                title="Hapus semua foto"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto flex items-center justify-center py-1">
            <div
              className={`border-2 w-full ${
                layout === 'polaroid'
                  ? 'p-2 pb-8'
                  : layout === 'frame-1'
                  ? 'p-3.5'
                  : 'p-2'
              }`}
              style={{
                backgroundColor: '#ffffff',
                borderColor: 'var(--border)',
                maxWidth:
                  layout === 'grid-4'
                    ? 230
                    : layout === 'polaroid' || layout === 'frame-1'
                    ? 210
                    : layout === 'strip-4'
                    ? 122
                    : 152,
              }}
            >
              <div
                className={
                  layout === 'grid-4'
                    ? 'grid grid-cols-2 gap-1.5'
                    : 'flex flex-col gap-1.5'
                }
              >
                {Array.from({ length: slotCount }).map((_, idx) => {
                  const photo = photos[idx];
                  const isDragOver =
                    dragOverIdx === idx &&
                    dragFromIdx !== null &&
                    dragFromIdx !== idx;
                  const PrevIcon = layout === 'grid-4' ? ChevronLeft : ChevronUp;
                  const NextIcon = layout === 'grid-4' ? ChevronRight : ChevronDown;
                  return (
                    <div
                      key={idx}
                      draggable={Boolean(photo)}
                      onDragStart={(e) => {
                        if (!photo) return;
                        setDragFromIdx(idx);
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData('text/plain', String(idx));
                      }}
                      onDragEnd={() => {
                        setDragFromIdx(null);
                        setDragOverIdx(null);
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragFromIdx !== null && dragOverIdx !== idx) {
                          setDragOverIdx(idx);
                        }
                      }}
                      onDragLeave={() => {
                        if (dragOverIdx === idx) setDragOverIdx(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const from = dragFromIdx;
                        setDragFromIdx(null);
                        setDragOverIdx(null);
                        if (from !== null && from !== idx) {
                          swapPhotos(from, idx);
                        }
                      }}
                      className="relative aspect-[4/3] overflow-hidden group border transition-all"
                      style={{
                        borderColor: isDragOver ? '#2563eb' : '#d4d4d8',
                        backgroundColor: '#f4f4f5',
                        outline: isDragOver ? '2px dashed #2563eb' : 'none',
                        outlineOffset: '1px',
                        opacity: dragFromIdx === idx ? 0.5 : 1,
                        cursor: photo ? 'grab' : 'default',
                      }}
                    >
                      {photo ? (
                        <img
                          src={photo}
                          alt={`Preview ${idx + 1}`}
                          draggable={false}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-mono-note text-[10px] text-neutral-400">
                          0{idx + 1}
                        </div>
                      )}

                      {/* Quick reorder arrows (left edge) */}
                      {photo && (
                        <div className="absolute top-1 left-1 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              swapPhotos(idx, idx - 1);
                            }}
                            className="p-0.5 bg-white/95 text-black cursor-pointer disabled:opacity-30"
                            title="Tukar ke sebelumnya"
                          >
                            <PrevIcon className="w-2.5 h-2.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === slotCount - 1}
                            onClick={(e) => {
                              e.stopPropagation();
                              swapPhotos(idx, idx + 1);
                            }}
                            className="p-0.5 bg-white/95 text-black cursor-pointer disabled:opacity-30"
                            title="Tukar ke berikutnya"
                          >
                            <NextIcon className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      )}

                      <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 pt-3">
                        {photo && (
                          <button
                            type="button"
                            onClick={() => setCropState({ src: photo, slotIdx: idx })}
                            className="p-1 bg-white text-black cursor-pointer"
                            title="Geser / zoom foto"
                          >
                            <Crop className="w-3 h-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void shootSingleSlot(idx)}
                          className="p-1 bg-white text-black cursor-pointer"
                          title="Retake dengan kamera"
                        >
                          <RotateCcw className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerUploadSlot(idx)}
                          className="p-1 bg-white text-black cursor-pointer"
                          title="Ganti dari galeri"
                        >
                          <Upload className="w-3 h-3" />
                        </button>
                        {photo && (
                          <button
                            type="button"
                            onClick={() => setPhotoAt(idx, null)}
                            className="p-1 bg-red-600 text-white cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              {layout !== 'frame-1' && (
                <div
                  className={`text-center font-mono-note text-[9px] tracking-widest text-neutral-500 ${
                    layout === 'polaroid' ? 'pt-3' : 'pt-1.5'
                  }`}
                >
                  NOTEBOOTH
                </div>
              )}
            </div>
          </div>

          <div className="space-y-1.5 shrink-0">
            <button
              type="button"
              disabled={filledCount === 0}
              onClick={() => setActiveTab('editor')}
              className="nb-btn w-full py-2.5 flex items-center justify-center gap-2 font-mono-note text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-text)',
              }}
            >
              <span>Lanjut ke Edit Strip</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <p
              className="text-[10px] font-mono-note text-center leading-tight"
              style={{ color: 'var(--text-muted)' }}
            >
              Drag slot atau pakai panah untuk tukar urutan.
            </p>
          </div>
        </aside>
      </div>
      {cropState && (
        <PhotoCropModal
          src={cropState.src}
          slotNumber={cropState.slotIdx + 1}
          onCancel={() => setCropState(null)}
          onConfirm={(croppedUrl) => {
            setPhotoAt(cropState.slotIdx, croppedUrl);
            setCropState(null);
          }}
        />
      )}
    </div>
  );
}
