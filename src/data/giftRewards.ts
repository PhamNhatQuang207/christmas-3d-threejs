export type CosmeticIconType =
  | 'lipstick'
  | 'perfume'
  | 'serum'
  | 'palette'
  | 'cushion'
  | 'cream'
  | 'lipOil'
  | 'blush'
  | 'mascara'
  | 'highlighter'
  | 'nailPolish'
  | 'mist'
  | 'lipMask'
  | 'hairOil'
  | 'powder'
  | 'eyeliner'
  | 'bodyLotion'
  | 'bathBomb'
  | 'bobaVoucher'
  | 'diningVoucher'
  | 'coffeeVoucher'
  | 'bakeryVoucher'
  | 'hotpotVoucher'
  | 'cinemaVoucher';

export interface CosmeticItem {
  id: string;
  name: string;
  englishName: string;
  category: string;
  note: string;
  accentColor: string;
  iconType: CosmeticIconType;
  voucherCode?: string;
}

export interface ChristmasWish {
  en: string;
  vi: string;
}

export interface GiftReward {
  cosmetic: CosmeticItem;
  wish: ChristmasWish;
}

export const COSMETIC_ITEMS: CosmeticItem[] = [
  {
    id: 'velvet-ruby-lipstick',
    name: 'Son Nhung Lì Velvet Ruby',
    englishName: 'Velvet Ruby Matte Lipstick',
    category: 'Trang điểm môi',
    note: 'Sắc đỏ nhung Giáng Sinh quyến rũ • 3.5g • Lâu trôi mịn mượt suốt 10 giờ',
    accentColor: '#c92a37',
    iconType: 'lipstick',
  },
  {
    id: 'midnight-vanilla-edp',
    name: 'Nước Hoa Midnight Vanilla EDP',
    englishName: 'Midnight Vanilla Eau de Parfum',
    category: 'Nước hoa cao cấp',
    note: 'Hương vani Madagascar ấm áp hòa quyện gỗ tuyết tùng & xạ hương trắng • 50ml',
    accentColor: '#d4a14c',
    iconType: 'perfume',
  },
  {
    id: 'vitamin-c-serum',
    name: 'Tinh Chất Dưỡng Sáng Vitamin C Serum',
    englishName: 'Luminous Vitamin C Glow Serum',
    category: 'Chăm sóc da',
    note: 'Vitamin C tinh khiết 15% kết hợp Ferulic Acid giúp da căng bóng rạng rỡ • 30ml',
    accentColor: '#e88b38',
    iconType: 'serum',
  },
  {
    id: 'festive-glow-palette',
    name: 'Bảng Phấn Mắt Festive Glow 9 Ô',
    englishName: 'Festive Glow 9-Shade Eyeshadow Palette',
    category: 'Trang điểm mắt',
    note: '9 tông champagne, đồng ánh kim & nâu cacao mịn như bơ • Phiên bản giới hạn',
    accentColor: '#c98862',
    iconType: 'palette',
  },
  {
    id: 'dewy-silk-cushion',
    name: 'Phấn Nước Cushion Dewy Silk',
    englishName: 'Dewy Silk Radiance Cushion',
    category: 'Trang điểm nền',
    note: 'Che phủ mỏng nhẹ tự nhiên, hiệu ứng căng mọng sương mai & chống nắng SPF50+',
    accentColor: '#e0b391',
    iconType: 'cushion',
  },
  {
    id: 'camellia-hand-cream',
    name: 'Kem Dưỡng Tay Hoa Trà & Bơ Hạt Mỡ',
    englishName: 'Camellia & Shea Winter Hand Cream',
    category: 'Dưỡng thể',
    note: 'Phục hồi đôi tay mềm mịn giữa trời đông se lạnh • Hương hoa trà thanh khiết • 75ml',
    accentColor: '#d97a96',
    iconType: 'cream',
  },
  {
    id: 'rose-quartz-lip-oil',
    name: 'Son Bóng Dầu Lip Oil Rose Quartz',
    englishName: 'Rose Quartz Plumping Lip Oil',
    category: 'Trang điểm môi',
    note: 'Dầu nụ tầm xuân & jojoba tạo hiệu ứng môi căng mọng như thủy tinh trong veo',
    accentColor: '#df6f8b',
    iconType: 'lipOil',
  },
  {
    id: 'peach-velvet-blush',
    name: 'Má Hồng Kem Peach Velvet',
    englishName: 'Peach Velvet Cream Blush',
    category: 'Trang điểm má',
    note: 'Tông đào ửng nắng ấm áp, dễ tán đều bằng đầu ngón tay cho đôi má ửng hồng tự nhiên',
    accentColor: '#e47c67',
    iconType: 'blush',
  },
  {
    id: 'hydra-snow-cream',
    name: 'Kem Dưỡng Ẩm Ban Đêm Hydra Snow',
    englishName: 'Hydra Snow Barrier Night Cream',
    category: 'Chăm sóc da',
    note: 'Ceramide & Hyaluronic Acid đa tầng khóa ẩm suốt đêm đông • 50ml',
    accentColor: '#7eb7e2',
    iconType: 'cream',
  },
  {
    id: 'starlight-lash-mascara',
    name: 'Mascara Cong Mi Starlight Lash',
    englishName: 'Starlight Curl & Volume Mascara',
    category: 'Trang điểm mắt',
    note: 'Đầu cọ cong ôm sát hàng mi, chống lem trôi suốt 24 giờ cho ánh nhìn long lanh',
    accentColor: '#3a4962',
    iconType: 'mascara',
  },
  {
    id: 'champagne-highlighter',
    name: 'Phấn Bắt Sáng Champagne Highlighter',
    englishName: 'Champagne Frost Illuminating Powder',
    category: 'Trang điểm mặt',
    note: 'Hạt nhũ ngọc trai siêu mịn phản chiếu ánh nến ấm áp trên gò má & sống mũi',
    accentColor: '#e6c27a',
    iconType: 'highlighter',
  },
  {
    id: 'garnet-nail-polish',
    name: 'Sơn Móng Tay Ánh Nhũ Garnet',
    englishName: 'Garnet Shimmer Nail Lacquer',
    category: 'Làm đẹp móng',
    note: 'Sắc đỏ ngọc lựu lấp lánh ánh vàng kim • Bền màu bóng mượt như làm tại salon',
    accentColor: '#9e1c2b',
    iconType: 'nailPolish',
  },
  {
    id: 'rose-dew-mist',
    name: 'Xịt Khoáng Hoa Hồng Rose Dew Mist',
    englishName: 'Damask Rose Hydrating Facial Mist',
    category: 'Chăm sóc da',
    note: 'Tia sương siêu mịn cấp ẩm tức thì từ tinh chất hoa hồng Damask hữu cơ • 100ml',
    accentColor: '#dc7f9b',
    iconType: 'mist',
  },
  {
    id: 'berry-kiss-lip-mask',
    name: 'Mặt Nạ Ngủ Môi Berry Kiss',
    englishName: 'Winter Berry Overnight Lip Mask',
    category: 'Chăm sóc môi',
    note: 'Chiết xuất quả mọng giàu chất chống oxy hóa làm mềm môi khô chỉ sau một đêm',
    accentColor: '#c9436c',
    iconType: 'lipMask',
  },
  {
    id: 'argan-silky-hair-oil',
    name: 'Dầu Dưỡng Tóc Argan Silky Elixir',
    englishName: 'Moroccan Argan Silky Hair Elixir',
    category: 'Chăm sóc tóc',
    note: 'Tinh dầu Argan & hoa nhài giúp mái tóc suôn mượt, óng ả và lưu hương dịu nhẹ • 60ml',
    accentColor: '#d6993d',
    iconType: 'hairOil',
  },
  {
    id: 'satin-veil-powder',
    name: 'Phấn Phủ Kiềm Dầu Satin Veil',
    englishName: 'Satin Veil Translucent Setting Powder',
    category: 'Trang điểm nền',
    note: 'Bột phấn tơ tằm siêu mịn làm mờ lỗ chân lông và giữ lớp nền rạng rỡ cả ngày',
    accentColor: '#dfc6a8',
    iconType: 'powder',
  },
  {
    id: 'obsidian-wing-eyeliner',
    name: 'Kẻ Mắt Nước Obsidian Wing',
    englishName: 'Obsidian Precision Liquid Eyeliner',
    category: 'Trang điểm mắt',
    note: 'Ngòi bút lông mảnh 0.1mm sắc nét, mực đen tuyền chống nước cho đường eyeliner hoàn hảo',
    accentColor: '#5d6b80',
    iconType: 'eyeliner',
  },
  {
    id: 'winter-pine-body-lotion',
    name: 'Sữa Dưỡng Thể Winter Pine & Vanilla',
    englishName: 'Winter Pine & Warm Vanilla Body Lotion',
    category: 'Dưỡng thể',
    note: 'Kết cấu sữa nhẹ thấm nhanh với hương thông tuyết & vani dịu ngọt đêm Noel • 200ml',
    accentColor: '#3f8a65',
    iconType: 'bodyLotion',
  },
  {
    id: 'voucher-boba-50k',
    name: 'Voucher Trà Sữa 50.000đ',
    englishName: 'Bubble Tea Treat Voucher • 50K',
    category: 'Voucher đồ uống',
    note: 'Áp dụng cho mọi vị trà sữa trân châu đường đen, ô long kem cheese & topping tự chọn',
    accentColor: '#d68c54',
    iconType: 'bobaVoucher',
    voucherCode: 'NOEL-BOBA50',
  },
  {
    id: 'voucher-boba-duo',
    name: 'Voucher 2 Ly Trà Sữa Giáng Sinh',
    englishName: 'Festive Milk Tea Duo Voucher',
    category: 'Voucher đồ uống',
    note: 'Tặng 2 ly trà sữa size L kèm trân châu trắng giòn để rủ bạn bè hẹn hò mùa lễ hội',
    accentColor: '#c97848',
    iconType: 'bobaVoucher',
    voucherCode: 'NOEL-BOBA2X',
  },
  {
    id: 'voucher-dining-50k',
    name: 'Voucher Ăn Uống 50.000đ',
    englishName: 'Holiday Dining Voucher • 50K',
    category: 'Voucher ăn uống',
    note: 'Giảm ngay 50.000đ hóa đơn ăn vặt, đồ nướng hoặc món ngon Giáng Sinh không giới hạn món',
    accentColor: '#d9534f',
    iconType: 'diningVoucher',
    voucherCode: 'XMAS-FOOD50',
  },
  {
    id: 'voucher-dining-100k',
    name: 'Voucher Ăn Uống 100.000đ',
    englishName: 'Festive Feast Voucher • 100K',
    category: 'Voucher ăn uống',
    note: 'Ưu đãi 100.000đ cho bữa tiệc Giáng Sinh ấm cúng cùng gia đình hoặc hội bạn thân',
    accentColor: '#c83b3b',
    iconType: 'diningVoucher',
    voucherCode: 'XMAS-FOOD100',
  },
  {
    id: 'voucher-coffee-50k',
    name: 'Voucher Cà Phê & Matcha 50.000đ',
    englishName: 'Winter Café & Matcha Voucher • 50K',
    category: 'Voucher đồ uống',
    note: 'Thưởng thức latte nóng, matcha đá xay hoặc cacao marshmallow ấm áp ngày se lạnh',
    accentColor: '#5e9468',
    iconType: 'coffeeVoucher',
    voucherCode: 'NOEL-CAFE50',
  },
  {
    id: 'voucher-bakery-50k',
    name: 'Voucher Bánh Ngọt Giáng Sinh 50.000đ',
    englishName: 'Christmas Bakery Voucher • 50K',
    category: 'Voucher ăn uống',
    note: 'Đổi bánh kem khúc cây, cupcake tuyết trắng hoặc tiramisu thơm béo cho đêm Noel',
    accentColor: '#d49a5a',
    iconType: 'bakeryVoucher',
    voucherCode: 'NOEL-CAKE50',
  },
  {
    id: 'voucher-hotpot-150k',
    name: 'Voucher Lẩu Nướng Mùa Đông 150.000đ',
    englishName: 'Cozy Winter BBQ & Hotpot • 150K',
    category: 'Voucher ăn uống',
    note: 'Tặng ngay 150.000đ cho nồi lẩu nóng hổi hoặc tiệc BBQ thơm lừng giữa tiết trời đông',
    accentColor: '#e06c3e',
    iconType: 'hotpotVoucher',
    voucherCode: 'WINTER-BBQ150',
  },
  {
    id: 'voucher-cinema-combo',
    name: 'Voucher Vé Xem Phim + Bắp Nước',
    englishName: 'Christmas Movie & Popcorn Combo',
    category: 'Voucher giải trí',
    note: 'Bao gồm 1 vé xem phim 2D bất kỳ kèm combo bắp rang bơ phô mai & nước ngọt cỡ lớn',
    accentColor: '#b84a6a',
    iconType: 'cinemaVoucher',
    voucherCode: 'XMAS-MOVIE24',
  },
];

export const CHRISTMAS_WISHES: ChristmasWish[] = [
  {
    en: 'May your Christmas sparkle with moments of love, laughter, and timeless beauty.',
    vi: 'Chúc Giáng Sinh của bạn rực rỡ với những khoảnh khắc tràn đầy yêu thương, tiếng cười và vẻ đẹp vượt thời gian.',
  },
  {
    en: 'Wishing you a cozy holiday wrapped in warmth, glowing skin, and endless joy.',
    vi: 'Chúc bạn một mùa lễ hội ấm áp, làn da luôn rạng ngời và niềm vui bất tận bên những người thân yêu.',
  },
  {
    en: 'May every snowfall bring gentle peace and every candlelight whisper happy dreams to your heart.',
    vi: 'Chúc mỗi bông tuyết rơi mang đến sự bình yên dịu dàng và mỗi ánh nến thì thầm những giấc mơ đẹp trong tim bạn.',
  },
  {
    en: 'Here is to twinkling lights, warm cocoa, and a radiant you shining brighter than the Christmas star.',
    vi: 'Nâng ly chúc cho ánh đèn lung linh, ly ca cao ấm và một phiên bản rạng rỡ của bạn tỏa sáng hơn cả ngôi sao Noel.',
  },
  {
    en: 'May this festive season fill your home with sweet melodies and your days with effortless grace.',
    vi: 'Chúc mùa lễ hội năm nay lấp đầy ngôi nhà bạn bằng những giai điệu ngọt ngào và từng ngày trôi qua thật thanh tao, nhẹ nhàng.',
  },
  {
    en: 'Sending you winter hugs, golden memories, and a new year blooming with confidence and happiness.',
    vi: 'Gửi đến bạn những cái ôm ấm áp mùa đông, ký ức vàng son và một năm mới nở rộ đầy tự tin cùng hạnh phúc.',
  },
  {
    en: 'May the magic of Christmas paint a rosy glow on your cheeks and bring serenity to your soul.',
    vi: 'Chúc phép màu Giáng Sinh tô điểm nét ửng hồng rạng rỡ trên đôi má và mang lại sự bình an trong tâm hồn bạn.',
  },
  {
    en: 'Wishing you soft mornings by the fireplace and sparkling evenings filled with cherished company.',
    vi: 'Chúc bạn có những buổi sáng êm đềm bên lò sưởi và những buổi tối lấp lánh niềm vui bên người trân quý.',
  },
  {
    en: 'May your heart be light, your smile be bright, and every little wish come true this Christmas.',
    vi: 'Chúc trái tim bạn luôn nhẹ nhõm, nụ cười luôn tỏa sáng và mọi điều ước nhỏ bé đều thành hiện thực trong mùa Giáng Sinh này.',
  },
  {
    en: 'Treat yourself to a little luxury and a lot of love — you deserve all the magic of the season.',
    vi: 'Hãy nuông chiều bản thân bằng một chút sang trọng và thật nhiều yêu thương — bạn xứng đáng với mọi điều kỳ diệu của mùa lễ.',
  },
  {
    en: 'May the gentle chimes of Christmas bells invite luck, harmony, and radiance into your life.',
    vi: 'Chúc tiếng chuông Giáng Sinh ngân vang mang theo may mắn, hòa thuận và nét rạng ngời bước vào cuộc sống của bạn.',
  },
  {
    en: 'Warmest wishes for a holiday season as unforgettable and luminous as fresh snow in starlight.',
    vi: 'Gửi ngàn lời chúc ấm áp cho một mùa Giáng Sinh đáng nhớ và lung linh tựa tuyết đầu mùa dưới ánh sao.',
  },
  {
    en: 'May kindness surround you like a cozy velvet scarf throughout this Christmas and beyond.',
    vi: 'Chúc sự tử tế luôn ôm ấp bạn như chiếc khăn nhung ấm áp suốt mùa Giáng Sinh này và cả chặng đường phía trước.',
  },
  {
    en: 'Wishing you days kissed with festive cheer, sweet scents, and glowing confidence in every step.',
    vi: 'Chúc những ngày của bạn ngập tràn không khí lễ hội, hương thơm ngọt ngào và sự tự tin tỏa sáng trong từng bước chân.',
  },
  {
    en: 'May the wonder of Christmas linger in your heart long after the last ornament is packed away.',
    vi: 'Chúc sự kỳ diệu của đêm Giáng Sinh mãi đọng lại trong tim bạn ngay cả khi mùa lễ hội đã khép lại.',
  },
  {
    en: 'Celebrate the beauty of simple moments, warm laughter, and timeless memories this Merry Christmas.',
    vi: 'Hãy tận hưởng vẻ đẹp của những khoảnh khắc giản dị, tiếng cười giòn tan và ký ức mãi xanh trong mùa Giáng Sinh an lành.',
  },
  {
    en: 'May your spirit shine with golden warmth and your new year unfold like the sweetest gift.',
    vi: 'Chúc tinh thần bạn luôn tỏa sáng hơi ấm vàng son và năm mới mở ra dịu dàng như món quà ngọt ngào nhất.',
  },
  {
    en: 'Wishing you peaceful nights, joyful mornings, and endless reasons to smile under the mistletoe.',
    vi: 'Chúc bạn những đêm đông bình yên, buổi sáng hân hoan và vô vàn lý do để mỉm cười hạnh phúc.',
  },
  {
    en: 'May love be your brightest ornament and joy be the song playing softly in your heart.',
    vi: 'Chúc yêu thương là món đồ trang trí rực rỡ nhất và niềm vui là bản nhạc ngân nga dịu dàng trong tim bạn.',
  },
  {
    en: 'Merry Christmas! May every ribbon untied today reveal happiness, beauty, and sweet surprises.',
    vi: 'Giáng Sinh vui vẻ! Chúc mỗi dải ruy băng được mở ra hôm nay đều mang lại niềm vui, nét đẹp và bất ngờ ngọt ngào.',
  },
];

let cosmeticDeck: number[] = [];
let wishDeck: number[] = [];

function shuffledIndices(length: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function drawRandomGiftReward(): GiftReward {
  if (cosmeticDeck.length === 0) {
    cosmeticDeck = shuffledIndices(COSMETIC_ITEMS.length);
  }
  if (wishDeck.length === 0) {
    wishDeck = shuffledIndices(CHRISTMAS_WISHES.length);
  }
  const cIdx = cosmeticDeck.pop()!;
  const wIdx = wishDeck.pop()!;
  return {
    cosmetic: COSMETIC_ITEMS[cIdx],
    wish: CHRISTMAS_WISHES[wIdx],
  };
}

export function renderCosmeticSvg(iconType: CosmeticIconType, accentColor: string): string {
  const gold = '#e6c27a';
  const goldDark = '#b88f46';
  const cream = '#f6efe4';

  let body = '';
  switch (iconType) {
    case 'lipstick':
      body = `
        <rect x="22" y="34" width="20" height="22" rx="3" fill="#182330" stroke="${gold}" stroke-width="1.8"/>
        <rect x="24" y="25" width="16" height="10" rx="1.5" fill="${gold}"/>
        <path d="M26 25V13c0-1.5 2-4.5 6-5.5 3.8 1 6 3.4 6 5.5v12z" fill="${accentColor}"/>
        <ellipse cx="32" cy="12" rx="4.5" ry="2.2" fill="rgba(255,255,255,0.28)" transform="rotate(-18 32 12)"/>
      `;
      break;
    case 'perfume':
      body = `
        <rect x="25" y="10" width="14" height="9" rx="2" fill="${gold}" stroke="${goldDark}" stroke-width="1.2"/>
        <rect x="28" y="19" width="8" height="4" fill="${goldDark}"/>
        <rect x="16" y="23" width="32" height="31" rx="7" fill="rgba(246,239,228,0.14)" stroke="${gold}" stroke-width="1.8"/>
        <rect x="19" y="29" width="26" height="22" rx="4.5" fill="${accentColor}" opacity="0.86"/>
        <rect x="23" y="34" width="18" height="11" rx="2" fill="${cream}" opacity="0.92"/>
        <line x1="26" y1="39.5" x2="38" y2="39.5" stroke="#182330" stroke-width="1.4" stroke-linecap="round"/>
      `;
      break;
    case 'serum':
    case 'hairOil':
      body = `
        <path d="M29 9h6v7h-6z" fill="#1b2633" stroke="${gold}" stroke-width="1.5"/>
        <rect x="25" y="16" width="14" height="5" rx="2" fill="${gold}"/>
        <path d="M22 25c0-2 3-4 10-4s10 2 10 4v26a5 5 0 0 1-5 5H27a5 5 0 0 1-5-5V25z" fill="${accentColor}" opacity="0.88" stroke="${gold}" stroke-width="1.7"/>
        <rect x="26" y="32" width="12" height="16" rx="2" fill="${cream}" opacity="0.9"/>
        <path d="M32 35c2 2.6 3.5 4.2 3.5 6a3.5 3.5 0 0 1-7 0c0-1.8 1.5-3.4 3.5-6z" fill="${accentColor}"/>
      `;
      break;
    case 'palette':
      body = `
        <rect x="11" y="15" width="42" height="34" rx="5" fill="#17222e" stroke="${gold}" stroke-width="1.8"/>
        <circle cx="21" cy="25" r="4.5" fill="${accentColor}"/>
        <circle cx="32" cy="25" r="4.5" fill="${gold}"/>
        <circle cx="43" cy="25" r="4.5" fill="#d97a96"/>
        <circle cx="21" cy="38" r="4.5" fill="#8b4d3b"/>
        <circle cx="32" cy="38" r="4.5" fill="#f1d9b5"/>
        <circle cx="43" cy="38" r="4.5" fill="#70323e"/>
      `;
      break;
    case 'cushion':
    case 'blush':
    case 'highlighter':
    case 'powder':
      body = `
        <circle cx="32" cy="34" r="19" fill="#17222e" stroke="${gold}" stroke-width="2"/>
        <circle cx="32" cy="34" r="13.5" fill="${accentColor}" opacity="0.9"/>
        <path d="M23 28a11 11 0 0 1 15 0" stroke="rgba(255,255,255,0.4)" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <rect x="27" y="10" width="10" height="4" rx="2" fill="${gold}"/>
      `;
      break;
    case 'mascara':
    case 'eyeliner':
      body = `
        <rect x="19" y="14" width="9" height="40" rx="2.5" fill="#17222e" stroke="${gold}" stroke-width="1.6"/>
        <rect x="19" y="14" width="9" height="12" rx="2" fill="${accentColor}"/>
        <rect x="37" y="28" width="9" height="26" rx="2.5" fill="${gold}"/>
        <line x1="41.5" y1="11" x2="41.5" y2="28" stroke="${cream}" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M38 14h7M38 17h7M38 20h7" stroke="${accentColor}" stroke-width="2" stroke-linecap="round"/>
      `;
      break;
    case 'nailPolish':
      body = `
        <rect x="26" y="10" width="12" height="16" rx="2" fill="#17222e" stroke="${gold}" stroke-width="1.6"/>
        <path d="M18 28a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v21a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6V28z" fill="${accentColor}" stroke="${gold}" stroke-width="1.7"/>
        <path d="M23 31v16" stroke="rgba(255,255,255,0.38)" stroke-width="2.5" stroke-linecap="round"/>
      `;
      break;
    case 'mist':
    case 'bodyLotion':
      body = `
        <rect x="28" y="9" width="8" height="7" rx="1.5" fill="${gold}"/>
        <rect x="24" y="16" width="16" height="5" rx="1.5" fill="#1b2633" stroke="${gold}" stroke-width="1.2"/>
        <rect x="19" y="21" width="26" height="34" rx="6" fill="${accentColor}" opacity="0.88" stroke="${gold}" stroke-width="1.7"/>
        <rect x="23" y="29" width="18" height="18" rx="3" fill="${cream}" opacity="0.92"/>
        <circle cx="32" cy="38" r="4" fill="${accentColor}" opacity="0.8"/>
      `;
      break;
    case 'lipOil':
      body = `
        <rect x="25" y="10" width="14" height="14" rx="3" fill="${gold}"/>
        <rect x="22" y="24" width="20" height="30" rx="6" fill="${accentColor}" opacity="0.88" stroke="${gold}" stroke-width="1.7"/>
        <ellipse cx="28" cy="36" rx="2.2" ry="8" fill="rgba(255,255,255,0.35)"/>
      `;
      break;
    case 'bobaVoucher':
      body = `
        <path d="M36 9l-3 13" stroke="${gold}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M21 22c0-5 5-8 11-8s11 3 11 8z" fill="rgba(246,239,228,0.16)" stroke="${gold}" stroke-width="1.6"/>
        <path d="M19 22h26l-3.4 30a4 4 0 0 1-4 3.5H26.4a4 4 0 0 1-4-3.5L19 22z" fill="${accentColor}" opacity="0.92" stroke="${gold}" stroke-width="1.7"/>
        <path d="M21 31c4-2 8 2 11 0s7-2 11 0" stroke="${cream}" stroke-width="1.5" opacity="0.7" fill="none"/>
        <circle cx="27" cy="48" r="2.3" fill="#171419"/>
        <circle cx="32.5" cy="50" r="2.3" fill="#171419"/>
        <circle cx="37.5" cy="47.5" r="2.3" fill="#171419"/>
        <circle cx="30" cy="44" r="2.1" fill="#171419"/>
      `;
      break;
    case 'diningVoucher':
      body = `
        <path d="M10 23a3 3 0 0 1 3-3h38a3 3 0 0 1 3 3v4.5a3.5 3.5 0 0 0 0 7V41a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3v-6.5a3.5 3.5 0 0 0 0-7V23z" fill="${accentColor}" opacity="0.9" stroke="${gold}" stroke-width="1.8"/>
        <line x1="25" y1="22" x2="25" y2="42" stroke="${gold}" stroke-width="1.4" stroke-dasharray="2.5 2.5"/>
        <path d="M16.5 27v10M19.5 27v4.5a2 2 0 0 1-3 0V27" stroke="${cream}" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M39 27l1.6 3.3 3.6.5-2.6 2.5.6 3.6L39 35.2l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="${cream}"/>
      `;
      break;
    case 'coffeeVoucher':
      body = `
        <path d="M23 11c0 2 2 2.5 2 4.5M32 9c0 2 2 2.5 2 4.5M41 11c0 2 2 2.5 2 4.5" stroke="${gold}" stroke-width="1.5" stroke-linecap="round"/>
        <rect x="19" y="19" width="26" height="5.5" rx="2" fill="${gold}"/>
        <path d="M21 24.5h22l-2.6 28a3.5 3.5 0 0 1-3.5 3H27.1a3.5 3.5 0 0 1-3.5-3L21 24.5z" fill="${accentColor}" opacity="0.9" stroke="${gold}" stroke-width="1.7"/>
        <path d="M22.2 33h19.6l-1 11H23.2z" fill="${cream}" opacity="0.9"/>
        <circle cx="32" cy="38.5" r="3" fill="${accentColor}"/>
      `;
      break;
    case 'bakeryVoucher':
      body = `
        <circle cx="32" cy="14" r="3.4" fill="#c92a37"/>
        <path d="M19 30c0-6.5 5.8-12 13-12s13 5.5 13 12c0 2.4-2 4-4.5 4H23.5c-2.5 0-4.5-1.6-4.5-4z" fill="${cream}" stroke="${gold}" stroke-width="1.6"/>
        <path d="M21 34h22l-3 18a3.5 3.5 0 0 1-3.5 3h-9a3.5 3.5 0 0 1-3.5-3l-3-18z" fill="${accentColor}" opacity="0.92" stroke="${gold}" stroke-width="1.6"/>
        <line x1="27" y1="36" x2="28" y2="52" stroke="${gold}" stroke-width="1.2" opacity="0.7"/>
        <line x1="32" y1="36" x2="32" y2="52" stroke="${gold}" stroke-width="1.2" opacity="0.7"/>
        <line x1="37" y1="36" x2="36" y2="52" stroke="${gold}" stroke-width="1.2" opacity="0.7"/>
      `;
      break;
    case 'hotpotVoucher':
      body = `
        <path d="M24 14c0 2.5 2 3 2 5.5M32 12c0 2.5 2 3 2 5.5M40 14c0 2.5 2 3 2 5.5" stroke="${gold}" stroke-width="1.6" stroke-linecap="round"/>
        <line x1="38" y1="22" x2="50" y2="14" stroke="${cream}" stroke-width="2" stroke-linecap="round"/>
        <line x1="40" y1="25" x2="52" y2="19" stroke="${cream}" stroke-width="2" stroke-linecap="round"/>
        <path d="M14 29h36c0 11.5-8 20-18 20s-18-8.5-18-20z" fill="${accentColor}" opacity="0.92" stroke="${gold}" stroke-width="1.8"/>
        <rect x="24" y="49" width="16" height="4.5" rx="2" fill="${gold}"/>
      `;
      break;
    case 'cinemaVoucher':
      body = `
        <path d="M10 21a3 3 0 0 1 3-3h38a3 3 0 0 1 3 3v6a3.5 3.5 0 0 0 0 7v6a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3v-6a3.5 3.5 0 0 0 0-7v-6z" fill="${accentColor}" opacity="0.92" stroke="${gold}" stroke-width="1.8"/>
        <rect x="16" y="24" width="32" height="15" rx="2" stroke="${gold}" stroke-width="1.3" fill="rgba(16,24,34,0.35)"/>
        <path d="M32 26.2l1.4 3 3.2.4-2.3 2.2.6 3.2-2.9-1.5-2.9 1.5.6-3.2-2.3-2.2 3.2-.4z" fill="${gold}"/>
      `;
      break;
    case 'lipMask':
    case 'cream':
    default:
      body = `
        <rect x="16" y="18" width="32" height="9" rx="3" fill="${gold}"/>
        <path d="M15 27h34l-3 22a6 6 0 0 1-6 5H24a6 6 0 0 1-6-5l-3-22z" fill="${accentColor}" opacity="0.9" stroke="${gold}" stroke-width="1.7"/>
        <rect x="22" y="34" width="20" height="12" rx="2.5" fill="${cream}" opacity="0.9"/>
        <circle cx="32" cy="40" r="2.6" fill="${accentColor}"/>
      `;
      break;
  }

  return `
    <svg viewBox="0 0 64 64" width="56" height="56" fill="none" xmlns="http://www.w3.org/2000/svg">
      ${body}
      <path d="M51 11l1.2 2.8L55 15l-2.8 1.2L51 19l-1.2-2.8L47 15l2.8-1.2L51 11z" fill="${gold}"/>
      <circle cx="13" cy="14" r="1.4" fill="${gold}" opacity="0.75"/>
    </svg>
  `.trim();
}
