import {
  WeddingEvent,
  AlbumPhoto,
  StoreData,
  GatePhotosMap,
  SlideshowConfig,
} from '@/types/wedding';

export const INITIAL_GATE_PHOTOS: GatePhotosMap = {
  main: {
    key: 'main',
    label: 'Ảnh Cổng Chính (Bìa Thiệp & Phong Bì)',
    subtitle: 'Hiển thị ở mặt trước phong bì, thiệp mở và hình nền lớn đầu trang chủ',
    url: 'https://lh3.googleusercontent.com/d/1dY3vXV3ps1Q__8pv_67vzlRqKxPJpy0Y=w1600',
    bannerUrl:
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1920&q=85',
    caption: 'Ảnh cổng chính thiệp cưới Việt Tiến & Thanh Tuyền',
  },
  'nha-gai': {
    key: 'nha-gai',
    label: 'Ảnh Cổng Nhà Gái (Lễ Vu Quy)',
    subtitle: 'Hiển thị ở Thẻ sự kiện Nhà gái (20/12/2026) và khung Ảnh Cổng trang Lễ Vu Quy',
    url: 'https://lh3.googleusercontent.com/d/1-FpV_zHDYt0nL9VXe4vhcAMg-IkNrEwe=w1600',
    bannerUrl: 'https://lh3.googleusercontent.com/d/1-FpV_zHDYt0nL9VXe4vhcAMg-IkNrEwe=w1600',
    caption: 'Ảnh cổng Lễ Vu Quy – Nhà Gái (20/12/2026)',
  },
  'nha-trai': {
    key: 'nha-trai',
    label: 'Ảnh Cổng Nhà Trai (Lễ Thành Hôn)',
    subtitle: 'Hiển thị ở Thẻ sự kiện Nhà trai (27/12/2026) và khung Ảnh Cổng trang Lễ Thành Hôn',
    url: 'https://lh3.googleusercontent.com/d/1dY3vXV3ps1Q__8pv_67vzlRqKxPJpy0Y=w1600',
    bannerUrl: 'https://lh3.googleusercontent.com/d/1dY3vXV3ps1Q__8pv_67vzlRqKxPJpy0Y=w1600',
    caption: 'Ảnh cổng Lễ Thành Hôn – Nhà Trai (27/12/2026)',
  },
  'bao-hy': {
    key: 'bao-hy',
    label: 'Ảnh Cổng Lễ Báo Hỷ (Tiệc Báo Hỷ)',
    subtitle: 'Hiển thị ở Thẻ sự kiện Báo hỷ (31/12/2026) và khung Ảnh Cổng trang Tiệc Báo Hỷ',
    url: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=85',
    bannerUrl:
      'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1600&q=85',
    caption: 'Ảnh cổng Tiệc Báo Hỷ – Đêm Thân Mật (31/12/2026)',
  },
};

const DEFAULT_BLUR =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAADCAIAAAA7ljmRAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAMklEQVR4nAEnANj/AOrl4N3b19TPysrHwgCxr6qon5qWkouJiIEA3tzb0tHQzMrIwb6+WOgY4Oec8N4AAAAASUVORK5CYII=';

export const INITIAL_PHOTOS: AlbumPhoto[] = [
  {
    id: 'photo-1796053241553-0-isf9',
    url: 'https://lh3.googleusercontent.com/d/1VyoUXtrj81KDcsiGlyhJk6B7TYlG9LTQ=w1600',
    thumbUrl: 'https://lh3.googleusercontent.com/d/1VyoUXtrj81KDcsiGlyhJk6B7TYlG9LTQ=w800',
    blurDataUrl: DEFAULT_BLUR,
    alt: 'Ảnh cưới Việt Tiến & Thanh Tuyền (1)',
    aspectRatio: 'portrait',
    visible: true,
    order: 1,
  },
  {
    id: 'photo-1796053241553-1-h77o',
    url: 'https://lh3.googleusercontent.com/d/124kX1UXYLY24TWnYfnm_sjW8h4rqCtn8=w1600',
    thumbUrl: 'https://lh3.googleusercontent.com/d/124kX1UXYLY24TWnYfnm_sjW8h4rqCtn8=w800',
    blurDataUrl: DEFAULT_BLUR,
    alt: 'Ảnh cưới Việt Tiến & Thanh Tuyền (2)',
    aspectRatio: 'portrait',
    visible: true,
    order: 2,
  },
  {
    id: 'photo-1796053241553-2-9tjm',
    url: 'https://lh3.googleusercontent.com/d/1yE45gVN6IutWxT9SO_TslyJXLDBavWIt=w1600',
    thumbUrl: 'https://lh3.googleusercontent.com/d/1yE45gVN6IutWxT9SO_TslyJXLDBavWIt=w800',
    blurDataUrl: DEFAULT_BLUR,
    alt: 'Ảnh cưới Việt Tiến & Thanh Tuyền (3)',
    aspectRatio: 'portrait',
    visible: true,
    order: 3,
  },
  {
    id: 'photo-1796053241553-3-vr3j',
    url: 'https://lh3.googleusercontent.com/d/16j20HK_W9pat-PNOwWJGvRUxSHogRC12=w1600',
    thumbUrl: 'https://lh3.googleusercontent.com/d/16j20HK_W9pat-PNOwWJGvRUxSHogRC12=w800',
    blurDataUrl: DEFAULT_BLUR,
    alt: 'Ảnh cưới Việt Tiến & Thanh Tuyền (4)',
    aspectRatio: 'portrait',
    visible: true,
    order: 4,
  },
  {
    id: 'photo-1796053241553-4-rd9m',
    url: 'https://lh3.googleusercontent.com/d/1-36Lcfzmokbe-UsmF986M9_GioWsF6a6=w1600',
    thumbUrl: 'https://lh3.googleusercontent.com/d/1-36Lcfzmokbe-UsmF986M9_GioWsF6a6=w800',
    blurDataUrl: DEFAULT_BLUR,
    alt: 'Ảnh cưới Việt Tiến & Thanh Tuyền (5)',
    aspectRatio: 'portrait',
    visible: true,
    order: 5,
  },
  {
    id: 'photo-1796053241553-5-mnv9',
    url: 'https://lh3.googleusercontent.com/d/1tngMxm1f4NA76rExlTUXeNkq-PnPXJvi=w1600',
    thumbUrl: 'https://lh3.googleusercontent.com/d/1tngMxm1f4NA76rExlTUXeNkq-PnPXJvi=w800',
    blurDataUrl: DEFAULT_BLUR,
    alt: 'Ảnh cưới Việt Tiến & Thanh Tuyền (6)',
    aspectRatio: 'portrait',
    visible: true,
    order: 6,
  },
  {
    id: 'photo-1796053241553-6-k9tk',
    url: 'https://lh3.googleusercontent.com/d/1QB09GfTes6t0mF_lOopeET42_qsmraTP=w1600',
    thumbUrl: 'https://lh3.googleusercontent.com/d/1QB09GfTes6t0mF_lOopeET42_qsmraTP=w800',
    blurDataUrl: DEFAULT_BLUR,
    alt: 'Ảnh cưới Việt Tiến & Thanh Tuyền (7)',
    aspectRatio: 'portrait',
    visible: true,
    order: 7,
  },
  {
    id: 'photo-1796053241553-7-rnzs',
    url: 'https://lh3.googleusercontent.com/d/1aZ5fqggtn6K4P6VIICloR8krJQIBZGn6=w1600',
    thumbUrl: 'https://lh3.googleusercontent.com/d/1aZ5fqggtn6K4P6VIICloR8krJQIBZGn6=w800',
    blurDataUrl: DEFAULT_BLUR,
    alt: 'Ảnh cưới Việt Tiến & Thanh Tuyền (8)',
    aspectRatio: 'portrait',
    visible: true,
    order: 8,
  },
  {
    id: 'photo-1796053241553-8-0vr2',
    url: 'https://lh3.googleusercontent.com/d/1xGfklsUt54h7S_iEDVO0Z5ASPFKKAERS=w1600',
    thumbUrl: 'https://lh3.googleusercontent.com/d/1xGfklsUt54h7S_iEDVO0Z5ASPFKKAERS=w800',
    blurDataUrl: DEFAULT_BLUR,
    alt: 'Ảnh cưới Việt Tiến & Thanh Tuyền (9)',
    aspectRatio: 'portrait',
    visible: true,
    order: 9,
  },
  {
    id: 'photo-12',
    url: 'https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=1200&q=85',
    thumbUrl:
      'https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=600&q=80',
    blurDataUrl: DEFAULT_BLUR,
    alt: 'Điệu nhảy đầu tiên dưới ánh đèn vàng lãng mạn',
    eventId: 'bao-hy',
    aspectRatio: 'portrait',
    visible: true,
    order: 10,
  },
];

export const INITIAL_SLIDESHOW: SlideshowConfig = {
  enabled: true,
  title: 'Slide Ảnh Cưới Kỷ Niệm',
  subtitle: 'Những thước phim tình yêu của Việt Tiến & Thanh Tuyền',
  effect: 'auto-mix',
  durationMs: 4500,
  showPetalsAndSparkles: true,
  showCaptions: true,
  musicEnabled: true,
  musicTrack: 'builtin:canon-in-d',
  musicTitle: 'Canon in D – Piano & Strings Lãng Mạn',
  musicVolume: 0.75,
  slides: INITIAL_PHOTOS.map((p, idx) => ({
    id: `slide-init-${idx + 1}`,
    url: p.url,
    thumbUrl: p.thumbUrl,
    caption: p.alt,
    source: 'album',
    albumPhotoId: p.id,
    order: idx + 1,
  })),
};

export const COUPLE_INFO = {
  groomName: 'Hồ Hoàng Việt Tiến',
  groomShort: 'Việt Tiến',
  brideName: 'Phan Thanh Tuyền',
  brideShort: 'Thanh Tuyền',
  monogram: 'T & T',
  mainDateDisplay: '20 • 27 • 31 . 12 . 2026',
  mainIsoDate: '2026-12-20T09:00:00+07:00',
  heroImage: INITIAL_GATE_PHOTOS.main.url,
  heroBlur:
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAADCAIAAAA7ljmRAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAMklEQVR4nAEnANj/AN7Z08zJvsLBt7m4rgCrpJ6blpOQiIaGgHkA5+Tf29nWzs3Kwb69Su0W3+rL6d8AAAAASUVORK5CYII=',
  storyQuote:
    'Hạnh phúc không phải là đích đến, mà là hành trình chúng ta cùng nắm tay nhau đi qua năm tháng.',
};

export const WEDDING_EVENTS: Record<string, WeddingEvent> = {
  'nha-gai': {
    id: 'nha-gai',
    name: 'Nhà gái',
    shortTitle: 'Lễ Vu Quy',
    fullTitle: 'LỄ VU QUY – NHÀ GÁI',
    accentColor: '#E8B4B8',
    accentDark: '#B87A80',
    accentLight: '#FDF6F7',
    dateDisplay: 'Chủ Nhật, 20/12/2026 (Dương lịch)',
    timeDisplay: '09:00 Sáng',
    isoDateTime: '2026-12-20T09:00:00+07:00',
    endDateTime: '2026-12-20T14:00:00+07:00',
    venueName: 'Tư Gia Nhà Gái & Sảnh Hoa Hồng – Thảo Điền Village',
    shortAddress: '195 Nguyễn Văn Hưởng, Thảo Điền, Quận 2, TP. HCM',
    fullAddress:
      '195 Nguyễn Văn Hưởng, Phường Thảo Điền, TP. Thủ Đức (Quận 2 cũ), TP. Hồ Chí Minh',
    mapEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3918.925050868846!2d106.7319!3d10.8169!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752630590b0f6b%3A0x6d9c75a8b87a0!2sThao%20Dien%20Village!5e0!3m2!1svi!2s!4v1700000000000!5m2!1svi!2s',
    mapDirectionsUrl:
      'https://maps.google.com/?q=195+Nguyen+Van+Huong+Thao+Dien+Ho+Chi+Minh',
    heroImage: INITIAL_GATE_PHOTOS['nha-gai'].bannerUrl || INITIAL_GATE_PHOTOS['nha-gai'].url,
    cardImage: INITIAL_GATE_PHOTOS['nha-gai'].url,
    blurDataUrl:
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAADCAIAAAA7ljmRAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAMklEQVR4nAEnANj/APX08+zr6eTj4N/d2gD28O/n4d7X0s7MxL0A6OPh3NnY0s3Mwr27WukZ5t2e9uQAAAAASUVORK5CYII=',
    hostTitle: 'Gia đình Nhà Gái',
    parentsName: 'Ông Phan Văn Hùng & Bà Nguyễn Thị Mai',
    isNearest: true,
    timeline: [
      {
        time: '08:30',
        title: 'Đón tiếp khách quý',
        description:
          'Gia đình nhà gái đón tiếp họ hàng và bạn bè, chụp ảnh lưu niệm tại cổng hoa tươi.',
        icon: 'welcome',
      },
      {
        time: '09:30',
        title: 'Nghi lễ Gia tiên & Vu Quy',
        description:
          'Đoàn nhà trai trao tráp, làm lễ gia tiên và nghi thức xin dâu truyền thống ấm cúng.',
        icon: 'ring',
      },
      {
        time: '11:00',
        title: 'Khai tiệc chúc mừng',
        description:
          'Cô dâu chú rể ra mắt hai họ, rót rượu sâm-panh và dùng bữa tiệc thân mật.',
        icon: 'champagne',
      },
      {
        time: '13:30',
        title: 'Tiễn khách & Trao quà cảm ơn',
        description:
          'Gia đình gửi lời cảm ơn chân thành và trao quà kỷ niệm tới từng vị khách quý.',
        icon: 'farewell',
      },
    ],
  },
  'nha-trai': {
    id: 'nha-trai',
    name: 'Nhà trai',
    shortTitle: 'Lễ Thành Hôn',
    fullTitle: 'LỄ THÀNH HÔN – NHÀ TRAI',
    accentColor: '#8A9A7B',
    accentDark: '#5E6E50',
    accentLight: '#F4F7F2',
    dateDisplay: 'Chủ Nhật, 27/12/2026 (Dương lịch)',
    timeDisplay: '11:00 Trưa',
    isoDateTime: '2026-12-27T11:00:00+07:00',
    endDateTime: '2026-12-27T15:00:00+07:00',
    venueName: 'Trung Tâm Hội Nghị GEM Center – Sảnh Castor',
    shortAddress: '08 Nguyễn Bỉnh Khiêm, Đa Kao, Quận 1, TP. HCM',
    fullAddress: 'Số 08 Nguyễn Bỉnh Khiêm, Phường Đa Kao, Quận 1, TP. Hồ Chí Minh',
    mapEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.319350036688!2d106.7004!3d10.7868!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f4b3330bcc7%3A0x4db964d76bf6e18e!2sGEM%20Center!5e0!3m2!1svi!2s!4v1700000000000!5m2!1svi!2s',
    mapDirectionsUrl:
      'https://maps.google.com/?q=GEM+Center+8+Nguyen+Binh+Khiem+District+1+Ho+Chi+Minh',
    heroImage: INITIAL_GATE_PHOTOS['nha-trai'].bannerUrl || INITIAL_GATE_PHOTOS['nha-trai'].url,
    cardImage: INITIAL_GATE_PHOTOS['nha-trai'].url,
    blurDataUrl:
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAADCAIAAAA7ljmRAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAMklEQVR4nAEnANj/ANzextbTzdDPysvIvgCsq6WgnpiUkYuHhoAA2drY0M/NysnGwb69V+cY3tT61N8AAAAASUVORK5CYII=',
    hostTitle: 'Gia đình Nhà Trai',
    parentsName: 'Ông Hồ Hoàng Đức & Bà Lê Thu Hà',
    isNearest: false,
    timeline: [
      {
        time: '10:30',
        title: 'Đón khách & Chụp hình Photobooth',
        description:
          'Khách mời thưởng thức trà chiều, bánh ngọt welcome và chụp ảnh lấy liền cùng cô dâu chú rể.',
        icon: 'camera',
      },
      {
        time: '11:30',
        title: 'Nghi thức Lễ Thành Hôn',
        description:
          'Cô dâu chú rể tiến vào lễ đường, trao nhẫn cưới và lời thề nguyện trăm năm.',
        icon: 'ring',
      },
      {
        time: '12:00',
        title: 'Tiệc Rượu & Giao lưu âm nhạc',
        description:
          'Khai tiệc ẩm thực Á - Âu kết hợp chương trình biểu diễn acoustic lãng mạn.',
        icon: 'champagne',
      },
      {
        time: '14:00',
        title: 'Tung hoa cưới & Tiễn khách',
        description:
          'Khoảnh khắc trao gửi may mắn với màn tung hoa cưới và cảm ơn quan khách.',
        icon: 'heart',
      },
    ],
  },
  'bao-hy': {
    id: 'bao-hy',
    name: 'Lễ báo hỷ',
    shortTitle: 'Tiệc Báo Hỷ',
    fullTitle: 'TIỆC BÁO HỶ – ĐÊM THÂN MẬT',
    accentColor: '#D4AF6A',
    accentDark: '#9E7B3B',
    accentLight: '#FCF9F2',
    dateDisplay: 'Thứ Năm, 31/12/2026 (Dương lịch)',
    timeDisplay: '18:30 Tối',
    isoDateTime: '2026-12-31T18:30:00+07:00',
    endDateTime: '2026-12-31T22:00:00+07:00',
    venueName: 'The Deck Saigon – Sảnh Garden Ven Sông',
    shortAddress: '38 Nguyễn Ư Dĩ, Thảo Điền, Quận 2, TP. HCM',
    fullAddress:
      'Số 38 Nguyễn Ư Dĩ, Phường Thảo Điền, TP. Thủ Đức (Quận 2 cũ), TP. Hồ Chí Minh',
    mapEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.012340036688!2d106.7380!3d10.8050!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752619bd50ef65%3A0x8f8786e18f8e1a2b!2sThe%20Deck%20Saigon!5e0!3m2!1svi!2s!4v1700000000000!5m2!1svi!2s',
    mapDirectionsUrl:
      'https://maps.google.com/?q=The+Deck+Saigon+38+Nguyen+U+Di+Thao+Dien',
    heroImage: INITIAL_GATE_PHOTOS['bao-hy'].bannerUrl || INITIAL_GATE_PHOTOS['bao-hy'].url,
    cardImage: INITIAL_GATE_PHOTOS['bao-hy'].url,
    blurDataUrl:
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAADCAIAAAA7ljmRAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAMklEQVR4nAEnANj/AObh3NjTzs3IwcC7tACupZ+XkIuFhX58dnQA29rYz87MycfEvru5U+UX3N96xL4AAAAASUVORK5CYII=',
    hostTitle: 'Buổi Tiệc Thân Mật Của Hai Chúng Mình',
    parentsName: 'Hồ Hoàng Việt Tiến & Phan Thanh Tuyền cùng bạn bè thân thiết',
    isNearest: false,
    timeline: [
      {
        time: '18:00',
        title: 'Sunset Cocktail & Đón khách',
        description:
          'Thưởng thức cocktail hoàng hôn bên bờ sông Sài Gòn và ghi lời chúc lên tranh ký tên.',
        icon: 'welcome',
      },
      {
        time: '19:00',
        title: 'First Dance & Chia sẻ câu chuyện',
        description:
          'Điệu nhảy mở màn dưới ánh đèn vàng ấm áp và những thước phim kỷ niệm chưa từng công bố.',
        icon: 'heart',
      },
      {
        time: '19:30',
        title: 'Intimate Dinner & Minigame',
        description:
          'Bữa tối ấm cúng cùng các trò chơi kết nối bạn bè với nhiều phần quà bất ngờ.',
        icon: 'champagne',
      },
      {
        time: '21:00',
        title: 'After Party & Acoustic Night',
        description: 'Cùng nâng ly và hát vang những bản tình ca dưới bầu trời sao.',
        icon: 'music',
      },
    ],
  },
};

export const EVENT_LIST: WeddingEvent[] = [
  WEDDING_EVENTS['nha-gai'],
  WEDDING_EVENTS['nha-trai'],
  WEDDING_EVENTS['bao-hy'],
];

export const INITIAL_STORE_DATA: StoreData = {
  guests: [
    {
      id: 'guest-1',
      name: 'Nguyễn Văn A',
      honorific: 'anh/chị',
      slug: 'nguyen-van-a',
      token: 'k9m2x',
      invitedEvents: ['nha-trai', 'bao-hy'],
      rsvp: {
        'nha-trai': { attending: 'yes', companions: 1 },
      },
      createdAt: '2026-10-15T08:00:00Z',
    },
    {
      id: 'guest-2',
      name: 'Trần Bích Ngọc',
      honorific: 'bạn',
      slug: 'tran-bich-ngoc',
      token: 'p4v8n',
      invitedEvents: ['nha-gai'],
      rsvp: {
        'nha-gai': { attending: 'yes', companions: 0 },
      },
      createdAt: '2026-10-16T09:30:00Z',
    },
    {
      id: 'guest-3',
      name: 'Lê Hoàng Nam',
      honorific: 'anh',
      slug: 'le-hoang-nam',
      token: 'w7q3z',
      invitedEvents: ['bao-hy'],
      rsvp: {},
      createdAt: '2026-10-18T14:20:00Z',
    },
    {
      id: 'guest-4',
      name: 'Phạm Gia Hân & Gia Đình',
      honorific: 'chị',
      slug: 'pham-gia-han',
      token: 't5r9b',
      invitedEvents: ['nha-gai', 'nha-trai', 'bao-hy'],
      rsvp: {
        'nha-gai': { attending: 'yes', companions: 2 },
        'nha-trai': { attending: 'yes', companions: 2 },
        'bao-hy': { attending: 'maybe', companions: 1 },
      },
      createdAt: '2026-10-20T10:15:00Z',
    },
  ],
  rsvps: [
    {
      guestId: 'guest-1',
      guestName: 'Nguyễn Văn A',
      eventId: 'nha-trai',
      attending: 'yes',
      companions: 1,
      updatedAt: '2026-10-21T11:00:00Z',
    },
    {
      guestId: 'guest-2',
      guestName: 'Trần Bích Ngọc',
      eventId: 'nha-gai',
      attending: 'yes',
      companions: 0,
      updatedAt: '2026-10-22T15:30:00Z',
    },
    {
      guestId: 'guest-4',
      guestName: 'Phạm Gia Hân & Gia Đình',
      eventId: 'nha-gai',
      attending: 'yes',
      companions: 2,
      updatedAt: '2026-10-23T09:10:00Z',
    },
    {
      guestId: 'guest-4',
      guestName: 'Phạm Gia Hân & Gia Đình',
      eventId: 'nha-trai',
      attending: 'yes',
      companions: 2,
      updatedAt: '2026-10-23T09:10:00Z',
    },
  ],
  wishes: [
    {
      id: 'wish-1',
      guestName: 'Trần Bích Ngọc',
      message:
        'Chúc Thanh Tuyền và Việt Tiến trăm năm hạnh phúc, luôn giữ mãi nụ cười rạng rỡ như ngày hôm nay nhé! Hẹn gặp hai bạn ở Lễ Vu Quy Nhà gái nha 🌸',
      createdAt: '2026-10-25T14:20:00Z',
      approved: true,
      eventBadge: 'nha-gai',
    },
    {
      id: 'wish-2',
      guestName: 'Nguyễn Văn A',
      message:
        'Chúc mừng hai em! Một hành trình mới thật rực rỡ, bình an và ngập tràn tiếng cười. Anh chắc chắn sẽ có mặt đúng giờ tại GEM Center!',
      createdAt: '2026-10-26T09:45:00Z',
      approved: true,
      eventBadge: 'nha-trai',
    },
    {
      id: 'wish-3',
      guestName: 'Hoàng Minh Tuấn',
      message:
        'Đôi trẻ đẹp đôi quá! Chúc hai bạn sớm có thiên thần nhỏ và mãi yêu thương nhau như thuở ban đầu. Hẹn cháy hết mình ở đêm Báo hỷ nhé 🥂✨',
      createdAt: '2026-10-27T18:10:00Z',
      approved: true,
      eventBadge: 'bao-hy',
    },
  ],
  photos: INITIAL_PHOTOS,
  gatePhotos: INITIAL_GATE_PHOTOS,
  slideshow: INITIAL_SLIDESHOW,
  stats: {
    pageViews: 248,
  },
};
