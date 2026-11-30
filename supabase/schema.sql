-- =========================================================================
-- SUPABASE POSTGRES SCHEMA CHO WEBSITE THIỆP CƯỚI 3 SỰ KIỆN
-- Cô dâu & Chú rể: Hồ Hoàng Việt Tiến & Phan Thanh Tuyền
-- Cách chạy: Mở Supabase Dashboard -> SQL Editor -> New Query -> Paste & Run
-- =========================================================================

-- 1. Bảng lưu Album Ảnh Cưới (hỗ trợ link Google Drive public & ảnh trực tiếp)
CREATE TABLE IF NOT EXISTS public.wedding_photos (
  id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  thumb_url TEXT NOT NULL,
  blur_data_url TEXT NOT NULL,
  alt TEXT NOT NULL DEFAULT 'Ảnh cưới Việt Tiến & Thanh Tuyền',
  event_id TEXT NOT NULL CHECK (event_id IN ('nha-gai', 'nha-trai', 'bao-hy')),
  aspect_ratio TEXT NOT NULL DEFAULT 'landscape' CHECK (aspect_ratio IN ('portrait', 'landscape', 'square')),
  visible BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Bảng lưu Danh Sách Khách Mời & Link Cá Nhân Hóa (/thiep/[slug]-[token])
CREATE TABLE IF NOT EXISTS public.wedding_guests (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  honorific TEXT NOT NULL DEFAULT 'anh/chị',
  slug TEXT NOT NULL,
  token TEXT NOT NULL,
  invited_events JSONB NOT NULL DEFAULT '["nha-trai"]'::jsonb,
  rsvp JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Bảng lưu Xác Nhận Tham Dự (RSVP) theo từng sự kiện
CREATE TABLE IF NOT EXISTS public.wedding_rsvps (
  guest_id TEXT NOT NULL,
  guest_name TEXT NOT NULL,
  event_id TEXT NOT NULL CHECK (event_id IN ('nha-gai', 'nha-trai', 'bao-hy')),
  attending TEXT NOT NULL CHECK (attending IN ('yes', 'no', 'maybe')),
  companions INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (guest_id, event_id)
);

-- 4. Bảng lưu Sổ Lưu Bút Lời Chúc
CREATE TABLE IF NOT EXISTS public.wedding_wishes (
  id TEXT PRIMARY KEY,
  guest_name TEXT NOT NULL,
  message TEXT NOT NULL,
  approved BOOLEAN NOT NULL DEFAULT true,
  event_badge TEXT CHECK (event_badge IN ('nha-gai', 'nha-trai', 'bao-hy')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Bật Row Level Security (RLS) và cho phép đọc/ghi qua anon key cho thiệp cưới
ALTER TABLE public.wedding_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wedding_guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wedding_rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wedding_wishes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access to wedding_photos" ON public.wedding_photos FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public access to wedding_guests" ON public.wedding_guests FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public access to wedding_rsvps" ON public.wedding_rsvps FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public access to wedding_wishes" ON public.wedding_wishes FOR ALL USING (true) WITH CHECK (true);
