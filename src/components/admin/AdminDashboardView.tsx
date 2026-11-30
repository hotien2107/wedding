'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { WEDDING_EVENTS, EVENT_LIST, COUPLE_INFO } from '@/data/weddingData';
import { Guest, EventId, GatePhotoKey } from '@/types/wedding';
import { TopNavigation } from '@/components/common/TopNavigation';
import { useGuest } from '@/context/GuestContext';
import { normalizeWeddingImageUrl, parseBatchImageUrls } from '@/lib/drive';
import {
  Users,
  Images,
  MessageSquareHeart,
  BarChart3,
  Lock,
  Plus,
  Download,
  Copy,
  Check,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  UploadCloud,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Trash2,
  FolderOpen,
  Link2,
  Layers,
  Info,
  Save,
  Frame,
  FileJson,
} from 'lucide-react';

type AdminTab = 'gates' | 'album' | 'guests' | 'wishes' | 'stats';

const GATE_SLOT_META: {
  key: GatePhotoKey;
  badge: string;
  accentColor: string;
  accentDark: string;
  accentLight: string;
  suggestedFileName: string;
}[] = [
  {
    key: 'main',
    badge: 'Bìa Thiệp Chính & Phong Bì',
    accentColor: '#C97B63',
    accentDark: '#9A5844',
    accentLight: '#FDF8F5',
    suggestedFileName: '/photos/cong-chinh.jpg',
  },
  {
    key: 'nha-gai',
    badge: 'Nhà Gái • Lễ Vu Quy (20/12/2026)',
    accentColor: '#E8B4B8',
    accentDark: '#B87A80',
    accentLight: '#FDF6F7',
    suggestedFileName: '/photos/cong-nha-gai.jpg',
  },
  {
    key: 'nha-trai',
    badge: 'Nhà Trai • Lễ Thành Hôn (27/12/2026)',
    accentColor: '#8A9A7B',
    accentDark: '#5E6E50',
    accentLight: '#F4F7F2',
    suggestedFileName: '/photos/cong-nha-trai.jpg',
  },
  {
    key: 'bao-hy',
    badge: 'Lễ Báo Hỷ • Tiệc Báo Hỷ (31/12/2026)',
    accentColor: '#D4AF6A',
    accentDark: '#9E7B3B',
    accentLight: '#FCF9F2',
    suggestedFileName: '/photos/cong-bao-hy.jpg',
  },
];

export function AdminDashboardView() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const {
    guests,
    addGuest,
    rsvps,
    wishes,
    toggleWishApproval,
    gatePhotos,
    updateGatePhoto,
    localServerFiles,
    serverSavedAt,
    isSavingServer,
    savePhotosConfigToServer,
    uploadLocalFilesToServer,
    photos,
    updatePhotos,
    addPhoto,
    addPhotosBatch,
    deletePhoto,
    pageViews,
  } = useGuest();

  // Password Gate State (default password: "2012" or "admin")
  const [unlocked, setUnlocked] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [passwordError, setPasswordError] = useState<string>('');

  // Default to 'gates' so the owner immediately sees Ảnh cổng Nhà gái, Nhà trai, Lễ báo hỷ & Bìa chính
  const [activeTab, setActiveTab] = useState<AdminTab>('gates');

  // Local draft inputs for each of the 4 Gate Photo cards
  const [gateDrafts, setGateDrafts] = useState<
    Record<GatePhotoKey, { url: string; bannerUrl: string; caption: string }>
  >({
    main: {
      url: gatePhotos.main.url,
      bannerUrl: gatePhotos.main.bannerUrl || gatePhotos.main.url,
      caption: gatePhotos.main.caption || '',
    },
    'nha-gai': {
      url: gatePhotos['nha-gai'].url,
      bannerUrl: gatePhotos['nha-gai'].bannerUrl || gatePhotos['nha-gai'].url,
      caption: gatePhotos['nha-gai'].caption || '',
    },
    'nha-trai': {
      url: gatePhotos['nha-trai'].url,
      bannerUrl: gatePhotos['nha-trai'].bannerUrl || gatePhotos['nha-trai'].url,
      caption: gatePhotos['nha-trai'].caption || '',
    },
    'bao-hy': {
      url: gatePhotos['bao-hy'].url,
      bannerUrl: gatePhotos['bao-hy'].bannerUrl || gatePhotos['bao-hy'].url,
      caption: gatePhotos['bao-hy'].caption || '',
    },
  });

  const [savedGateToast, setSavedGateToast] = useState<GatePhotoKey | null>(null);

  useEffect(() => {
    setGateDrafts({
      main: {
        url: gatePhotos.main.url,
        bannerUrl: gatePhotos.main.bannerUrl || gatePhotos.main.url,
        caption: gatePhotos.main.caption || '',
      },
      'nha-gai': {
        url: gatePhotos['nha-gai'].url,
        bannerUrl: gatePhotos['nha-gai'].bannerUrl || gatePhotos['nha-gai'].url,
        caption: gatePhotos['nha-gai'].caption || '',
      },
      'nha-trai': {
        url: gatePhotos['nha-trai'].url,
        bannerUrl: gatePhotos['nha-trai'].bannerUrl || gatePhotos['nha-trai'].url,
        caption: gatePhotos['nha-trai'].caption || '',
      },
      'bao-hy': {
        url: gatePhotos['bao-hy'].url,
        bannerUrl: gatePhotos['bao-hy'].bannerUrl || gatePhotos['bao-hy'].url,
        caption: gatePhotos['bao-hy'].caption || '',
      },
    });
  }, [gatePhotos]);

  // Guest Creation & Copy States
  const [newGuestName, setNewGuestName] = useState<string>('');
  const [newGuestHonorific, setNewGuestHonorific] = useState<string>('anh/chị');
  const [newGuestEvents, setNewGuestEvents] = useState<EventId[]>(['nha-trai', 'bao-hy']);
  const [newlyAddedGuestId, setNewlyAddedGuestId] = useState<string | null>(null);
  const [copiedGuestId, setCopiedGuestId] = useState<string | null>(null);

  // Album Upload (Single + Batch paths/URLs + Local File Upload) & Drag-and-Drop States
  const [uploadMode, setUploadMode] = useState<'single' | 'batch'>('single');
  const [newPhotoUrl, setNewPhotoUrl] = useState<string>('');
  const [newPhotoAlt, setNewPhotoAlt] = useState<string>('');
  const [newPhotoEvent, setNewPhotoEvent] = useState<EventId>('nha-gai');
  const [newPhotoRatio, setNewPhotoRatio] = useState<'landscape' | 'portrait' | 'square'>('portrait');

  // Batch multi-line input
  const [batchDriveUrls, setBatchDriveUrls] = useState<string>('');
  const [batchAltPrefix, setBatchAltPrefix] = useState<string>(
    `Ảnh cưới ${COUPLE_INFO.groomShort} & ${COUPLE_INFO.brideShort}`
  );
  const [batchSuccessCount, setBatchSuccessCount] = useState<number | null>(null);
  const [draggedPhotoIdx, setDraggedPhotoIdx] = useState<number | null>(null);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = passwordInput.trim().toLowerCase();
    if (cleaned === '2012' || cleaned === 'admin' || cleaned === 'damcuoi') {
      setUnlocked(true);
      setPasswordError('');
    } else {
      setPasswordError('Mật khẩu chưa đúng. Nhập "2012" hoặc "admin".');
    }
  };

  // Save a Gate Photo slot (`main`, `nha-gai`, `nha-trai`, `bao-hy`) directly to Next.js Server JSON
  const handleSaveGateSlot = async (key: GatePhotoKey) => {
    const draft = gateDrafts[key];
    if (!draft.url.trim()) return;
    await updateGatePhoto(key, {
      url: draft.url.trim(),
      bannerUrl: draft.bannerUrl.trim() || draft.url.trim(),
      caption: draft.caption.trim(),
    });
    setSavedGateToast(key);
    setTimeout(() => setSavedGateToast(null), 2500);
  };

  // Upload a local image file from computer into `public/photos/` for a specific Gate Photo slot
  const handleUploadGateFile = async (
    key: GatePhotoKey,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const savedPaths = await uploadLocalFilesToServer(files, key);
    if (savedPaths.length > 0) {
      const firstPath = savedPaths[0];
      setGateDrafts((prev) => ({
        ...prev,
        [key]: {
          ...prev[key],
          url: firstPath,
          bannerUrl: firstPath,
        },
      }));
      await updateGatePhoto(key, {
        url: firstPath,
        bannerUrl: firstPath,
        caption: gateDrafts[key].caption,
      });
      setSavedGateToast(key);
      setTimeout(() => setSavedGateToast(null), 2500);
    }
    e.target.value = '';
  };

  // Upload multiple local image files from computer into `public/photos/` and add their paths to Album
  const handleUploadAlbumFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const savedPaths = await uploadLocalFilesToServer(files, 'album');
    if (savedPaths.length > 0) {
      const added = addPhotosBatch(
        savedPaths.join('\n'),
        newPhotoAlt.trim() ||
          `Ảnh cưới ${WEDDING_EVENTS[newPhotoEvent].name} – ${COUPLE_INFO.groomShort} & ${COUPLE_INFO.brideShort}`,
        newPhotoEvent,
        newPhotoRatio
      );
      setBatchSuccessCount(added.length);
      setTimeout(() => setBatchSuccessCount(null), 3000);
    }
    e.target.value = '';
  };

  // Live preview of normalized path/URL
  const singlePreview = React.useMemo(() => {
    if (!newPhotoUrl.trim()) return null;
    return normalizeWeddingImageUrl(newPhotoUrl);
  }, [newPhotoUrl]);

  const batchPreviewList = React.useMemo(() => {
    if (!batchDriveUrls.trim()) return [];
    return parseBatchImageUrls(batchDriveUrls);
  }, [batchDriveUrls]);

  // 1. Add Single Photo path
  const handleAddSinglePhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhotoUrl.trim()) return;
    addPhoto(
      newPhotoUrl.trim(),
      newPhotoAlt.trim() ||
        `Khoảnh khắc ${WEDDING_EVENTS[newPhotoEvent].name} – ${COUPLE_INFO.groomShort} & ${COUPLE_INFO.brideShort}`,
      newPhotoEvent,
      newPhotoRatio
    );
    setNewPhotoUrl('');
    setNewPhotoAlt('');
    setBatchSuccessCount(1);
    setTimeout(() => setBatchSuccessCount(null), 2500);
  };

  // 2. Add Batch Photo paths
  const handleAddBatchPhotos = (e: React.FormEvent) => {
    e.preventDefault();
    if (batchPreviewList.length === 0) return;
    const added = addPhotosBatch(
      batchDriveUrls,
      batchAltPrefix.trim() || `Ảnh cưới ${COUPLE_INFO.groomShort} & ${COUPLE_INFO.brideShort}`,
      newPhotoEvent,
      newPhotoRatio
    );
    setBatchDriveUrls('');
    setBatchSuccessCount(added.length);
    setTimeout(() => setBatchSuccessCount(null), 3000);
  };

  const handleTogglePhotoVisible = (photoId: string) => {
    const updated = photos.map((p) => (p.id === photoId ? { ...p, visible: !p.visible } : p));
    updatePhotos(updated);
  };

  const handleChangePhotoEvent = (photoId: string, eventId: EventId) => {
    const updated = photos.map((p) => (p.id === photoId ? { ...p, eventId } : p));
    updatePhotos(updated);
  };

  const handleChangePhotoRatio = (
    photoId: string,
    aspectRatio: 'landscape' | 'portrait' | 'square'
  ) => {
    const updated = photos.map((p) => (p.id === photoId ? { ...p, aspectRatio } : p));
    updatePhotos(updated);
  };

  const handleMovePhotoOrder = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= photos.length) return;
    const copy = [...photos];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    const reordered = copy.map((p, idx) => ({ ...p, order: idx + 1 }));
    updatePhotos(reordered);
  };

  const handleExportPhotosJson = () => {
    const payload = {
      updatedAt: new Date().toISOString(),
      gatePhotos,
      albumPhotos: photos,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'photosConfig.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // 3. Create New Personalized Guest Link
  const handleCreateGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGuestName.trim() || newGuestEvents.length === 0) return;

    const created = addGuest(newGuestName.trim(), newGuestHonorific, newGuestEvents);
    setNewlyAddedGuestId(created.id);
    setNewGuestName('');
    setTimeout(() => setNewlyAddedGuestId(null), 2200);
  };

  const handleCopyGuestLink = (guestItem: Guest) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const fullUrl = `${origin}/thiep/${guestItem.slug}-${guestItem.token}`;
    navigator.clipboard?.writeText(fullUrl).catch(() => {});
    setCopiedGuestId(guestItem.id);
    setTimeout(() => {
      setCopiedGuestId(null);
    }, 2000);
  };

  const handleExportExcelCsv = () => {
    const headers = [
      'Tên khách mời',
      'Xưng hô',
      'Link cá nhân',
      'Sự kiện được mời',
      'RSVP Nhà Gái',
      'RSVP Nhà Trai',
      'RSVP Báo Hỷ',
    ];
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const rows = guests.map((g) => {
      const link = `${origin}/thiep/${g.slug}-${g.token}`;
      const invited = g.invitedEvents.map((id) => WEDDING_EVENTS[id]?.name).join(' | ');
      const rGai = g.rsvp?.['nha-gai']
        ? `${g.rsvp['nha-gai'].attending} (+${g.rsvp['nha-gai'].companions})`
        : 'Chưa phản hồi';
      const rTrai = g.rsvp?.['nha-trai']
        ? `${g.rsvp['nha-trai'].attending} (+${g.rsvp['nha-trai'].companions})`
        : 'Chưa phản hồi';
      const rBaoHy = g.rsvp?.['bao-hy']
        ? `${g.rsvp['bao-hy'].attending} (+${g.rsvp['bao-hy'].companions})`
        : 'Chưa phản hồi';
      return [g.name, g.honorific || 'anh/chị', link, invited, rGai, rTrai, rBaoHy]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',');
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'danh-sach-khach-moi-rsvp.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Calculate Event RSVP Statistics
  const eventStats = EVENT_LIST.map((ev) => {
    const eventRsvps = rsvps.filter((r) => r.eventId === ev.id && r.attending === 'yes');
    const guestCount = eventRsvps.length;
    const totalAttendees = eventRsvps.reduce((sum, r) => sum + 1 + (r.companions || 0), 0);
    const invitedCount = guests.filter((g) => g.invitedEvents.includes(ev.id)).length;
    return {
      event: ev,
      guestCount,
      totalAttendees,
      invitedCount,
    };
  });

  const maxAttendees = Math.max(10, ...eventStats.map((s) => s.totalAttendees));

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#F5F0E8] text-[#3A322A]">
        <TopNavigation />
        <main
          id="main-content"
          className="mx-auto flex min-h-[calc(100vh-60px)] max-w-md flex-col justify-center px-4 py-12"
        >
          <div className="rounded-3xl border border-[#D9CDB8] bg-[#FFFDF9] p-8 shadow-xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C97B63]/15 text-[#C97B63]">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="heading-card mt-4 text-center text-2xl text-[#3A322A]">
              Trang Quản Trị Thiệp Cưới
            </h1>
            <p className="mt-2 text-center text-xs sm:text-sm text-[#9A8C76]">
              Trang quản trị ẩn dành riêng cho {COUPLE_INFO.groomShort} &amp; {COUPLE_INFO.brideShort}.
            </p>

            <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#3A322A]"
                >
                  Mật khẩu bảo vệ
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  placeholder="Nhập 2012 hoặc admin"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D9CDB8] bg-white px-4 py-3 text-sm text-[#3A322A] focus:border-[#C97B63] focus:outline-none"
                />
                <p className="mt-1.5 text-xs text-[#9A8C76]">
                  Mật khẩu mở nhanh: <code className="font-bold text-[#C97B63]">2012</code>
                </p>
              </div>

              {passwordError && (
                <p role="alert" className="text-xs font-medium text-[#B23A2E]">
                  {passwordError}
                </p>
              )}

              <button
                type="submit"
                className="w-full rounded-full bg-[#3A322A] py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-[#C97B63]"
              >
                Mở Quản Trị
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#3A322A]">
      <TopNavigation />

      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row gap-6 px-4 py-8 sm:px-6">
        {/* Left Sidebar Navigation */}
        <aside className="w-full lg:w-64 shrink-0">
          <div className="sticky top-20 rounded-2xl border border-[#D9CDB8] bg-[#FFFDF9] p-4 shadow-sm">
            <div className="border-b border-[#D9CDB8]/60 pb-3 mb-3 px-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C97B63]">
                  React Server (/admin)
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#8A9A7B]/25 px-2 py-0.5 text-[10px] font-semibold text-[#5E6E50]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#5E6E50]" />
                  {isSavingServer ? 'Đang lưu...' : 'JSON Server'}
                </span>
              </div>
              <h1 className="font-serif text-lg font-semibold text-[#3A322A] mt-1">
                {COUPLE_INFO.groomShort} &amp; {COUPLE_INFO.brideShort}
              </h1>
              <p className="mt-0.5 text-[11px] text-[#9A8C76]">
                Lưu trực tiếp vào <code>src/data/photosConfig.json</code>
              </p>
            </div>

            <nav aria-label="Menu quản trị" className="space-y-1.5">
              {[
                { id: 'gates', label: 'Ảnh cổng 3 lễ & Bìa', icon: Frame, count: 4 },
                { id: 'album', label: 'Album ảnh cưới', icon: Images, count: photos.length },
                { id: 'guests', label: 'Link khách mời riêng', icon: Users, count: guests.length },
                { id: 'wishes', label: 'Duyệt lời chúc', icon: MessageSquareHeart, count: wishes.length },
                { id: 'stats', label: 'Thống kê & File JSON', icon: BarChart3 },
              ].map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id as AdminTab)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-left text-xs sm:text-sm font-medium transition ${
                      active
                        ? 'bg-[#3A322A] text-white shadow-sm'
                        : 'text-[#3A322A]/80 hover:bg-[#F5F0E8]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] ${
                          active ? 'bg-white/20 text-white' : 'bg-[#F5F0E8] text-[#9A8C76]'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 border-t border-[#D9CDB8]/60 pt-3 space-y-2">
              <button
                type="button"
                onClick={() => void savePhotosConfigToServer()}
                disabled={isSavingServer}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#C97B63] px-3 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#3A322A] disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{isSavingServer ? 'Đang ghi file...' : 'Lưu cấu hình vào Server'}</span>
              </button>
              <button
                type="button"
                onClick={handleExportPhotosJson}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#D9CDB8] bg-[#F5F0E8] px-3 py-2 text-xs font-medium text-[#3A322A] transition hover:bg-white"
              >
                <FileJson className="h-3.5 w-3.5 text-[#C97B63]" />
                <span>Tải photosConfig.json</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Panel */}
        <main id="main-content" className="flex-1 min-w-0">
          {/* TAB 1: QUẢN LÝ ẢNH CỔNG 3 SỰ KIỆN & ẢNH CỔNG CHÍNH */}
          {activeTab === 'gates' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#D9CDB8] bg-[#FFFDF9] p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="heading-card text-xl text-[#3A322A]">
                      Cấu Hình Đường Dẫn Ảnh Cổng (Nhà Gái • Nhà Trai • Lễ Báo Hỷ • Bìa Thiệp)
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#9A8C76]">
                      Không cần server backend riêng — chính React/Next.js lưu toàn bộ đường dẫn ảnh của bạn vào file{' '}
                      <code className="font-semibold text-[#C97B63]">src/data/photosConfig.json</code> và phục vụ file ảnh tĩnh từ thư mục{' '}
                      <code className="font-semibold text-[#C97B63]">public/photos/</code>.
                    </p>
                  </div>
                </div>

                {/* Guide for local file paths vs Google Drive links */}
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#D4AF6A]/45 bg-[#FCF9F2] p-3.5 text-xs text-[#3A322A]">
                  <Info className="h-4 w-4 shrink-0 text-[#B38C45] mt-0.5" />
                  <div className="space-y-1">
                    <p>
                      <strong>3 cách điền đường dẫn file ảnh cực kỳ đơn giản:</strong>
                    </p>
                    <ul className="list-disc pl-4 space-y-0.5 text-[#3A322A]/90">
                      <li>
                        <strong>Cách 1 (Khuyên dùng):</strong> Bấm nút <strong>&ldquo;Chọn ảnh từ máy&rdquo;</strong> ở từng khung bên dưới — React server sẽ tự chép file vào <code>public/photos/</code> và lưu đường dẫn <code>/photos/cong-nha-gai-...jpg</code>.
                      </li>
                      <li>
                        <strong>Cách 2:</strong> Chép sẵn file ảnh vào thư mục <code>public/photos/</code> trong code rồi gõ đường dẫn (VD: <code>/photos/cong-nha-gai.jpg</code>, <code>/photos/cong-nha-trai.jpg</code>, <code>/photos/cong-bao-hy.jpg</code>).
                      </li>
                      <li>
                        <strong>Cách 3:</strong> Dán link Google Drive công khai hoặc URL ảnh bất kỳ — hệ thống tự chuyển thành đường dẫn ảnh chuẩn.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* 4 Gate Photo Configuration Cards */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {GATE_SLOT_META.map((meta) => {
                  const slot = gatePhotos[meta.key];
                  const draft = gateDrafts[meta.key];
                  const previewNormalized = normalizeWeddingImageUrl(draft.url || slot.url);
                  const isSaved = savedGateToast === meta.key;

                  return (
                    <div
                      key={meta.key}
                      style={{
                        borderColor: meta.accentColor,
                        backgroundColor: '#FFFDF9',
                      }}
                      className="flex flex-col justify-between rounded-3xl border-2 p-5 sm:p-6 shadow-sm"
                    >
                      <div>
                        {/* Header Badge */}
                        <div className="flex items-center justify-between gap-2">
                          <span
                            style={{ backgroundColor: meta.accentColor }}
                            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#3A322A]"
                          >
                            <Frame className="h-3.5 w-3.5" />
                            <span>{meta.badge}</span>
                          </span>

                          {isSaved && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#8A9A7B]/25 px-3 py-1 text-xs font-semibold text-[#5E6E50]">
                              <Check className="h-3.5 w-3.5" />
                              <span>Đã lưu vào Server</span>
                            </span>
                          )}
                        </div>

                        <h3 className="heading-card mt-3 text-lg font-semibold text-[#3A322A]">
                          {slot.label}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#9A8C76]">{slot.subtitle}</p>

                        {/* Live Image Preview + Upload Button */}
                        <div className="mt-4 flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-[#D9CDB8] bg-[#F5F0E8]/60 p-3.5">
                          <div
                            style={{ borderColor: meta.accentColor }}
                            className="relative h-44 w-32 shrink-0 overflow-hidden rounded-xl border-2 bg-white shadow-sm"
                          >
                            <Image
                              src={previewNormalized.url || slot.url}
                              alt={slot.label}
                              fill
                              className="object-cover"
                              sizes="160px"
                            />
                          </div>

                          <div className="flex-1 space-y-2.5 text-xs w-full">
                            <div>
                              <span className="font-semibold text-[#3A322A]">
                                Đường dẫn đang áp dụng:
                              </span>
                              <code className="mt-1 block break-all rounded-lg bg-white px-2.5 py-1.5 text-[11px] text-[#C97B63] border border-[#D9CDB8]/70">
                                {previewNormalized.url}
                              </code>
                            </div>

                            {/* Direct File Picker -> saves into public/photos/ */}
                            <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#3A322A] bg-[#3A322A] px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#C97B63] hover:border-[#C97B63]">
                              <UploadCloud className="h-4 w-4" />
                              <span>Chọn file ảnh từ máy (Lưu vào public/photos)</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => void handleUploadGateFile(meta.key, e)}
                                className="sr-only"
                              />
                            </label>

                            {localServerFiles.length > 0 && (
                              <div>
                                <label
                                  htmlFor={`select-local-${meta.key}`}
                                  className="block text-[11px] font-medium text-[#9A8C76]"
                                >
                                  Hoặc chọn file có sẵn trong <code>public/photos/</code>:
                                </label>
                                <select
                                  id={`select-local-${meta.key}`}
                                  value=""
                                  onChange={(e) => {
                                    if (!e.target.value) return;
                                    setGateDrafts((prev) => ({
                                      ...prev,
                                      [meta.key]: {
                                        ...prev[meta.key],
                                        url: e.target.value,
                                      },
                                    }));
                                  }}
                                  className="mt-1 w-full rounded-lg border border-[#D9CDB8] bg-white px-2.5 py-1.5 text-xs text-[#3A322A]"
                                >
                                  <option value="">-- Chọn file trong public/photos/ --</option>
                                  {localServerFiles.map((filePath) => (
                                    <option key={filePath} value={filePath}>
                                      {filePath}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Form Inputs for Path / Banner Path / Caption */}
                        <div className="mt-4 space-y-3">
                          <div>
                            <label
                              htmlFor={`gate-url-${meta.key}`}
                              className="block text-xs font-semibold text-[#3A322A]"
                            >
                              Đường dẫn file Ảnh Cổng (VD: <code>{meta.suggestedFileName}</code> hoặc link Drive) *
                            </label>
                            <input
                              id={`gate-url-${meta.key}`}
                              type="text"
                              value={draft.url}
                              onChange={(e) =>
                                setGateDrafts((prev) => ({
                                  ...prev,
                                  [meta.key]: { ...prev[meta.key], url: e.target.value },
                                }))
                              }
                              placeholder={meta.suggestedFileName}
                              className="mt-1 w-full rounded-xl border border-[#D9CDB8] bg-white px-3.5 py-2 text-xs sm:text-sm text-[#3A322A]"
                            />
                          </div>

                          {meta.key !== 'main' && (
                            <div>
                              <label
                                htmlFor={`gate-banner-${meta.key}`}
                                className="block text-xs font-semibold text-[#3A322A]"
                              >
                                Đường dẫn Ảnh Phông Nền Ngang đầu trang sự kiện (Để trống sẽ dùng luôn Ảnh Cổng)
                              </label>
                              <input
                                id={`gate-banner-${meta.key}`}
                                type="text"
                                value={draft.bannerUrl}
                                onChange={(e) =>
                                  setGateDrafts((prev) => ({
                                    ...prev,
                                    [meta.key]: { ...prev[meta.key], bannerUrl: e.target.value },
                                  }))
                                }
                                placeholder="Để trống nếu dùng chung đường dẫn với Ảnh Cổng"
                                className="mt-1 w-full rounded-xl border border-[#D9CDB8] bg-white px-3.5 py-2 text-xs text-[#3A322A]"
                              />
                            </div>
                          )}

                          <div>
                            <label
                              htmlFor={`gate-caption-${meta.key}`}
                              className="block text-xs font-semibold text-[#3A322A]"
                            >
                              Lời đề tựa dưới khung Ảnh Cổng
                            </label>
                            <input
                              id={`gate-caption-${meta.key}`}
                              type="text"
                              value={draft.caption}
                              onChange={(e) =>
                                setGateDrafts((prev) => ({
                                  ...prev,
                                  [meta.key]: { ...prev[meta.key], caption: e.target.value },
                                }))
                              }
                              placeholder={`Ảnh cổng ${slot.label}`}
                              className="mt-1 w-full rounded-xl border border-[#D9CDB8] bg-white px-3.5 py-2 text-xs text-[#3A322A]"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 pt-3 border-t border-[#D9CDB8]/60 flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => void handleSaveGateSlot(meta.key)}
                          style={{ backgroundColor: meta.accentDark }}
                          className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
                        >
                          <Save className="h-3.5 w-3.5" />
                          <span>Lưu đường dẫn {slot.label.split('(')[0].trim()}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: QUẢN LÝ ĐƯỜNG DẪN ẢNH ALBUM CƯỚI (3 SỰ KIỆN) */}
          {activeTab === 'album' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#D9CDB8] bg-[#FFFDF9] p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D9CDB8]/60 pb-4">
                  <div>
                    <h2 className="heading-card text-xl text-[#3A322A]">
                      Quản Lý Đường Dẫn Ảnh Album Cưới (Nhà Gái • Nhà Trai • Báo Hỷ)
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#9A8C76]">
                      Lưu danh sách đường dẫn file ảnh (<code>/photos/...</code> hoặc link Google Drive) trực tiếp vào{' '}
                      <code>src/data/photosConfig.json</code> trên React server.
                    </p>
                  </div>

                  {/* Mode Switcher: Single vs Batch */}
                  <div className="inline-flex shrink-0 rounded-xl border border-[#D9CDB8] bg-[#F5F0E8] p-1">
                    <button
                      type="button"
                      onClick={() => setUploadMode('single')}
                      className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        uploadMode === 'single'
                          ? 'bg-[#3A322A] text-white shadow-sm'
                          : 'text-[#3A322A] hover:bg-white/60'
                      }`}
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      <span>Thêm từng đường dẫn</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUploadMode('batch')}
                      className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        uploadMode === 'batch'
                          ? 'bg-[#C97B63] text-white shadow-sm'
                          : 'text-[#3A322A] hover:bg-white/60'
                      }`}
                    >
                      <Layers className="h-3.5 w-3.5" />
                      <span>Dán nhiều đường dẫn</span>
                    </button>
                  </div>
                </div>

                {/* Common Event & Aspect Ratio Selectors */}
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-12 items-end">
                  <div className="sm:col-span-5">
                    <span className="block text-xs font-semibold text-[#3A322A] mb-1.5">
                      1. Chọn sự kiện cho ảnh sắp thêm:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {EVENT_LIST.map((ev) => {
                        const selected = newPhotoEvent === ev.id;
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => setNewPhotoEvent(ev.id)}
                            style={{
                              backgroundColor: selected ? ev.accentColor : '#F5F0E8',
                              borderColor: selected ? ev.accentDark : '#D9CDB8',
                            }}
                            className="rounded-xl border px-3 py-2 text-xs font-semibold text-[#3A322A] transition"
                          >
                            {selected ? '✓ ' : ''}
                            {ev.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="sm:col-span-4">
                    <span className="block text-xs font-semibold text-[#3A322A] mb-1.5">
                      2. Khung tỉ lệ hiển thị:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: 'portrait', label: 'Dọc (3:4)' },
                        { id: 'landscape', label: 'Ngang (4:3)' },
                        { id: 'square', label: 'Vuông (1:1)' },
                      ].map((ratio) => (
                        <button
                          key={ratio.id}
                          type="button"
                          onClick={() =>
                            setNewPhotoRatio(ratio.id as 'landscape' | 'portrait' | 'square')
                          }
                          className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                            newPhotoRatio === ratio.id
                              ? 'border-[#3A322A] bg-[#3A322A] text-white'
                              : 'border-[#D9CDB8] bg-[#F5F0E8] text-[#3A322A]'
                          }`}
                        >
                          {ratio.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quick Upload Multiple Files from Computer into public/photos/ */}
                  <div className="sm:col-span-3">
                    <label className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#3A322A] bg-[#F5F0E8] px-3 py-2 text-xs font-semibold text-[#3A322A] transition hover:bg-[#3A322A] hover:text-white">
                      <FolderOpen className="h-4 w-4" />
                      <span>Chọn nhiều file từ máy</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => void handleUploadAlbumFiles(e)}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                {/* MODE A: SINGLE FILE PATH / IMAGE URL */}
                {uploadMode === 'single' ? (
                  <form onSubmit={handleAddSinglePhoto} className="mt-5 space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                      <div className="sm:col-span-7">
                        <label htmlFor="photo-url" className="block text-xs font-semibold text-[#3A322A]">
                          Đường dẫn file ảnh (VD: <code>/photos/nha-gai-01.jpg</code> hoặc link Google Drive) *
                        </label>
                        <input
                          id="photo-url"
                          type="text"
                          required
                          placeholder="VD: /photos/nha-gai-01.jpg hoặc https://drive.google.com/file/d/..."
                          value={newPhotoUrl}
                          onChange={(e) => setNewPhotoUrl(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#D9CDB8] bg-white px-3.5 py-2.5 text-sm"
                        />
                      </div>

                      <div className="sm:col-span-5">
                        <label htmlFor="photo-alt" className="block text-xs font-semibold text-[#3A322A]">
                          Chú thích ảnh
                        </label>
                        <div className="mt-1 flex gap-2">
                          <input
                            id="photo-alt"
                            type="text"
                            placeholder={`Khoảnh khắc ${COUPLE_INFO.groomShort} & ${COUPLE_INFO.brideShort}...`}
                            value={newPhotoAlt}
                            onChange={(e) => setNewPhotoAlt(e.target.value)}
                            className="w-full rounded-xl border border-[#D9CDB8] bg-white px-3.5 py-2.5 text-sm"
                          />
                          <button
                            type="submit"
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#C97B63] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-[#3A322A]"
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            <span>Lưu ảnh</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {singlePreview && (
                      <div className="flex items-center gap-4 rounded-xl border border-[#8A9A7B]/50 bg-[#F4F7F2] p-3">
                        <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-[#D9CDB8] bg-white">
                          <img
                            src={singlePreview.thumbUrl}
                            alt="Xem trước ảnh"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1 text-xs">
                          <div className="flex items-center gap-2 font-semibold text-[#3A322A]">
                            <CheckCircle2 className="h-4 w-4 text-[#5E6E50]" />
                            <span>
                              {singlePreview.isLocalPath
                                ? `Đường dẫn file tĩnh trên React Server: ${singlePreview.url}`
                                : singlePreview.isGoogleDrive
                                ? `Đã nhận diện Google Drive ID: ${singlePreview.driveFileId}`
                                : 'Đường dẫn URL hợp lệ'}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[#9A8C76]">
                            Đường dẫn lưu vào JSON: {singlePreview.url}
                          </p>
                        </div>
                      </div>
                    )}
                  </form>
                ) : (
                  /* MODE B: BATCH FILE PATHS / URLS */
                  <form onSubmit={handleAddBatchPhotos} className="mt-5 space-y-4">
                    <div>
                      <label htmlFor="batch-urls" className="block text-xs font-semibold text-[#3A322A]">
                        Dán danh sách nhiều đường dẫn file ảnh (mỗi dòng 1 đường dẫn <code>/photos/...</code> hoặc link Drive) *
                      </label>
                      <textarea
                        id="batch-urls"
                        rows={4}
                        required
                        placeholder={`/photos/nha-gai-01.jpg\n/photos/nha-gai-02.jpg\nhttps://drive.google.com/file/d/1aBcDeFgHiJkLmNoPqRsTuVwXyZ/view?usp=sharing`}
                        value={batchDriveUrls}
                        onChange={(e) => setBatchDriveUrls(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#D9CDB8] bg-white p-3.5 font-mono text-xs text-[#3A322A]"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                      <div className="flex-1">
                        <label htmlFor="batch-alt" className="block text-xs font-semibold text-[#3A322A]">
                          Tiêu đề chung cho loạt ảnh này
                        </label>
                        <input
                          id="batch-alt"
                          type="text"
                          value={batchAltPrefix}
                          onChange={(e) => setBatchAltPrefix(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#D9CDB8] bg-white px-3.5 py-2.5 text-sm"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={batchPreviewList.length === 0}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#C97B63] px-6 py-3 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-[#3A322A] disabled:opacity-50"
                      >
                        <Save className="h-4 w-4" />
                        <span>
                          Lưu {batchPreviewList.length > 0 ? `${batchPreviewList.length} đường dẫn` : 'loạt đường dẫn'} vào Server
                        </span>
                      </button>
                    </div>
                  </form>
                )}

                {batchSuccessCount !== null && (
                  <p className="mt-3 text-xs font-semibold text-[#5E6E50]">
                    ✨ Đã lưu thành công {batchSuccessCount} đường dẫn ảnh vào <code>src/data/photosConfig.json</code>!
                  </p>
                )}
              </div>

              {/* Photo Grid with Reorder, Event Re-assignment, Aspect Ratio & Delete */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {photos.map((photo, idx) => {
                  const ev = WEDDING_EVENTS[photo.eventId];
                  return (
                    <div
                      key={photo.id}
                      draggable
                      onDragStart={() => setDraggedPhotoIdx(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (draggedPhotoIdx === null || draggedPhotoIdx === idx) return;
                        const copy = [...photos];
                        const [moved] = copy.splice(draggedPhotoIdx, 1);
                        copy.splice(idx, 0, moved);
                        updatePhotos(copy.map((p, i) => ({ ...p, order: i + 1 })));
                        setDraggedPhotoIdx(null);
                      }}
                      className={`group flex flex-col justify-between overflow-hidden rounded-2xl border bg-[#FFFDF9] p-3.5 shadow-sm transition ${
                        photo.visible ? 'border-[#D9CDB8]' : 'border-dashed border-[#9A8C76] opacity-60'
                      }`}
                    >
                      <div className="relative h-48 w-full overflow-hidden rounded-xl bg-[#F5F0E8]">
                        <Image
                          src={photo.thumbUrl}
                          alt={photo.alt}
                          fill
                          className="object-cover"
                          sizes="320px"
                        />
                        <span
                          style={{ backgroundColor: ev?.accentColor }}
                          className="absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-[#3A322A] shadow"
                        >
                          #{idx + 1} • {ev?.name}
                        </span>
                      </div>

                      <p className="mt-2.5 line-clamp-1 text-xs font-medium text-[#3A322A]">
                        {photo.alt}
                      </p>
                      <code className="mt-1 block truncate rounded bg-[#F5F0E8] px-2 py-0.5 text-[10px] text-[#9A8C76]">
                        {photo.url}
                      </code>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#D9CDB8]/50 pt-3">
                        <div className="flex items-center gap-1.5">
                          <select
                            aria-label={`Chọn sự kiện cho ảnh ${photo.alt}`}
                            value={photo.eventId}
                            onChange={(e) =>
                              handleChangePhotoEvent(photo.id, e.target.value as EventId)
                            }
                            className="rounded-lg border border-[#D9CDB8] bg-[#F5F0E8] px-2 py-1 text-xs font-medium text-[#3A322A]"
                          >
                            <option value="nha-gai">Nhà gái</option>
                            <option value="nha-trai">Nhà trai</option>
                            <option value="bao-hy">Báo hỷ</option>
                          </select>

                          <select
                            aria-label={`Chọn tỉ lệ khung cho ảnh ${photo.alt}`}
                            value={photo.aspectRatio}
                            onChange={(e) =>
                              handleChangePhotoRatio(
                                photo.id,
                                e.target.value as 'landscape' | 'portrait' | 'square'
                              )
                            }
                            className="rounded-lg border border-[#D9CDB8] bg-[#F5F0E8] px-2 py-1 text-xs font-medium text-[#3A322A]"
                          >
                            <option value="landscape">Ngang</option>
                            <option value="portrait">Dọc</option>
                            <option value="square">Vuông</option>
                          </select>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMovePhotoOrder(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Chuyển ảnh lên trước"
                            className="rounded-lg border border-[#D9CDB8] p-1.5 text-[#3A322A] hover:bg-[#F5F0E8] disabled:opacity-40"
                          >
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMovePhotoOrder(idx, 1)}
                            disabled={idx === photos.length - 1}
                            aria-label="Chuyển ảnh xuống sau"
                            className="rounded-lg border border-[#D9CDB8] p-1.5 text-[#3A322A] hover:bg-[#F5F0E8] disabled:opacity-40"
                          >
                            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTogglePhotoVisible(photo.id)}
                            aria-label={photo.visible ? 'Ẩn ảnh khỏi album' : 'Hiện ảnh trên album'}
                            className={`rounded-lg border p-1.5 text-xs font-semibold transition ${
                              photo.visible
                                ? 'border-[#8A9A7B] bg-[#F4F7F2] text-[#3A322A]'
                                : 'border-[#D9CDB8] bg-[#F5F0E8] text-[#9A8C76]'
                            }`}
                          >
                            {photo.visible ? (
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => deletePhoto(photo.id)}
                            aria-label="Xóa ảnh khỏi album"
                            className="rounded-lg border border-[#B23A2E]/30 bg-[#B23A2E]/10 p-1.5 text-[#B23A2E] hover:bg-[#B23A2E] hover:text-white transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: QUẢN LÝ KHÁCH MỜI */}
          {activeTab === 'guests' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#D9CDB8] bg-[#FFFDF9] p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#D9CDB8]/60 pb-4">
                  <div>
                    <h2 className="heading-card text-xl text-[#3A322A]">
                      Tạo Link Thiệp Cá Nhân Hóa Mới
                    </h2>
                    <p className="text-xs sm:text-sm text-[#9A8C76]">
                      Mỗi khách mời nhận một đường dẫn riêng <code className="text-[#C97B63]">/thiep/[slug]-[token]</code> chỉ hiển thị các sự kiện được chọn.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportExcelCsv}
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#8A9A7B] bg-[#F4F7F2] px-4 py-2.5 text-xs font-semibold text-[#3A322A] transition hover:bg-[#8A9A7B] hover:text-white"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Xuất Excel (.CSV)</span>
                  </button>
                </div>

                <form onSubmit={handleCreateGuest} className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-12">
                  <div className="md:col-span-2">
                    <label htmlFor="honorific-select" className="block text-xs font-semibold text-[#3A322A]">
                      Xưng hô
                    </label>
                    <select
                      id="honorific-select"
                      value={newGuestHonorific}
                      onChange={(e) => setNewGuestHonorific(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#D9CDB8] bg-white px-3 py-2.5 text-sm text-[#3A322A]"
                    >
                      <option value="anh/chị">Anh/Chị</option>
                      <option value="bạn">Bạn</option>
                      <option value="anh">Anh</option>
                      <option value="chị">Chị</option>
                      <option value="cô/chú">Cô/Chú</option>
                      <option value="gia đình">Gia đình</option>
                    </select>
                  </div>

                  <div className="md:col-span-4">
                    <label htmlFor="new-guest-name" className="block text-xs font-semibold text-[#3A322A]">
                      Tên khách mời *
                    </label>
                    <input
                      id="new-guest-name"
                      type="text"
                      required
                      placeholder="VD: Nguyễn Văn A"
                      value={newGuestName}
                      onChange={(e) => setNewGuestName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#D9CDB8] bg-white px-3.5 py-2.5 text-sm text-[#3A322A]"
                    />
                  </div>

                  <div className="md:col-span-4">
                    <span className="block text-xs font-semibold text-[#3A322A]">
                      Sự kiện mời tham dự *
                    </span>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {EVENT_LIST.map((ev) => {
                        const checked = newGuestEvents.includes(ev.id);
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() =>
                              setNewGuestEvents((prev) =>
                                prev.includes(ev.id)
                                  ? prev.filter((id) => id !== ev.id)
                                  : [...prev, ev.id]
                              )
                            }
                            style={{
                              backgroundColor: checked ? ev.accentColor : '#F5F0E8',
                              borderColor: checked ? ev.accentDark : '#D9CDB8',
                            }}
                            className="rounded-lg border px-3 py-1.5 text-xs font-semibold text-[#3A322A] transition"
                          >
                            {checked ? '✓ ' : '+ '}
                            {ev.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="md:col-span-2 flex items-end">
                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#C97B63] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-[#3A322A]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Tạo link mới</span>
                    </button>
                  </div>
                </form>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#D9CDB8] bg-[#FFFDF9] shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <caption className="sr-only">Bảng danh sách khách mời và trạng thái RSVP</caption>
                    <thead>
                      <tr className="border-b border-[#D9CDB8] bg-[#F5F0E8]/70 text-[11px] font-semibold uppercase tracking-wider text-[#9A8C76]">
                        <th scope="col" className="py-3.5 px-4">Khách mời</th>
                        <th scope="col" className="py-3.5 px-4">Link cá nhân hóa</th>
                        <th scope="col" className="py-3.5 px-4">Sự kiện được mời</th>
                        <th scope="col" className="py-3.5 px-4">Trạng thái RSVP</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D9CDB8]/50 text-sm">
                      <AnimatePresence initial={false}>
                        {guests.map((g) => {
                          const isNewlyAdded = g.id === newlyAddedGuestId;
                          const isCopied = g.id === copiedGuestId;
                          const linkPath = `/thiep/${g.slug}-${g.token}`;

                          return (
                            <motion.tr
                              key={g.id}
                              initial={
                                isNewlyAdded && !prefersReducedMotion
                                  ? { opacity: 0, y: -18, backgroundColor: '#FCF3D9' }
                                  : false
                              }
                              animate={{
                                opacity: 1,
                                y: 0,
                                backgroundColor: isNewlyAdded ? '#FCF3D9' : '#FFFDF9',
                              }}
                              transition={{ duration: 0.45 }}
                              className="hover:bg-[#F5F0E8]/40"
                            >
                              <td className="py-4 px-4 font-medium text-[#3A322A]">
                                <div className="font-serif text-base font-semibold">{g.name}</div>
                                <div className="text-xs text-[#9A8C76]">
                                  Xưng hô: {g.honorific || 'anh/chị'}
                                </div>
                              </td>

                              <td className="py-4 px-4">
                                <div className="flex items-center gap-2">
                                  <code className="rounded-lg bg-[#F5F0E8] px-2.5 py-1 text-xs text-[#3A322A]">
                                    {linkPath}
                                  </code>

                                  <div className="relative">
                                    <button
                                      type="button"
                                      onClick={() => handleCopyGuestLink(g)}
                                      aria-label={`Sao chép link mời của ${g.name}`}
                                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D9CDB8] bg-white text-[#3A322A] transition hover:border-[#C97B63]"
                                    >
                                      {isCopied ? (
                                        <Check className="h-4 w-4 text-[#8A9A7B]" aria-hidden="true" />
                                      ) : (
                                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                      )}
                                    </button>
                                  </div>

                                  <a
                                    href={linkPath}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`Mở thử thiệp của ${g.name}`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D9CDB8] bg-white text-[#9A8C76] hover:text-[#3A322A]"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                  </a>
                                </div>
                              </td>

                              <td className="py-4 px-4">
                                <div className="flex flex-wrap gap-1.5">
                                  {g.invitedEvents.map((evId) => {
                                    const ev = WEDDING_EVENTS[evId];
                                    return (
                                      <span
                                        key={evId}
                                        style={{ backgroundColor: ev?.accentColor }}
                                        className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-[#3A322A]"
                                      >
                                        {ev?.name}
                                      </span>
                                    );
                                  })}
                                </div>
                              </td>

                              <td className="py-4 px-4">
                                <div className="flex flex-wrap gap-1.5">
                                  {g.invitedEvents.map((evId) => {
                                    const status = g.rsvp?.[evId];
                                    const ev = WEDDING_EVENTS[evId];
                                    if (!status) {
                                      return (
                                        <span
                                          key={evId}
                                          className="rounded-lg border border-[#D9CDB8] bg-[#F5F0E8]/60 px-2 py-0.5 text-[11px] text-[#9A8C76]"
                                        >
                                          {ev?.name}: Chưa phản hồi
                                        </span>
                                      );
                                    }
                                    return (
                                      <span
                                        key={evId}
                                        className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold ${
                                          status.attending === 'yes'
                                            ? 'bg-[#8A9A7B]/25 text-[#3A322A]'
                                            : status.attending === 'no'
                                            ? 'bg-[#B23A2E]/15 text-[#B23A2E]'
                                            : 'bg-[#D4AF6A]/25 text-[#3A322A]'
                                        }`}
                                      >
                                        {ev?.name}:{' '}
                                        {status.attending === 'yes'
                                          ? `Tham dự (+${status.companions})`
                                          : status.attending === 'no'
                                          ? 'Vắng mặt'
                                          : 'Chưa chắc'}
                                      </span>
                                    );
                                  })}
                                </div>
                              </td>
                            </motion.tr>
                          );
                        })}
                      </AnimatePresence>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: QUẢN LÝ LỜI CHÚC */}
          {activeTab === 'wishes' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#D9CDB8] bg-[#FFFDF9] p-6 shadow-sm">
                <h2 className="heading-card text-xl text-[#3A322A]">
                  Duyệt &amp; Ẩn/Hiện Lời Chúc ({wishes.length})
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#9A8C76]">
                  Các lời chúc được duyệt sẽ xuất hiện công khai trên Bức tường lời chúc ở trang RSVP.
                </p>
              </div>

              <div className="space-y-3">
                {wishes.map((w) => (
                  <motion.div
                    key={w.id}
                    layout
                    animate={{ opacity: w.approved ? 1 : 0.55 }}
                    transition={{ duration: 0.35 }}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#D9CDB8] bg-[#FFFDF9] p-5 shadow-sm"
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-serif text-base font-semibold text-[#3A322A]">
                          {w.guestName}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            w.approved
                              ? 'bg-[#8A9A7B]/25 text-[#3A322A]'
                              : 'bg-[#B23A2E]/15 text-[#B23A2E]'
                          }`}
                        >
                          {w.approved ? 'Đang hiển thị' : 'Đã ẩn'}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-[#3A322A]/90">“{w.message}”</p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleWishApproval(w.id, !w.approved)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                          w.approved
                            ? 'border border-[#D9CDB8] bg-[#F5F0E8] text-[#3A322A] hover:bg-[#B23A2E] hover:text-white'
                            : 'bg-[#8A9A7B] text-white hover:opacity-90'
                        }`}
                      >
                        {w.approved ? (
                          <>
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            <span>Ẩn lời chúc</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>Duyệt hiển thị</span>
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: THỐNG KÊ & FILE CẤU HÌNH ĐƯỜNG DẪN ẢNH TRÊN REACT SERVER */}
          {activeTab === 'stats' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#D9CDB8] bg-[#FFFDF9] p-6 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#9A8C76]">
                    Lượt mở thiệp
                  </span>
                  <p className="mt-2 font-serif text-4xl font-bold text-[#C97B63]">
                    {pageViews}
                  </p>
                  <p className="mt-1 text-xs text-[#9A8C76]">Tổng số lượt xem thiệp trực tuyến</p>
                </div>

                <div className="rounded-2xl border border-[#D9CDB8] bg-[#FFFDF9] p-6 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#9A8C76]">
                    Tổng khách xác nhận
                  </span>
                  <p className="mt-2 font-serif text-4xl font-bold text-[#3A322A]">
                    {eventStats.reduce((sum, s) => sum + s.totalAttendees, 0)}
                  </p>
                  <p className="mt-1 text-xs text-[#9A8C76]">Bao gồm cả người đi kèm</p>
                </div>

                <div className="rounded-2xl border border-[#D9CDB8] bg-[#FFFDF9] p-6 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#9A8C76]">
                    Tổng đường dẫn ảnh
                  </span>
                  <p className="mt-2 font-serif text-4xl font-bold text-[#8A9A7B]">
                    {4 + photos.length}
                  </p>
                  <p className="mt-1 text-xs text-[#9A8C76]">4 Ảnh cổng + {photos.length} Ảnh album</p>
                </div>
              </div>

              {/* Live JSON Config Inspector (`src/data/photosConfig.json`) */}
              <div className="rounded-2xl border border-[#D9CDB8] bg-[#FFFDF9] p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="heading-card text-xl text-[#3A322A]">
                      File Lưu Trữ Đường Dẫn Ảnh Trên React Server (<code>src/data/photosConfig.json</code>)
                    </h2>
                    <p className="mt-1 text-xs text-[#9A8C76]">
                      Mọi thay đổi ở tab <strong>Ảnh cổng 3 lễ</strong> và <strong>Album ảnh cưới</strong> đều được ghi thẳng vào file này trên server.
                      {serverSavedAt && (
                        <span className="ml-2 font-semibold text-[#5E6E50]">
                          (Cập nhật lần cuối: {new Date(serverSavedAt).toLocaleString('vi-VN')})
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void savePhotosConfigToServer()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#3A322A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#C97B63]"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Ghi xuống Server ngay</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExportPhotosJson}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9CDB8] bg-[#F5F0E8] px-4 py-2 text-xs font-semibold text-[#3A322A]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Tải JSON</span>
                    </button>
                  </div>
                </div>

                <pre className="mt-4 max-h-80 overflow-auto rounded-xl bg-[#25211D] p-4 font-mono text-xs text-[#F5F0E8]">
                  {JSON.stringify(
                    {
                      gatePhotos,
                      albumPhotosCount: photos.length,
                      sampleAlbumPaths: photos.slice(0, 5).map((p) => ({
                        eventId: p.eventId,
                        url: p.url,
                        alt: p.alt,
                      })),
                    },
                    null,
                    2
                  )}
                </pre>
              </div>

              <div className="rounded-2xl border border-[#D9CDB8] bg-[#FFFDF9] p-6 sm:p-8 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="heading-card text-xl text-[#3A322A]">
                      Biểu đồ RSVP theo từng sự kiện
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#9A8C76]">
                      So sánh số lượng khách mời và tổng số người tham dự thực tế tại 3 địa điểm.
                    </p>
                  </div>
                  <Sparkles className="h-5 w-5 text-[#D4AF6A]" aria-hidden="true" />
                </div>

                <div className="mt-10 grid grid-cols-3 gap-6 items-end h-64 pt-8 px-4 sm:px-12 border-b border-[#D9CDB8]">
                  {eventStats.map((stat, idx) => {
                    const heightPercent = Math.max(
                      16,
                      Math.round((stat.totalAttendees / maxAttendees) * 100)
                    );
                    return (
                      <div
                        key={stat.event.id}
                        className="flex h-full flex-col items-center justify-end"
                      >
                        <span className="mb-2 font-serif text-lg sm:text-2xl font-bold text-[#3A322A]">
                          {stat.totalAttendees} người
                        </span>
                        <motion.div
                          initial={
                            prefersReducedMotion
                              ? { height: `${heightPercent}%` }
                              : { height: '0%' }
                          }
                          animate={{ height: `${heightPercent}%` }}
                          transition={{
                            duration: 0.85,
                            delay: idx * 0.15,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          style={{ backgroundColor: stat.event.accentColor }}
                          className="w-full max-w-[96px] rounded-t-2xl border border-b-0 border-[#3A322A]/15 shadow-sm"
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-6 px-4 sm:px-12 text-center">
                  {eventStats.map((stat) => (
                    <div key={stat.event.id}>
                      <p className="font-serif text-sm sm:text-base font-semibold text-[#3A322A]">
                        {stat.event.name}
                      </p>
                      <p className="text-xs text-[#9A8C76]">{stat.event.shortTitle}</p>
                      <p className="mt-1 text-[11px] font-medium text-[#C97B63]">
                        {stat.guestCount} phản hồi / {stat.invitedCount} khách mời
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
