import '../styles/coverflow.css';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Heart,
  Link2,
  Play,
  RefreshCw,
  Star,
  ThumbsUp,
  Video,
} from 'lucide-react';
import { usePageMetadata } from '../hooks/usePageMetadata';
import {
  getAllTemplates,
  getFeaturedTemplates,
  getPricingPlans,
} from '../services/catalogService';
import type { WeddingTemplate } from '../types/domain';

interface HomePageProps {
  onPreviewTemplate: (template: WeddingTemplate) => void;
  onSelectTemplate: (template: WeddingTemplate) => void;
  onVideoDemo?: (template: WeddingTemplate) => void;
}

interface CoverflowItem {
  slug: string;
  name: string;
  imageUrl: string;
  desc: string;
  tags: string[];
  isNew?: boolean;
}

const COVERFLOW_TEMPLATES: CoverflowItem[] = [
  {
    slug: 'minimalism_darkred',
    name: 'Minimalism - Đỏ Đậm',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/minimalism_darkred.d60d4ed8.webp',
    desc: 'Tối giản sang trọng với nền kem, tông đỏ đô, hoa mẫu đơn và dấu sáp trái tim',
    tags: ['Tối giản', 'Đỏ Đậm'],
  },
  {
    slug: 'minimalism_brown',
    name: 'Minimalism - Nâu',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/minimalism_brown.4ee237c0.webp',
    desc: 'Phong cách Hàn Quốc ấm áp với tông nâu kem và khung ảnh kỷ niệm tinh tế',
    tags: ['Tối giản', 'Nâu'],
  },
  {
    slug: 'song_hy_green',
    name: 'Song Hỷ - Xanh',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/song_hy_green.7f0d10fa.webp',
    desc: 'Sự kết hợp hài hòa giữa chữ Song Hỷ truyền thống và sắc xanh rêu hiện đại',
    tags: ['Truyền thống', 'Xanh'],
  },
  {
    slug: 'minimalism_darkblue',
    name: 'Minimalism - Lam Đậm',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/minimalism_darkblue.4cb70355.webp',
    desc: 'Vẻ đẹp thanh lịch, trang nhã với sắc xanh lam đậm hiện đại',
    tags: ['Tối giản', 'Lam Đậm'],
  },
  {
    slug: 'boho_floral_green',
    name: 'Hoa Mộc - Xanh',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/boho_floral_green.ad64d9e9.webp',
    desc: 'Họa tiết hoa lá tự nhiên nhẹ nhàng cho tiệc cưới ngoài trời hoặc sân vườn',
    tags: ['Hoa lá', 'Xanh'],
  },
  {
    slug: 'song_hy_red',
    name: 'Song Hỷ - Đỏ',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/song_hy_red.197afce7.webp',
    desc: 'Sắc đỏ truyền thống rực rỡ, chuẩn phong tục lễ cưới Việt Nam',
    tags: ['Truyền thống', 'Đỏ'],
  },
  {
    slug: 'song_hy_v2_red',
    name: 'Song Hỷ V2 - Đỏ',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/song_hy_v2_red.b7d86a91.webp',
    desc: 'Thiết kế Song Hỷ thế hệ mới với bố cục trang trọng và điểm nhấn ánh kim',
    tags: ['Truyền thống', 'Đỏ'],
    isNew: true,
  },
  {
    slug: 'minimalism_darkbrown',
    name: 'Minimalism - Nâu Đậm',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/minimalism_darkbrown.06e3bfff.webp',
    desc: 'Tông nâu trầm cổ điển kết hợp nghệ thuật sắp đặt chữ tinh tế',
    tags: ['Tối giản', 'Nâu Đậm'],
    isNew: true,
  },
  {
    slug: 'jasmine_white',
    name: 'Mai Lan - Trắng',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/jasmine_white.16e1ed7f.webp',
    desc: 'Sắc trắng tinh khôi điểm xuyết hoa nhài thanh khiết',
    tags: ['Hoa lá', 'Trắng'],
  },
  {
    slug: 'silk_ribbon_green',
    name: 'Tơ Duyên - Xanh',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/silk_ribbon_green.0e99b42a.webp',
    desc: 'Dải lụa mềm mại tượng trưng cho sợi tơ hồng gắn kết đôi lứa',
    tags: ['Hiện đại', 'Xanh'],
  },
  {
    slug: 'minimalism_green',
    name: 'Minimalism - Xanh',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/minimalism_green.18f0f6fd.webp',
    desc: 'Phong cách tối giản tươi mát với tông xanh lá dịu mắt',
    tags: ['Tối giản', 'Xanh'],
  },
  {
    slug: 'glass_garden_green',
    name: 'Vườn Kính - Xanh',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/glass_garden_green.aacdf716.webp',
    desc: 'Không gian khu vườn ngập tràn ánh sáng và hoa cỏ lãng mạn',
    tags: ['Hoa lá', 'Xanh'],
  },
  {
    slug: 'applique_lace_white',
    name: 'Ren Thêu - Trắng',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/applique_lace_white.4c8cc4dc.webp',
    desc: 'Lấy cảm hứng từ họa tiết ren váy cưới thêu tay tỉ mỉ, kiêu sa',
    tags: ['Sang trọng', 'Trắng'],
    isNew: true,
  },
  {
    slug: 'dragon_phoenix_v3_red',
    name: 'Long Phụng V3 - Đỏ',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/dragon_phoenix_v3_red.e041b5dd.webp',
    desc: 'Họa tiết Rồng Phượng sum vầy mang đậm bản sắc văn hóa Á Đông',
    tags: ['Truyền thống', 'Đỏ'],
  },
  {
    slug: 'silk_ribbon_darkred',
    name: 'Tơ Duyên - Đỏ Đậm',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/silk_ribbon_darkred.5ee948b0.webp',
    desc: 'Sắc đỏ rượu vang quyến rũ hòa quyện cùng nét chữ bay bổng',
    tags: ['Sang trọng', 'Đỏ Đậm'],
  },
  {
    slug: 'baroque_v2_darkgreen',
    name: 'Baroque V2 - Xanh Đậm',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/baroque_v2_darkgreen.d32942f1.webp',
    desc: 'Hoa văn hoàng gia cổ điển Châu Âu trên nền xanh lục bảo quyền quý',
    tags: ['Sang trọng', 'Xanh Đậm'],
  },
  {
    slug: 'baroque_gold',
    name: 'Baroque - Vàng',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/baroque_gold.b694b292.webp',
    desc: 'Vẻ đẹp lộng lẫy, vương giả với họa tiết Baroque mạ vàng',
    tags: ['Sang trọng', 'Vàng'],
  },
  {
    slug: 'marble_yellow',
    name: 'Cẩm Thạch - Vàng',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/marble_yellow.e8c15e5a.webp',
    desc: 'Vân đá cẩm thạch sang trọng điểm xuyết sắc vàng ấm áp',
    tags: ['Hiện đại', 'Vàng'],
    isNew: true,
  },
  {
    slug: 'baroque_v2_darkred',
    name: 'Baroque V2 - Đỏ Đậm',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/baroque_v2_darkred.fb78df9c.webp',
    desc: 'Phong cách quý tộc cổ điển với sắc đỏ nhung trầm ấm',
    tags: ['Sang trọng', 'Đỏ Đậm'],
  },
  {
    slug: 'dried_flower_v2_green',
    name: 'Hoa Khô V2 - Xanh',
    imageUrl:
      '/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/dried_flower_v2_green.039f496a.webp',
    desc: 'Nét đẹp mộc mạc, thơ mộng của hoa khô vintage và màu xanh olive',
    tags: ['Hoa lá', 'Xanh'],
    isNew: true,
  },
];

interface ChungDoiReview {
  id: string;
  platform: 'Google' | 'Facebook';
  date: string;
  author: string;
  avatarUrl?: string;
  content: string;
  link: string;
}

const CHUNGDOI_REVIEWS: ChungDoiReview[] = [
  {
    id: 'rev-1',
    platform: 'Google',
    date: 'Tháng 9/2026',
    author: 'Ngọc Mai Vũ',
    content: 'Rất hài lòng với dịch vụ',
    link: 'https://www.google.com/maps',
  },
  {
    id: 'rev-2',
    platform: 'Facebook',
    date: 'Tháng 8/2026',
    author: 'Hoàng Tân',
    avatarUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Freviewer-avatars_2Ffacebook-hoang-tan-2026-08-18.webp_w_96_q_75.webp',
    content: 'Mẫu mã nhiều tha hồ tự lựa chọn\ngiá cả phải chăng\n😘😘',
    link: 'https://www.facebook.com',
  },
  {
    id: 'rev-3',
    platform: 'Google',
    date: 'Tháng 9/2026',
    author: 'Leductrung Le',
    avatarUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Freviewer-avatars_2Fgoogle-le-duc-trung-2026-09.webp_w_96_q_75.webp',
    content:
      'Mẫu mã thiệp của shop rất đẹp và đa dạng. Shop hỗ trợ siêu nhiệt tình và chu đáo. Mình cảm thấy rất hài lòng. Sau này ai cưới mình sẽ gthieu để sử dụng tiếp sản phẩm bên shop',
    link: 'https://www.google.com/maps',
  },
  {
    id: 'rev-4',
    platform: 'Facebook',
    date: 'Tháng 7/2026',
    author: 'Đinh Thị Thu Thương',
    avatarUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Freviewer-avatars_2Ffacebook-dinh-thi-thu-thuong-2026-07-24.webp_w_96_q_75.webp',
    content: 'Nhanh , đẹp , tiện lợi . 10điểm',
    link: 'https://www.facebook.com',
  },
  {
    id: 'rev-5',
    platform: 'Google',
    date: 'Tháng 9/2026',
    author: 'vũ duyên',
    avatarUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Freviewer-avatars_2Fgoogle-vu-duyen-2026-09.webp_w_96_q_75.webp',
    content:
      'Quá uy tín,nhiệt tình và đa dạng thỏa thích làm thiệp.1 nghìn điểm nha shop ơi.ai sắp muốn làm thiệp online mà bỏ qua App này thì phí lắm ạ.rẻ-đẹp-chất lượng và đúng theo mẫu dâu rể yêu thích và thỏa sức tạo thiệp❤️❤️❤️',
    link: 'https://www.google.com/maps',
  },
  {
    id: 'rev-6',
    platform: 'Facebook',
    date: 'Tháng 7/2026',
    author: 'Hương Vũ',
    avatarUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Freviewer-avatars_2Ffacebook-huong-vu-2026-07-06.webp_w_96_q_75.webp',
    content: 'Thiệp rất đầy đủ thông tin, đẹp và dễ làm ạ, tư vấn cũng rất nhiệt tình ạ ❤',
    link: 'https://www.facebook.com',
  },
  {
    id: 'rev-7',
    platform: 'Google',
    date: 'Tháng 9/2026',
    author: 'Vinh Le',
    avatarUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Freviewer-avatars_2Fgoogle-vinh-le-2026-09.webp_w_96_q_75.webp',
    content: 'Mẫu đẹp, sang trọng và rất tiện lợi lun',
    link: 'https://www.google.com/maps',
  },
  {
    id: 'rev-8',
    platform: 'Facebook',
    date: 'Tháng 5/2026',
    author: 'Thoại Võ',
    avatarUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Freviewer-avatars_2Ffacebook-thoai-vo-2026-05-27.webp_w_96_q_75.webp',
    content: 'Nhanh tiện đẹp thiệp giữ được lâu về sau này. Cảm ơn shop ạ',
    link: 'https://www.facebook.com',
  },
  {
    id: 'rev-9',
    platform: 'Google',
    date: 'Tháng 9/2026',
    author: 'Cheese',
    avatarUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Freviewer-avatars_2Fgoogle-cheese-2026-09.webp_w_96_q_75.webp',
    content:
      'Mẫu thiệp đa dạng, dễ sử dụng, có thể tạo song ngữ. Đội ngũ hỗ trợ rất nhiệt tình. Mình đã sử dụng dịch vụ và rất hài lòng.',
    link: 'https://www.google.com/maps',
  },
  {
    id: 'rev-10',
    platform: 'Facebook',
    date: 'Tháng 5/2026',
    author: 'Lý Hoàng Gia Thư',
    avatarUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Freviewer-avatars_2Ffacebook-ly-hoang-gia-thu-2026-05-08.webp_w_96_q_75.webp',
    content: 'Rất tốt và rất nhiệt tình đáng yêu',
    link: 'https://www.facebook.com',
  },
  {
    id: 'rev-11',
    platform: 'Google',
    date: 'Tháng 9/2026',
    author: 'Em37 Hoang',
    avatarUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Freviewer-avatars_2Fgoogle-em37-hoang-2026-09.webp_w_96_q_75.webp',
    content: 'Shop có nhiều mẫu thiệp onl đẹp lắm, m.n vào xem thử',
    link: 'https://www.google.com/maps',
  },
  {
    id: 'rev-12',
    platform: 'Facebook',
    date: 'Tháng 5/2026',
    author: 'Ánh Dươngg',
    avatarUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Freviewer-avatars_2Ffacebook-anh-duongg-2026-05-06.webp_w_96_q_75.webp',
    content: 'thiệp đẹp tư vẫn nhiệt tình lắm !!',
    link: 'https://www.facebook.com',
  },
  {
    id: 'rev-13',
    platform: 'Google',
    date: 'Tháng 8/2026',
    author: 'Huong Pham',
    avatarUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Freviewer-avatars_2Fgoogle-huong-pham-2026-08.webp_w_96_q_75.webp',
    content:
      'Thực sự rất vui vì trải nghiệm làm thiệp tại đây. Không chỉ có kho mẫu đẹp, đa dạng mà dịch vụ chăm sóc khách hàng mới là điểm cộng lớn nhất. Các bạn hỗ trợ cực kỳ nhiệt huyết, giải đáp mọi thắc mắc chi tiết. Cảm ơn các bạn đã tạo ra sản phẩm tuyệt vời! Chúc các bạn ngày càng phát triển nhé❤️',
    link: 'https://www.google.com/maps',
  },
  {
    id: 'rev-14',
    platform: 'Facebook',
    date: 'Tháng 5/2026',
    author: 'Mai Ánh',
    avatarUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Freviewer-avatars_2Ffacebook-mai-anh-2026-05-01.webp_w_96_q_75.webp',
    content: '10 điểm không có nhưngg',
    link: 'https://www.facebook.com',
  },
  {
    id: 'rev-15',
    platform: 'Google',
    date: 'Tháng 8/2026',
    author: 'Huỳnh Trần Anh Thư',
    avatarUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Freviewer-avatars_2Fgoogle-huynh-tran-anh-thu-2026-08.webp_w_96_q_75.webp',
    content: 'Shop tư vấn nhiệt tình, chu đáo, tận tâm, mẫu thiệp đa dạng, đẹp, sang trọng',
    link: 'https://www.google.com/maps',
  },
];

const TEMPLATE_SWITCH_PREVIEWS = [
  {
    slug: 'minimalism_darkred',
    name: 'Minimalism - Đỏ Đậm',
    imageUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Fhomepage_2Ftemplate-switch_2Fv2_2Fvi_2Fminimalism_darkred.webp_w_3840_q_75.jpg',
  },
  {
    slug: 'song_hy_green',
    name: 'Song Hỷ - Xanh',
    imageUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Fhomepage_2Ftemplate-switch_2Fv2_2Fvi_2Fsong_hy_green.webp_w_3840_q_75.jpg',
  },
  {
    slug: 'minimalism_brown',
    name: 'Minimalism - Nâu',
    imageUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Fhomepage_2Ftemplate-switch_2Fv2_2Fvi_2Fminimalism_brown.webp_w_3840_q_75.jpg',
  },
  {
    slug: 'dragon_phoenix_v3_red',
    name: 'Long Phụng V3 - Đỏ',
    imageUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Fhomepage_2Ftemplate-switch_2Fv2_2Fvi_2Fdragon_phoenix_v3_red.webp_w_3840_q_75.jpg',
  },
  {
    slug: 'baroque_v2_darkred',
    name: 'Baroque V2 - Đỏ Đậm',
    imageUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Fhomepage_2Ftemplate-switch_2Fv2_2Fvi_2Fbaroque_v2_darkred.webp_w_3840_q_75.webp',
  },
];

interface LanguageTranslation {
  label: string;
  groom: string;
  bride: string;
  inviteTitle: string;
  guestName: string;
  inviteSub: string;
  ceremonyAt: string;
  buttonText: string;
}

const MULTILINGUAL_DATA: LanguageTranslation[] = [
  {
    label: 'Tiếng Việt',
    groom: 'Groom',
    bride: 'Bride',
    inviteTitle: 'Cordially Invites',
    guestName: 'Gia Đình Bạn Minh Anh',
    inviteSub: 'Join us in celebrating our special day',
    ceremonyAt: 'The ceremony will be held at the family residence',
    buttonText: 'Tap to open invitation',
  },
  {
    label: 'English',
    groom: 'Groom',
    bride: 'Bride',
    inviteTitle: 'Cordially Invites',
    guestName: 'Minh Anh & Family',
    inviteSub: 'Join us in celebrating our special day',
    ceremonyAt: 'The ceremony will be held at the family residence',
    buttonText: 'Tap to open invitation',
  },
  {
    label: '简体中文',
    groom: '新郎',
    bride: '新娘',
    inviteTitle: '诚挚邀请',
    guestName: '明英全家',
    inviteSub: '诚邀您见证我们的幸福时刻',
    ceremonyAt: '婚礼将于私宅举行',
    buttonText: '点击打开请柬',
  },
  {
    label: 'Español',
    groom: 'Novio',
    bride: 'Novia',
    inviteTitle: 'Invita cordialmente a',
    guestName: 'Familia de Minh Anh',
    inviteSub: 'Acompáñanos a celebrar nuestro día especial',
    ceremonyAt: 'La ceremonia se celebrará en la residencia familiar',
    buttonText: 'Toca para abrir la invitación',
  },
  {
    label: 'हिन्दी',
    groom: 'वर',
    bride: 'वधू',
    inviteTitle: 'सादर आमंत्रित करते हैं',
    guestName: 'मिन्ह अन्ह और परिवार',
    inviteSub: 'हमारे विशेष दिन के उत्सव में शामिल हों',
    ceremonyAt: 'विवाह समारोह निवास स्थान पर आयोजित किया जाएगा',
    buttonText: 'निमंत्रण खोलने के लिए टैप करें',
  },
  {
    label: 'العربية',
    groom: 'العريس',
    bride: 'العروس',
    inviteTitle: 'يدعوانكم بكل سرور',
    guestName: 'عائلة مينه آنه',
    inviteSub: 'شاركونا فرحة يومنا المميز',
    ceremonyAt: 'سيقام الحفل في منزل العائلة',
    buttonText: 'اضغط لفتح الدعوة',
  },
  {
    label: 'Français',
    groom: 'Marié',
    bride: 'Mariée',
    inviteTitle: 'Vous invite cordialement',
    guestName: 'Famille de Minh Anh',
    inviteSub: 'Rejoignez-nous pour célébrer notre grand jour',
    ceremonyAt: 'La cérémonie aura lieu à la résidence familiale',
    buttonText: "Appuyez pour ouvrir l'invitation",
  },
  {
    label: 'Português',
    groom: 'Noivo',
    bride: 'Noiva',
    inviteTitle: 'Convida cordialmente',
    guestName: 'Família de Minh Anh',
    inviteSub: 'Junte-se a nós para celebrar nosso dia especial',
    ceremonyAt: 'A cerimônia será realizada na residência da família',
    buttonText: 'Toque para abrir o convite',
  },
  {
    label: 'Русский',
    groom: 'Жених',
    bride: 'Невеста',
    inviteTitle: 'Сердечно приглашают',
    guestName: 'Семья Минь Ань',
    inviteSub: 'Разделите с нами радость нашего особенного дня',
    ceremonyAt: 'Церемония состоится в семейной резиденции',
    buttonText: 'Нажмите, чтобы открыть приглашение',
  },
  {
    label: 'Bahasa Indonesia',
    groom: 'Mempelai Pria',
    bride: 'Mempelai Wanita',
    inviteTitle: 'Mengundang dengan hormat',
    guestName: 'Keluarga Minh Anh',
    inviteSub: 'Bergabunglah merayakan hari bahagia kami',
    ceremonyAt: 'Upacara pernikahan diadakan di kediaman keluarga',
    buttonText: 'Ketuk untuk membuka undangan',
  },
  {
    label: 'Deutsch',
    groom: 'Bräutigam',
    bride: 'Braut',
    inviteTitle: 'Lädt herzlich ein',
    guestName: 'Familie Minh Anh',
    inviteSub: 'Feiert mit uns unseren besonderen Tag',
    ceremonyAt: 'Die Zeremonie findet im Haus der Familie statt',
    buttonText: 'Tippen, um die Einladung zu öffnen',
  },
  {
    label: '日本語',
    groom: '新郎',
    bride: '新婦',
    inviteTitle: '謹んでご招待申し上げます',
    guestName: 'ミン・アン様ご家族',
    inviteSub: '私たちの特別な日を一緒にお祝いしましょう',
    ceremonyAt: '挙式は自宅にて執り行われます',
    buttonText: 'タップして招待状を開く',
  },
  {
    label: 'Türkçe',
    groom: 'Damat',
    bride: 'Gelin',
    inviteTitle: 'İçtenlikle Davet Eder',
    guestName: 'Minh Anh Ailesi',
    inviteSub: 'Özel günümüzü kutlamak için bize katılın',
    ceremonyAt: 'Tören aile konutunda gerçekleştirilecektir',
    buttonText: 'Davetiyeyi açmak için dokunun',
  },
  {
    label: '한국어',
    groom: '신랑',
    bride: '신부',
    inviteTitle: '소중한 분들을 초대합니다',
    guestName: '민안 님과 가족분들',
    inviteSub: '저희의 특별한 날을 함께 축복해 주세요',
    ceremonyAt: '예식은 자택에서 진행됩니다',
    buttonText: '눌러서 청첩장 열기',
  },
  {
    label: 'Bahasa Melayu',
    groom: 'Pengantin Lelaki',
    bride: 'Pengantin Perempuan',
    inviteTitle: 'Menjemput dengan segala hormatnya',
    guestName: 'Keluarga Minh Anh',
    inviteSub: 'Sertai kami meraikan hari bahagia kami',
    ceremonyAt: 'Majlis akan diadakan di kediaman keluarga',
    buttonText: 'Ketik untuk membuka jemputan',
  },
  {
    label: 'Filipino',
    groom: 'Lalaking Ikakasal',
    bride: 'Babaeng Ikakasal',
    inviteTitle: 'Malugod na Inaanyayahan',
    guestName: 'Pamilya ni Minh Anh',
    inviteSub: 'Samahan kami sa pagdiriwang ng aming espesyal na araw',
    ceremonyAt: 'Gaganapin ang seremonya sa tahanan ng pamilya',
    buttonText: 'I-tap para buksan ang imbitasyon',
  },
  {
    label: 'Italiano',
    groom: 'Sposo',
    bride: 'Sposa',
    inviteTitle: 'Invita cordialmente',
    guestName: 'Famiglia di Minh Anh',
    inviteSub: 'Unisciti a noi per festeggiare il nostro giorno speciale',
    ceremonyAt: 'La cerimonia si terrà presso la residenza di famiglia',
    buttonText: "Tocca per aprire l'invito",
  },
  {
    label: 'ไทย',
    groom: 'เจ้าบ่าว',
    bride: 'เจ้าสาว',
    inviteTitle: 'ขอเรียนเชิญด้วยความยินดี',
    guestName: 'ครอบครัวคุณมินห์อันห์',
    inviteSub: 'มาร่วมเฉลิมฉลองวันพิเศษของเรากันนะครับ/คะ',
    ceremonyAt: 'พิธีมงคลสมรสจัดขึ้น ณ บ้านพักครอบครัว',
    buttonText: 'แตะเพื่อเปิดการ์ดเชิญ',
  },
  {
    label: 'Oʻzbekcha',
    groom: 'Kuyov',
    bride: 'Kelin',
    inviteTitle: 'Samimiy taklif etadi',
    guestName: 'Minh Anh oilasi',
    inviteSub: 'Bizning quvonchli kunimizda birga boʻling',
    ceremonyAt: 'Marosim oilaviy xonadonda boʻlib oʻtadi',
    buttonText: 'Taklifnomani ochish uchun bosing',
  },
  {
    label: 'ខ្មែរ',
    groom: 'កូនកំលោះ',
    bride: 'កូនក្រមុំ',
    inviteTitle: 'សូមគោរពអញ្ជើញ',
    guestName: 'គ្រួសារ មិញ អាញ់',
    inviteSub: 'ចូលរួមអបអរសាទរថ្ងៃពិសេសរបស់យើងខ្ញុំ',
    ceremonyAt: 'ពិធីមង្គលការនឹងប្រារព្ធធ្វើនៅគេហដ្ឋានគ្រួសារ',
    buttonText: 'ចុចដើម្បីបើកធៀបអញ្ជើញ',
  },
  {
    label: '繁體中文',
    groom: '新郎',
    bride: '新娘',
    inviteTitle: '誠摯邀請',
    guestName: '明英闔家',
    inviteSub: '誠邀您見證我們的幸福時刻',
    ceremonyAt: '婚禮將於府上舉行',
    buttonText: '點擊打開喜帖',
  },
];

const HANDBOOK_POSTS = [
  {
    id: 'post-1',
    title: 'Dự Toán Chi Phí Đám Cưới: Bảng Tính Chi Tiết và Mẹo Tiết Kiệm',
    summary:
      'Hướng dẫn lập bảng dự toán chi phí đám cưới đầy đủ nhất cho cả nhà trai và nhà gái. Khám phá các khoản mục cần chi và bí quyết tối ưu ngân sách hiệu quả.',
    readTime: '12 phút đọc',
    imageUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Fog_2Fdu-toan-chi-phi-dam-cuoi.webp_w_3840_q_75.jpg',
  },
  {
    id: 'post-2',
    title: 'Cách Lập Danh Sách Khách Mời Đám Cưới Khoa Học, Không Sót Một Ai',
    summary:
      'Bí quyết lên danh sách khách mời đám cưới chi tiết từ A-Z. Hướng dẫn cách phân nhóm, lọc khách mời và quản lý số lượng bàn tiệc hiệu quả nhất cho cô dâu chú rể.',
    readTime: '10 phút đọc',
    imageUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Fog_2Fwedding-guest-list.webp_w_3840_q_75.jpg',
  },
  {
    id: 'post-3',
    title: 'Top 10 Mẫu Thiệp Cưới Online Đẹp Nhất 2026: Sang Trọng, Hiện Đại & Đậm Chất Riêng',
    summary:
      'Khám phá bảng xếp hạng 10 mẫu thiệp cưới online (thiệp điện tử) dẫn đầu xu hướng năm 2026 trên Chung Đôi, từ phong cách truyền thống Á Đông đến tối giản hiện đại và sang trọng cổ điển.',
    readTime: '10 phút đọc',
    imageUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Fog_2Ftop-10-best-online-wedding-card-designs-2026-vi.webp_w_3840_q_75.webp',
  },
  {
    id: 'post-4',
    title: 'Cách Đổi Mẫu Thiệp Cưới Online Mà Không Cần Nhập Lại Thông Tin',
    summary:
      'Tìm hiểu cách đổi sang mẫu thiệp cưới online mới trên Chung Đôi mà vẫn giữ nguyên thông tin đám cưới, ảnh và cài đặt hiện có.',
    readTime: '5 phút đọc',
    imageUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Fog_2Fchange-wedding-invitation-template-vi-v1.webp_w_3840_q_75.jpg',
  },
  {
    id: 'post-5',
    title: 'Cách Ghi Nội Dung Thiệp Cưới Chuẩn Phong Tục Việt Nam',
    summary:
      'Hướng dẫn chi tiết cách ghi thông tin trên thiệp cưới cho từng nghi lễ Vu Quy, Tân Hôn, Thành Hôn, Báo Hỷ và cách ghi tên khách mời lịch sự, trang trọng.',
    readTime: '5 phút đọc',
    imageUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Fog_2Fwedding-invitation-content-vi-v3.webp_w_3840_q_75.jpg',
  },
  {
    id: 'post-6',
    title: 'Hướng Dẫn Tạo và Tải Thiệp Cưới Dạng Ảnh Đẹp Mắt (Miễn Phí)',
    summary:
      'Khám phá cách tạo và tải thiệp cưới dạng ảnh chất lượng cao hoàn toàn miễn phí trên ChungĐôi. Dễ dàng chia sẻ qua Zalo, Facebook hoặc in ấn.',
    readTime: '4 phút đọc',
    imageUrl:
      '/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Fog_2Fcach-tao-va-tai-thiep-cuoi-dang-anh-v1.webp_w_3840_q_75.jpg',
  },
];

const CHUNGDOI_FAQS = [
  {
    id: 'cd-faq-1',
    question: 'Thiệp cưới online là gì?',
    answer: (
      <div className="space-y-3">
        <p>
          Thiệp cưới online là một trang web riêng biệt và hiện đại, giúp các cặp đôi tự tạo thiệp cưới online một cách độc đáo. Đây không chỉ là một lời mời cưới đơn thuần thay thế thiệp giấy, mà còn là một không gian kỷ niệm kỹ thuật số của riêng bạn.
        </p>
        <p>Với thiệp cưới online từ ChungĐôi.com, bạn có thể:</p>
        <ul className="ml-2 list-inside list-disc space-y-2">
          <li>
            Làm thiệp cưới online với vô số tính năng hữu ích như gửi lời chúc mừng, nhận tiền mừng qua QR code, và quản lý khách mời thông minh.
          </li>
          <li>
            Tạo thiệp cưới online dễ dàng để mời bạn bè, người thân ở khắp mọi nơi một cách tiện lợi và sành điệu.
          </li>
          <li>
            Lưu trữ mãi mãi những khoảnh khắc, album ảnh và câu chuyện tình yêu của hai bạn.
          </li>
        </ul>
      </div>
    ),
  },
  {
    id: 'cd-faq-2',
    question: 'Làm thế nào để tạo thiệp cưới online?',
    answer: (
      <div className="space-y-3">
        <p>Bạn có thể tự tạo thiệp cưới online chỉ trong 3 bước đơn giản:</p>
        <ol className="ml-2 list-inside list-decimal space-y-3">
          <li>
            <strong>Đăng ký tài khoản:</strong> Truy cập chungdoi.com và tạo một tài khoản miễn phí.
          </li>
          <li>
            <strong>Thiết kế thiệp:</strong> Chọn mẫu thiệp bạn yêu thích từ thư viện 277 mẫu, sau đó tùy chỉnh thông tin, hình ảnh và video.
          </li>
          <li>
            <strong>Chia sẻ:</strong> Sau khi hoàn thành, bạn chỉ cần xuất bản thiệp và chia sẻ đường link độc đáo của mình đến bạn bè và người thân.
          </li>
        </ol>
      </div>
    ),
  },
  {
    id: 'cd-faq-3',
    question: 'Chi phí tạo thiệp cưới online là bao nhiêu?',
    answer: (
      <div className="space-y-3">
        <p>
          Tạo và tùy chỉnh thiệp hoàn toàn <strong>miễn phí</strong>! Bạn có thể thiết kế thiệp theo ý thích mà không mất chi phí.
        </p>
        <p>
          Sau khi xuất bản, bạn được <strong>dùng thử 3 ngày</strong> để chia sẻ thiệp với khách mời. Sau đó, bạn chỉ cần thanh toán một lần duy nhất để giữ thiệp mãi mãi.
        </p>
        <p>Giá thanh toán sẽ được hiển thị rõ ràng trước khi bạn xác nhận.</p>
      </div>
    ),
  },
  {
    id: 'cd-faq-4',
    question: 'Thiệp cưới online được sử dụng như thế nào?',
    answer: (
      <div className="space-y-3">
        <p>
          <strong>Thiệp cưới online</strong> có hai cách sử dụng chính, giúp việc mời cưới online trở nên tiện lợi:
        </p>
        <ol className="ml-2 list-inside list-decimal space-y-3">
          <li>
            <strong>Gửi link trực tiếp:</strong> Bạn chỉ cần chia sẻ đường link thiệp cưới online đến bạn bè, người thân ở xa qua tin nhắn hoặc mạng xã hội.
          </li>
          <li>
            <strong>Quét mã QR:</strong> Thiệp cưới online sẽ có một mã QR để bạn in lên thiệp giấy. Khách mời chỉ cần dùng điện thoại quét mã là có thể truy cập thiệp của bạn ngay lập tức.
          </li>
        </ol>
      </div>
    ),
  },
  {
    id: 'cd-faq-5',
    question: 'Tôi có cần kiến thức lập trình hay thiết kế để tạo thiệp cưới online không?',
    answer: (
      <div className="space-y-3">
        <p>
          Bạn không cần bất kỳ kiến thức lập trình hay thiết kế nào để tạo thiệp cưới online trên chungdoi.com. Nền tảng được thiết kế với giao diện trực quan, thân thiện, giúp bạn có thể tự tạo thiệp cưới online một cách dễ dàng chỉ bằng vài thao tác kéo thả và điền thông tin.
        </p>
      </div>
    ),
  },
  {
    id: 'cd-faq-6',
    question: 'Tôi cần chuẩn bị những thông tin gì để tạo thiệp cưới online?',
    answer: (
      <div className="space-y-3">
        <p>
          Để tạo thiệp cưới online, bạn nên chuẩn bị một số nội dung sau để quá trình thiết kế diễn ra nhanh chóng và hiệu quả:
        </p>
        <div>
          <p className="font-semibold text-[#161616]">Thông tin về đám cưới:</p>
          <ul className="mt-1 ml-2 list-inside list-disc space-y-1">
            <li>Tên cô dâu, chú rể và tên cha mẹ hai bên.</li>
            <li>Địa chỉ nhà trai, nhà gái.</li>
            <li>Thời gian và địa điểm tổ chức tiệc cưới.</li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-[#161616]">Hình ảnh &amp; Nội dung cá nhân hóa:</p>
          <ul className="mt-1 ml-2 list-inside list-disc space-y-1">
            <li>Những bức ảnh cưới đẹp, chất lượng cao.</li>
            <li>Câu chuyện tình yêu của hai bạn và số tài khoản ngân hàng nhận mừng cưới QR.</li>
          </ul>
        </div>
      </div>
    ),
  },
  {
    id: 'cd-faq-7',
    question: 'Tôi có thể chỉnh sửa thông tin sau khi đã xuất bản thiệp không?',
    answer: (
      <div className="space-y-3">
        <p>
          Có. Bạn có thể chỉnh sửa mọi thông tin trên thiệp cưới online của mình bất cứ lúc nào, ngay cả sau khi đã xuất bản. Tất cả thay đổi sẽ được cập nhật tự động và hiển thị ngay lập tức trên đường link mà bạn đã chia sẻ.
        </p>
      </div>
    ),
  },
  {
    id: 'cd-faq-8',
    question: 'Tôi có thể gửi thiệp cho tối đa bao nhiêu người?',
    answer: (
      <div className="space-y-3">
        <p>
          Khi làm thiệp cưới tại chungdoi.com, bạn có thể gửi thiệp mời đến một số lượng khách mời không giới hạn. Chỉ cần chia sẻ đường link thiệp, bạn có thể dễ dàng lan tỏa niềm vui đến tất cả bạn bè và người thân của mình một cách nhanh chóng.
        </p>
      </div>
    ),
  },
];

export function HomePage({
  onPreviewTemplate,
  onSelectTemplate,
  onVideoDemo,
}: HomePageProps) {
  usePageMetadata({
    title: 'Làm thiệp cưới online miễn phí | ChungĐôi.com',
    description:
      'Làm thiệp cưới online miễn phí trong vài phút. Cuộc sống hối hả, nhưng tình người vẫn vẹn nguyên. Đổi mẫu không mất thông tin, tạo link riêng từng khách và quản lý RSVP dễ dàng.',
    canonicalPath: '/',
  });

  const allTemplates = getAllTemplates();
  const featuredTemplates = getFeaturedTemplates();
  const pricingPlans = getPricingPlans();

  // State cho 3D Coverflow Carousel (20 mẫu Chung Đôi)
  const [activeCoverflowIndex, setActiveCoverflowIndex] = useState(5);
  const dragStartXRef = useRef<number | null>(null);
  // State cho phần Đổi mẫu tự do (5 mẫu tự động chuyển)
  const [activeSwitchIndex, setActiveSwitchIndex] = useState(0);
  // State cho phần Đa ngôn ngữ (21 ngôn ngữ)
  const [activeLangIndex, setActiveLangIndex] = useState(1); // Mặc định English song ngữ
  // State cho FAQ Accordion
  const [openFaqId, setOpenFaqId] = useState<string>('cd-faq-1');
  // State cho chấm tròn phần Đánh giá khách hàng
  const [activeReviewDot, setActiveReviewDot] = useState(0);
  const reviewScrollRef = useRef<HTMLDivElement | null>(null);

  // Tự động xoay vòng 3D Coverflow liên tục.
  // Khi chuyển sang mẫu mới, ảnh thiệp ở giữa sẽ tự cuộn nhẹ từ trên xuống (~40%).
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setActiveCoverflowIndex((prev) => (prev + 1) % COVERFLOW_TEMPLATES.length);
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [activeCoverflowIndex]);

  // Tự động xoay mẫu ở phần "Đổi mẫu không cần nhập lại thông tin"
  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSwitchIndex((prev) => (prev + 1) % TEMPLATE_SWITCH_PREVIEWS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  const handleOpenTemplateBySlug = (slug: string, name?: string) => {
    const normalizedName = name?.trim().toLowerCase();
    const found =
      allTemplates.find(
        (tpl) =>
          tpl.thumbnailUrl.includes(`/${slug}.`) ||
          tpl.originalSlug === slug ||
          tpl.id.includes(slug) ||
          (normalizedName && tpl.name.trim().toLowerCase() === normalizedName)
      ) ?? featuredTemplates[0];
    onPreviewTemplate(found);
  };

  const handleOpenVideoDemoBySlug = (slug: string, name?: string) => {
    const normalizedName = name?.trim().toLowerCase();
    const found =
      allTemplates.find(
        (tpl) =>
          tpl.thumbnailUrl.includes(`/${slug}.`) ||
          tpl.originalSlug === slug ||
          tpl.id.includes(slug) ||
          (normalizedName && tpl.name.trim().toLowerCase() === normalizedName)
      ) ?? featuredTemplates[0];
    if (onVideoDemo) {
      onVideoDemo(found);
    } else {
      onPreviewTemplate(found);
    }
  };

  const scrollToReviewCard = (index: number) => {
    setActiveReviewDot(index);
    const container = reviewScrollRef.current;
    if (!container) return;
    const cards = container.querySelectorAll('[data-review-card="true"]');
    const targetCard = cards[index] as HTMLElement | undefined;
    if (targetCard) {
      targetCard.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  };

  const currentLang = MULTILINGUAL_DATA[activeLangIndex] ?? MULTILINGUAL_DATA[1];

  return (
    <div className="bg-[#f7f5f5] text-[#161616]">
      {/* =====================================================================
          1. HERO SECTION CHUẨN CHUNG ĐÔI (sec_0)
         ===================================================================== */}
      <section className="relative overflow-hidden py-10 md:py-20">
        {/* Ảnh nền Hero được làm mờ dần xuống dưới giống hệt chungdoi.com */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[55%] lg:h-full"
          style={{
            maskImage:
              'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.4) 60%, rgba(0,0,0,0) 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.4) 60%, rgba(0,0,0,0) 100%)',
          }}
        >
          <img
            alt="Cặp đôi cô dâu chú rể hạnh phúc bên nhau - Thiệp cưới online Chung Đôi"
            fetchPriority="high"
            width={1920}
            height={1080}
            className="h-full w-full object-cover object-top opacity-25 lg:object-center"
            src="/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Fbanner_hero.webp_w_3840_q_75.webp"
          />
        </div>

        <div className="relative z-10 container mx-auto px-4">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
            {/* Cột trái: Tiêu đề ChungĐôi.com + H1 + Quote + CTA */}
            <div className="text-center lg:text-left">
              <div className="mb-3 text-4xl font-bold md:mb-6 md:text-6xl">
                <span className="font-pattaya font-normal text-[#e11d48]">ChungĐôi</span>
                <span className="text-2xl font-bold text-[#161616] md:text-4xl">.com</span>
              </div>

              <h1 className="mb-4 text-xl font-bold text-[#161616] md:mb-8 md:text-3xl">
                Làm thiệp cưới online miễn phí
              </h1>

              <div className="mx-auto mb-6 max-w-lg border-[#e11d48]/40 lg:mx-0 lg:mb-8 lg:border-l-2 lg:pl-4">
                <p className="mb-2 text-lg font-medium italic text-[#161616]/90 md:text-xl">
                  “Cuộc sống hối hả, nhưng tình người vẫn vẹn nguyên”
                </p>
                <p className="text-sm leading-relaxed text-[#161616]/70 md:text-base">
                  Mảnh ghép hiện đại của truyền thống, giúp hai bạn gửi tấm chân tình nhanh hơn và xa hơn.
                </p>
              </div>

              <p className="mb-3 text-xs tracking-wide text-[#161616]/60 md:text-sm">
                Tạo miễn phí · Thử 3 ngày · Đẹp mới thanh toán
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <Link
                  to="/mau-thiep"
                  className="inline-flex min-h-[52px] transform items-center gap-2 rounded-full bg-[#e11d48] px-8 py-4 text-base font-semibold text-white shadow-sm transition-all duration-300 hover:scale-105 hover:bg-[#be123c] hover:shadow-lg"
                >
                  <span>Khám phá mẫu thiệp</span>
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  to="/mau-thiep"
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-[#ddd6d6] bg-white/90 px-6 py-4 text-sm font-semibold text-[#161616] shadow-2xs transition hover:border-[#e11d48] hover:text-[#e11d48]"
                >
                  <span>Xem 277 mẫu thiệp</span>
                </Link>
              </div>
            </div>

            {/* Cột phải: Mockup 2 điện thoại hiển thị tự nhiên & chuẩn xác y hệt ảnh mẫu */}
            <div className="relative flex items-center justify-center lg:justify-end">
              <style>{`
                @keyframes heroMockupFloat {
                  0%, 100% {
                    transform: translateY(0px);
                  }
                  50% {
                    transform: translateY(-8px);
                  }
                }
                .animate-hero-mockup-float {
                  animation: heroMockupFloat 5s ease-in-out infinite;
                }
              `}</style>

              <div className="relative w-full max-w-[380px] sm:max-w-[440px] lg:max-w-[490px]">
                {/* Quầng sáng mờ tinh tế phía sau làm nổi bật mockup */}
                <div className="pointer-events-none absolute -inset-4 -z-10 rounded-full bg-gradient-to-tr from-[#e11d48]/15 via-rose-300/10 to-amber-200/15 blur-3xl" />

                {/* Khung Mockup: CHỈ 2 chiếc điện thoại hiển thị thiệp cưới, nền trong suốt 100% */}
                <div
                  onClick={() => handleOpenTemplateBySlug('song-hy-do', 'Song Hỷ - Đỏ')}
                  className="animate-hero-mockup-float relative cursor-pointer transition-transform duration-500 hover:scale-[1.02]"
                  title="Chạm để mở xem thiệp mẫu"
                >
                  <img
                    src="/images/hero-phones-clean.png"
                    alt="Mockup 2 chiếc điện thoại hiển thị thiệp cưới online"
                    width={549}
                    height={641}
                    fetchPriority="high"
                    className="h-auto w-full object-contain drop-shadow-[0_24px_50px_rgba(0,0,0,0.25)] select-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. 3D COVERFLOW CAROUSEL "MẪU THIỆP CƯỚI ONLINE ĐẸP NHẤT" (sec_1 & sec_3)
         ===================================================================== */}
      <section className="overflow-hidden bg-[#f7f5f5] py-16">
        <div className="container mx-auto px-4">
          <div className="mb-12 text-center">
            <h2 className="mb-3 text-2xl font-bold text-[#161616] md:text-3xl">
              Mẫu thiệp cưới online{' '}
              <span className="font-pattaya font-normal text-[#e11d48]">đẹp nhất</span>
            </h2>
            <p className="text-[#161616]/70">
              Khám phá những mẫu thiệp cưới được thiết kế tinh tế và hiện đại
            </p>
          </div>

          {/* Sân khấu 3D Coverflow chuẩn công thức chungdoi.com/vi */}
          <div
            className="relative h-[400px] touch-pan-y select-none md:h-[500px]"
            style={{ perspective: '1000px' }}
            onMouseLeave={() => {
              dragStartXRef.current = null;
            }}
            onPointerDown={(e) => {
              dragStartXRef.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (dragStartXRef.current === null) return;
              const deltaX = e.clientX - dragStartXRef.current;
              dragStartXRef.current = null;
              if (Math.abs(deltaX) > 40) {
                if (deltaX < 0) {
                  setActiveCoverflowIndex((prev) => (prev + 1) % COVERFLOW_TEMPLATES.length);
                } else {
                  setActiveCoverflowIndex(
                    (prev) => (prev - 1 + COVERFLOW_TEMPLATES.length) % COVERFLOW_TEMPLATES.length
                  );
                }
              }
            }}
          >
            {/* Nút Previous */}
            <button
              type="button"
              onClick={() =>
                setActiveCoverflowIndex(
                  (prev) => (prev - 1 + COVERFLOW_TEMPLATES.length) % COVERFLOW_TEMPLATES.length
                )
              }
              className=" hidden md:flex absolute top-1/2 left-8 z-[200] -translate-y-1/2 items-center justify-center rounded-full bg-white/90 p-3 text-[#161616] shadow-lg transition-all duration-300 hover:scale-110 hover:bg-white"
              aria-label="Previous"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            {/* Nút Next */}
            <button
              type="button"
              onClick={() =>
                setActiveCoverflowIndex((prev) => (prev + 1) % COVERFLOW_TEMPLATES.length)
              }
              className="hidden md:flex absolute top-1/2 right-8 z-[200] -translate-y-1/2 items-center justify-center rounded-full bg-white/90 p-3 text-[#161616] shadow-lg transition-all duration-300 hover:scale-110 hover:bg-white"
              aria-label="Next"
            >
              <ChevronRight className="h-6 w-6" />
            </button>

            {/* 20 thẻ <article> 3D xoắn lượn sóng trải dài sang 2 bên giống hệt chungdoi.com/vi */}
            <div
              className="relative flex h-full w-full items-center justify-center"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {COVERFLOW_TEMPLATES.map((item, idx) => {
                const total = COVERFLOW_TEMPLATES.length;
                let offset = idx - activeCoverflowIndex;
                if (offset > total / 2) offset -= total;
                if (offset < -total / 2) offset += total;

                const absOffset = Math.abs(offset);
                const translateXPercent = offset * 60;
                const translateZPx = -absOffset * 150;
                const rotateYDeg = offset * 45;
                const scale = absOffset === 0 ? 1 : absOffset === 1 ? 0.85 : 0.7;
                const opacity =
                  absOffset === 0 ? 1 : absOffset === 1 ? 0.75 : absOffset === 2 ? 0.5 : 0.3;
                const zIndex = 100 - absOffset;

                return (
                  <article
                    key={item.slug}
                    onClick={() => {
                      if (offset === 0) {
                        handleOpenTemplateBySlug(item.slug, item.name);
                      } else {
                        setActiveCoverflowIndex(idx);
                      }
                    }}
                    className={`absolute aspect-[9/16] cursor-pointer overflow-hidden rounded-2xl shadow-2xl transition-all duration-500 ease-out ${
                      offset === 0 ? 'group' : ''
                    }`}
                    style={{
                      width: 'clamp(180px, 45vw, 280px)',
                      transform: `translateX(${translateXPercent}%) translateZ(${translateZPx}px) rotateY(${rotateYDeg}deg) scale(${scale})`,
                      opacity,
                      zIndex,
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    <div className="homepage-template-preview relative h-full w-full overflow-hidden bg-[#ece8e8]">
                      <img
                        alt={item.name}
                        loading={absOffset <= 2 ? 'eager' : 'lazy'}
                        decoding="async"
                        key={offset === 0 ? `${item.slug}-active-${activeCoverflowIndex}` : item.slug}
                        className={`homepage-template-image h-full w-full object-cover ${
                          offset === 0 ? 'animate-coverflow-scroll' : ''
                        }`}
                        style={{
                          position: 'absolute',
                          height: '100%',
                          width: '100%',
                          inset: 0,
                          objectPosition: 'center top',
                        }}
                        src={item.imageUrl}
                      />

                      {item.isNew && offset !== 0 && (
                        <div className="absolute start-3 top-3 z-10">
                          <span className="rounded-full bg-[#e11d48] px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs">
                            Mới
                          </span>
                        </div>
                      )}

                      {offset === 0 ? (
                        <div className="
                          absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4
                          opacity-0 transition-opacity duration-300 group-hover:opacity-100
                        ">
                          <div className="translate-y-4 transform text-white transition-transform duration-300 group-hover:translate-y-0">
                            <h3 className="mb-1 text-lg font-bold">{item.name}</h3>
                            <p className="mb-3 line-clamp-2 text-sm opacity-90">{item.desc}</p>
                            <div className="flex flex-wrap gap-1.5">
                              {item.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded bg-white/20 px-2 py-1 text-xs backdrop-blur-xs"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                          <h3 className="truncate text-sm font-semibold text-white">
                            {item.name}
                          </h3>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Chấm tròn chuyển mẫu */}
          <div className="mt-6 flex justify-center gap-2">
            {COVERFLOW_TEMPLATES.map((item, idx) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => setActiveCoverflowIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === activeCoverflowIndex
                    ? 'w-8 bg-[#e11d48]'
                    : 'w-2 bg-[#ddd6d6] hover:bg-[#161616]/30'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

          {/* Nút Xem tất cả mẫu thiệp */}
          <div className="mt-12 text-center">
            <Link
              to="/mau-thiep"
              className="inline-flex transform items-center gap-2 rounded-full bg-[#e11d48] px-8 py-4 font-semibold text-white transition-all duration-300 hover:scale-105 hover:bg-[#be123c] hover:shadow-lg"
            >
              <span>Xem tất cả mẫu thiệp</span>
              <ChevronRight className="h-5 w-5" />
            </Link>
            <p className="mt-3 text-sm text-[#161616]/60">
              Những mẫu thiệp độc đáo đang chờ bạn
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. HỖ TRỢ 24/7 "KHI BẠN CẦN, TỤI MÌNH LUÔN CÓ MẶT" (sec_2)
         ===================================================================== */}
      <section className="bg-[#ece8e8] py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-3 text-lg text-[#161616]/60 md:text-xl">
              Khi bạn cần, tụi mình luôn có mặt
            </p>
            <h2 className="mb-6 text-3xl font-bold text-[#161616] md:text-5xl">
              Chung Đôi luôn sẵn sàng{' '}
              <span className="font-pattaya font-normal text-[#e11d48]">hỗ trợ 24/7</span>
            </h2>
            <p className="mx-auto mb-10 max-w-xl text-base leading-relaxed text-[#161616]/70 md:text-lg">
              Dù là nửa đêm hay sáng sớm, cuối tuần hay ngày lễ — chỉ cần nhắn tin, tụi mình sẽ có mặt ngay để giúp bạn hoàn thiện tấm thiệp trong mơ.
            </p>

            <div className="inline-flex flex-col items-center gap-6 rounded-2xl border border-[#ddd6d6] bg-[#f7f5f5] p-6 shadow-md sm:flex-row sm:gap-10 md:px-10 md:py-8">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e11d48]/10 text-[#e11d48]">
                  <Clock className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <p className="text-xs tracking-wide text-[#161616]/50 uppercase">
                    Thời gian phản hồi
                  </p>
                  <p className="text-xl font-bold text-[#161616]">Dưới 1 phút</p>
                </div>
              </div>

              <div className="hidden h-12 w-px bg-[#ddd6d6] sm:block" />

              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e11d48]/10 text-[#e11d48]">
                  <Heart className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <p className="text-xs tracking-wide text-[#161616]/50 uppercase">
                    Hỗ trợ chỉnh sửa
                  </p>
                  <p className="text-xl font-bold text-[#161616]">Đến khi bạn hài lòng</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. QUY TRÌNH 3 BƯỚC & VIDEO HƯỚNG DẪN 1 PHÚT (sec_4)
         ===================================================================== */}
      <section className="relative overflow-hidden bg-[#f7f5f5] py-16 md:py-24">
        <div className="pointer-events-none absolute top-0 left-1/2 h-96 w-full max-w-7xl -translate-x-1/2 rounded-full bg-[#e11d48]/5 opacity-50 blur-3xl" />
        <div className="relative z-10 container mx-auto px-4">
          <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
            <h2 className="mb-3 text-xs font-semibold tracking-widest text-[#161616]/50 uppercase md:text-sm">
              Làm thiệp cưới điện tử miễn phí &amp; quản lý khách mời
            </h2>
            <p className="mb-4 text-2xl font-bold text-[#161616] md:text-4xl">
              Giữ nét đẹp truyền thống ·{' '}
              <span className="font-pattaya font-normal text-[#e11d48]">
                Tiện lợi thời hiện đại
              </span>
            </p>
            <p className="text-base leading-relaxed text-[#161616]/70 md:text-lg">
              Không chỉ gửi thiệp nhanh chóng qua Zalo hay Messenger, thiệp cưới online Chung Đôi còn giúp bạn ghi tên riêng từng khách và nắm bắt số lượng tham dự dễ dàng.
            </p>
          </div>

          <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Cột trái: 3 bước hoàn thành thiệp */}
            <div className="order-2 flex flex-col justify-center lg:order-1 lg:col-span-7">
              <div className="rounded-3xl border border-[#ddd6d6]/80 bg-[#ece8e8]/60 p-6 shadow-xs backdrop-blur-xs md:p-10">
                <h3 className="mb-8 text-center text-xl font-bold text-[#161616] md:text-2xl lg:text-left">
                  3 bước hoàn thành thiệp
                </h3>

                <div className="relative space-y-8">
                  <div className="absolute top-6 bottom-6 left-6 hidden w-0.5 bg-[#ddd6d6] sm:block" />

                  {[
                    {
                      step: 1,
                      label: 'Bước 1',
                      title: 'Chọn mẫu',
                      desc: 'Khám phá kho mẫu đa dạng từ truyền thống đến hiện đại, phù hợp với phong cách riêng của hai bạn.',
                    },
                    {
                      step: 2,
                      label: 'Bước 2',
                      title: 'Điền thông tin',
                      desc: 'Thay đổi nội dung, tải lên những bức ảnh cưới đẹp nhất và chọn bài nhạc nền yêu thích.',
                    },
                    {
                      step: 3,
                      label: 'Bước 3',
                      title: 'Gửi thiệp',
                      desc: 'Tạo link thiệp mang tên riêng từng khách mời, gửi qua tin nhắn và theo dõi xác nhận tham dự.',
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="relative flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:gap-6 sm:text-left"
                    >
                      <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e11d48] text-lg font-bold text-white shadow-md shadow-[#e11d48]/20">
                        {item.step}
                      </div>
                      <div className="flex-1 pt-1">
                        <div className="mb-1 text-xs font-bold tracking-wider text-[#e11d48] uppercase">
                          {item.label}
                        </div>
                        <h4 className="mb-2 text-lg font-bold text-[#161616] md:text-xl">
                          {item.title}
                        </h4>
                        <p className="text-sm leading-relaxed text-[#161616]/70 md:text-base">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-10 border-t border-[#ddd6d6]/60 pt-6 text-center sm:text-left">
                  <Link
                    to="/mau-thiep"
                    className="inline-flex transform items-center justify-center gap-2 rounded-full bg-[#e11d48] px-8 py-3.5 text-base font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#be123c] hover:shadow-lg"
                  >
                    <span>Xem tất cả mẫu thiệp</span>
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Cột phải: Video hướng dẫn 1 phút */}
            <div className="order-1 flex flex-col items-center lg:order-2 lg:col-span-5">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#ddd6d6] bg-[#ece8e8] px-4 py-1.5 text-sm font-medium text-[#161616]/80 shadow-2xs">
                <Play className="h-4 w-4 fill-[#e11d48] text-[#e11d48]" />
                <span>Xem video hướng dẫn (1 phút)</span>
              </div>
              <div className="relative mx-auto w-full max-w-[260px] sm:max-w-[280px]">
                <div className="rounded-[2.5rem] border-[6px] border-gray-800 bg-gray-900 p-2 shadow-2xl">
                  <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[2rem] bg-black">
                    <iframe
                      className="absolute inset-0 h-full w-full"
                      src="https://www.youtube.com/embed/svtC0rXU5Do?rel=0"
                      title="Hướng dẫn tạo thiệp cưới online miễn phí trên Chung Đôi"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. ĐÁNH GIÁ TỪ KHÁCH HÀNG (CAROUSEL 15 ĐÁNH GIÁ THẬT - sec_5)
         ===================================================================== */}
      <section className="bg-[#ece8e8] py-12 md:py-20" aria-labelledby="customer-review-heading">
        <div className="container mx-auto px-4">
          <h2
            id="customer-review-heading"
            className="mb-4 text-center text-3xl leading-tight font-bold text-[#161616] md:text-5xl"
          >
            Đánh giá từ{' '}
            <span className="font-pattaya font-normal text-[#e11d48]">khách hàng</span>
          </h2>
          <p className="mx-auto mb-10 max-w-3xl text-center text-base leading-relaxed text-[#161616]/65 md:text-lg">
            Những lời nhắn thật lòng từ các cặp đôi đã tin tưởng Chung Đôi cho ngày trọng đại.
          </p>
        </div>

        {/* Thanh cuộn ngang 15 thẻ đánh giá */}
        <div
          ref={reviewScrollRef}
          className="flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scroll-smooth px-6 pb-5 md:gap-5 lg:px-12"
          style={{ scrollbarWidth: 'none' }}
        >
          {CHUNGDOI_REVIEWS.map((rev) => {
            const isGoogle = rev.platform === 'Google';
            const accentColor = isGoogle ? '#4285F4' : '#1877F2';
            return (
              <article
                key={rev.id}
                data-review-card="true"
                className="relative w-80 shrink-0 snap-center overflow-hidden rounded-2xl border border-[#ddd6d6]/80 bg-[#f7f5f5] shadow-[0_8px_24px_rgba(15,23,42,0.07)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(15,23,42,0.11)] md:w-[26rem] md:snap-start"
              >
                <div
                  className="absolute inset-x-0 top-0 h-1"
                  style={{ backgroundColor: accentColor }}
                  aria-hidden="true"
                />
                <div className="flex h-full flex-col gap-4 p-5 pt-7 md:p-7 md:pt-8">
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold text-[#161616] ${
                        isGoogle
                          ? 'border-[#4285F4]/25 bg-[#4285F4]/5'
                          : 'border-[#1877F2]/25 bg-[#1877F2]/5'
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: accentColor }}
                      />
                      {rev.platform}
                    </span>
                    <span className="shrink-0 text-xs text-[#161616]/45 md:text-sm">
                      {rev.date}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    {rev.avatarUrl ? (
                      <img
                        alt={rev.author}
                        loading="lazy"
                        width={48}
                        height={48}
                        className="h-12 w-12 shrink-0 rounded-full object-cover ring-1 ring-[#ddd6d6]"
                        src={rev.avatarUrl}
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e11d48]/10 text-base font-bold text-[#e11d48] ring-1 ring-[#ddd6d6]">
                        {rev.author.charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-base leading-tight font-bold text-[#161616] md:text-lg">
                        {rev.author}
                      </p>
                      <div className="mt-1.5 flex min-h-4 items-center">
                        {isGoogle ? (
                          <div className="flex items-center gap-0.5 text-amber-400" aria-label="5/5">
                            {Array.from({ length: 5 }).map((_, idx) => (
                              <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                            ))}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1877F2]">
                            <ThumbsUp className="h-3.5 w-3.5" /> Đề xuất
                          </span>
                        )}
                      </div>
                    </div>
                    <a
                      href={rev.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#ddd6d6] text-[#161616]/40 transition hover:border-[#e11d48]/30 hover:bg-[#e11d48]/5 hover:text-[#e11d48]"
                      aria-label={`${rev.platform}: ${rev.author}`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <blockquote className="relative whitespace-pre-line border-l-2 border-[#ddd6d6] pl-8 text-[0.9375rem] leading-6 text-[#161616]/80 md:text-base md:leading-7">
                    <span
                      className="absolute top-0 left-2.5 font-serif text-3xl leading-none text-[#161616]/15"
                      aria-hidden="true"
                    >
                      “
                    </span>
                    {rev.content}
                    <span
                      className="relative top-1 ml-1 inline-block font-serif text-3xl leading-none text-[#161616]/15"
                      aria-hidden="true"
                    >
                      ”
                    </span>
                  </blockquote>
                </div>
              </article>
            );
          })}
        </div>

        {/* 15 chấm điều hướng */}
        <div className="mt-6 flex justify-center gap-2 px-4">
          {CHUNGDOI_REVIEWS.map((rev, idx) => (
            <button
              key={rev.id}
              type="button"
              onClick={() => scrollToReviewCard(idx)}
              className={`h-2 rounded-full transition-all duration-300 ${
                activeReviewDot === idx
                  ? 'w-8 bg-[#161616]/80'
                  : 'w-2 bg-[#161616]/20 hover:bg-[#161616]/40'
              }`}
              aria-label={`${idx + 1}/${CHUNGDOI_REVIEWS.length}`}
            />
          ))}
        </div>
      </section>

      {/* =====================================================================
          6. TẠO KHÁCH & QUẢN LÝ RSVP: "BIẾT AI SẼ ĐẾN, TIỆC CƯỚI NHẸ TÊNH" (sec_6)
         ===================================================================== */}
      <section className="overflow-hidden bg-[#f7f5f5] py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Cột trái */}
            <div className="lg:col-span-6">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#e11d48]/20 bg-[#e11d48]/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#e11d48] uppercase">
                <Check className="h-4 w-4" />
                <span>TẠO KHÁCH &amp; QUẢN LÝ RSVP</span>
              </div>

              <h2 className="mb-4 text-3xl leading-tight font-bold text-[#161616] md:text-5xl">
                Biết ai sẽ đến,{' '}
                <span className="font-pattaya font-normal text-[#e11d48]">
                  tiệc cưới nhẹ tênh
                </span>
              </h2>

              <p className="mb-8 text-base leading-relaxed text-[#161616]/70 md:text-lg">
                Tạo link riêng cho từng khách và gom toàn bộ phản hồi tham dự về một nơi để hai bạn chốt bàn tiệc thật nhẹ nhàng.
              </p>

              <ul className="mb-8 space-y-3.5">
                {[
                  'Tạo link mời riêng có sẵn tên từng khách mời',
                  'Khách xác nhận có đến hay không và đi mấy người',
                  'Biết ai đã xem thiệp, ai đã trả lời và ai còn chờ phản hồi',
                  'Tự cộng tổng số khách sẽ tham dự để đặt bàn sát thực tế',
                  'Hỗ trợ đăng ký xe đưa đón cho khách ở xa ngay trên thiệp',
                ].map((bullet) => (
                  <li key={bullet} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e11d48]/15 text-[#e11d48]">
                      <Check className="h-4 w-4" />
                    </span>
                    <span className="text-sm leading-relaxed text-[#161616]/85 md:text-base">
                      {bullet}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                to="/mau-thiep"
                className="inline-flex transform items-center gap-2 rounded-full bg-[#e11d48] px-8 py-4 text-base font-semibold text-white transition-all duration-300 hover:scale-105 hover:bg-[#be123c] hover:shadow-lg"
              >
                <span>Khám phá mẫu thiệp</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>

            {/* Cột phải: Thẻ Link riêng của khách + Thẻ Quản lý khách 58 người dự tiệc */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-xl">
                <div className="pointer-events-none absolute -top-6 -left-6 h-40 w-40 rounded-full bg-[#e11d48]/10 blur-3xl" />
                <div className="pointer-events-none absolute -right-6 -bottom-6 h-48 w-48 rounded-full bg-[#d8b7a6]/30 blur-3xl" />

                <div className="relative space-y-4">
                  {/* Card 1: Link riêng của khách */}
                  <div className="rounded-3xl border border-[#ddd6d6] bg-[#ece8e8] p-5 shadow-lg md:p-6">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e11d48]/10 text-[#e11d48]">
                          <Link2 className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-xs font-semibold tracking-wider text-[#161616]/50 uppercase">
                            Link riêng của khách
                          </p>
                          <p className="text-sm font-bold text-[#161616]">Cô Lan và Gia đình</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-[#e11d48]/10 px-3 py-1 text-xs font-semibold text-[#e11d48]">
                        Thiệp hiện sẵn tên khách
                      </span>
                    </div>

                    <div className="rounded-2xl border border-[#ddd6d6]/80 bg-[#f7f5f5] p-3.5">
                      <p className="truncate font-mono text-xs text-[#161616]/70">
                        chungdoi.com/minh-anh?guest=co-lan-va-gia-dinh
                      </p>
                    </div>
                  </div>

                  {/* Card 2: Quản lý khách (58 người dự tiệc) */}
                  <div className="rounded-3xl border border-[#ddd6d6] bg-[#ece8e8] p-5 shadow-xl md:p-6">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold tracking-wider text-[#161616]/50 uppercase">
                          Quản lý khách
                        </p>
                        <h3 className="text-lg font-bold text-[#161616] md:text-xl">
                          58 người dự tiệc đã ghi nhận
                        </h3>
                      </div>
                      <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-700">
                        84% đã trả lời
                      </span>
                    </div>

                    <div className="mb-5 grid grid-cols-3 gap-2.5">
                      <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-center">
                        <p className="text-xs text-[#161616]/60">Có đến</p>
                        <p className="mt-1 text-xl font-bold text-emerald-700 md:text-2xl">24</p>
                      </div>
                      <div className="rounded-2xl border border-[#ddd6d6] bg-[#f7f5f5] p-3 text-center">
                        <p className="text-xs text-[#161616]/60">Không đến</p>
                        <p className="mt-1 text-xl font-bold text-[#161616] md:text-2xl">3</p>
                      </div>
                      <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-3 text-center">
                        <p className="text-xs text-[#161616]/60">Chưa trả lời</p>
                        <p className="mt-1 text-xl font-bold text-amber-700 md:text-2xl">5</p>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#ddd6d6]/70 bg-[#f7f5f5] px-3.5 py-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#161616]">
                            Cô Lan và Gia đình
                          </p>
                          <p className="text-xs text-[#161616]/55">Đã xem 3 lần · Đi 3 người</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          Có đến
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#ddd6d6]/70 bg-[#f7f5f5] px-3.5 py-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#161616]">
                            Anh Minh (Đồng nghiệp)
                          </p>
                          <p className="text-xs text-[#161616]/55">
                            Đã xem 1 lần · Đi 2 người · Đăng ký xe
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          Có đến
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#ddd6d6]/70 bg-[#f7f5f5] px-3.5 py-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#161616]">Bạn Tuấn</p>
                          <p className="text-xs text-[#161616]/55">Đã xem 2 lần · Chưa phản hồi</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-700">
                          Chờ xác nhận
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. ĐỔI MẪU TỰ DO: "ĐỔI MẪU KHÔNG CẦN NHẬP LẠI THÔNG TIN" (sec_7)
         ===================================================================== */}
      <section className="overflow-hidden bg-[#ece8e8] py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Cột trái: Điện thoại tự động đổi 5 mẫu */}
            <div className="order-2 lg:order-1 lg:col-span-5">
              <div className="mx-auto max-w-xs">
                <div className="rounded-[2.5rem] border-[6px] border-gray-800 bg-gray-900 p-2 shadow-2xl">
                  <div className="relative aspect-[9/17] overflow-hidden rounded-[2rem] bg-[#f7f5f5]">
                    {TEMPLATE_SWITCH_PREVIEWS.map((item, idx) => (
                      <div
                        key={item.slug}
                        className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                          idx === activeSwitchIndex ? 'opacity-100' : 'pointer-events-none opacity-0'
                        }`}
                      >
                        <img
                          alt={item.name}
                          loading="lazy"
                          width={400}
                          height={755}
                          className="h-full w-full object-cover object-top"
                          src={item.imageUrl}
                        />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                      </div>
                    ))}

                    <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-2 rounded-2xl bg-black/65 px-3.5 py-2.5 text-white backdrop-blur-md">
                      <div className="min-w-0">
                        <p className="text-[10px] tracking-wider text-white/65 uppercase">
                          Mẫu thiệp
                        </p>
                        <p className="truncate text-sm font-bold">
                          {TEMPLATE_SWITCH_PREVIEWS[activeSwitchIndex]?.name}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#e11d48] px-2.5 py-1 text-[11px] font-semibold text-white">
                        Đang dùng
                      </span>
                    </div>
                  </div>
                </div>

                {/* Chấm chuyển 5 mẫu */}
                <div className="mt-4 flex justify-center gap-1.5">
                  {TEMPLATE_SWITCH_PREVIEWS.map((item, idx) => (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => setActiveSwitchIndex(idx)}
                      aria-label={item.name}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        idx === activeSwitchIndex ? 'w-6 bg-[#e11d48]' : 'w-2 bg-[#ddd6d6]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Cột phải: Nội dung Đổi mẫu tự do */}
            <div className="order-1 lg:order-2 lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#e11d48]/20 bg-[#e11d48]/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#e11d48] uppercase">
                <RefreshCw className="h-4 w-4" />
                <span>Đổi mẫu tự do</span>
              </div>

              <h2 className="mb-4 text-3xl leading-tight font-bold text-[#161616] md:text-5xl">
                Đổi mẫu{' '}
                <span className="font-pattaya font-normal text-[#e11d48]">
                  không cần nhập lại thông tin
                </span>
              </h2>

              <p className="mb-8 text-base leading-relaxed text-[#161616]/70 md:text-lg">
                Nhập thông tin cưới một lần, sau đó thử nhiều mẫu khác nhau chỉ với một chạm cho đến khi tìm được giao diện ưng ý nhất.
              </p>

              <ul className="mb-8 space-y-3.5">
                {[
                  'Giữ nguyên tên cô dâu chú rể, ngày giờ, địa điểm và lời mời',
                  'Ảnh cưới, nhạc nền và danh sách khách mời vẫn còn nguyên',
                  'Đổi qua lại giữa các mẫu truyền thống, hiện đại, tối giản bất cứ lúc nào',
                ].map((bullet) => (
                  <li key={bullet} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e11d48]/15 text-[#e11d48]">
                      <Check className="h-4 w-4" />
                    </span>
                    <span className="text-sm leading-relaxed text-[#161616]/85 md:text-base">
                      {bullet}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => onSelectTemplate(featuredTemplates[0])}
                className="inline-flex transform items-center gap-2 rounded-full bg-[#e11d48] px-8 py-4 text-base font-semibold text-white transition-all duration-300 hover:scale-105 hover:bg-[#be123c] hover:shadow-lg"
              >
                <span>Thử đổi mẫu miễn phí</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          8. HỖ TRỢ ĐA NGÔN NGỮ (21 NGÔN NGỮ TƯƠNG TÁC TRỰC TIẾP - sec_8)
         ===================================================================== */}
      <section className="bg-[#f7f5f5] py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-bold text-[#161616] md:text-5xl">
                Hỗ Trợ{' '}
                <span className="font-pattaya font-normal text-[#e11d48]">Đa Ngôn Ngữ</span>
              </h2>
              <p className="mx-auto max-w-xl text-base text-[#161616]/70 md:text-lg">
                Thiệp cưới hiển thị song song 2 ngôn ngữ, giúp khách mời quốc tế dễ dàng đọc hiểu trọn vẹn thông tin đám cưới của bạn.
              </p>
            </div>

            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-12">
              {/* Thẻ Thiệp Song Ngữ trực quan bên trái */}
              <div className="order-2 md:order-1">
                <div className="rounded-2xl border border-[#ddd6d6] bg-[#ece8e8] p-6 shadow-xl md:p-8">
                  <div className="space-y-4 text-center">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs tracking-wider text-[#161616]/50 uppercase">
                          Chú Rể / <span className="text-[#e11d48]">{currentLang.groom}</span>
                        </p>
                        <p className="mt-1 font-serif-heading text-lg font-bold text-[#161616]">
                          Minh Quân
                        </p>
                      </div>
                      <div>
                        <p className="text-xs tracking-wider text-[#161616]/50 uppercase">
                          Cô Dâu / <span className="text-[#e11d48]">{currentLang.bride}</span>
                        </p>
                        <p className="mt-1 font-serif-heading text-lg font-bold text-[#161616]">
                          Thanh Ngân
                        </p>
                      </div>
                    </div>

                    <div className="divider my-2 border-t border-[#ddd6d6]" />

                    <div>
                      <p className="text-sm font-semibold tracking-wide text-[#161616] uppercase">
                        Trân trọng kính mời /{' '}
                        <span className="text-[#e11d48]">{currentLang.inviteTitle}</span>
                      </p>
                      <div className="mt-2 inline-block rounded-lg border border-dashed border-[#e11d48]/40 bg-[#f7f5f5] px-4 py-1.5">
                        <p className="font-serif-heading text-base font-medium text-[#161616]">
                          {currentLang.guestName}
                        </p>
                      </div>
                      <p className="mt-2 text-xs text-[#161616]/60">
                        Đến dự buổi tiệc chung vui cùng gia đình chúng tôi
                        <br />
                        <span className="text-[#e11d48]/80">{currentLang.inviteSub}</span>
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#f7f5f5] p-3">
                      <p className="text-xs font-medium text-[#161616]/80">
                        Hôn lễ được cử hành tại Tư Gia
                      </p>
                      <p className="text-xs text-[#e11d48]/80">{currentLang.ceremonyAt}</p>
                      <p className="mt-1.5 text-sm font-bold text-[#161616]">
                        10:00 · 19.07.2026
                      </p>
                    </div>

                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => handleOpenTemplateBySlug('minimalism_darkred')}
                        className="inline-block rounded-full bg-[#e11d48]/10 px-4 py-1.5 text-xs font-medium text-[#e11d48] transition hover:bg-[#e11d48] hover:text-white"
                      >
                        Bấm để mở thiệp / {currentLang.buttonText}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cột phải: Chọn 21 ngôn ngữ */}
              <div className="order-1 space-y-6 md:order-2">
                <h3 className="text-xl font-bold text-[#161616] md:text-2xl">
                  Hoàn hảo cho các đám cưới có khách quốc tế
                </h3>
                <ul className="space-y-4">
                  {[
                    'Thêm ngôn ngữ thứ hai chỉ với một cú nhấp chuột',
                    'Có sẵn bản dịch chuẩn cho tất cả các mục trong thiệp',
                    'Tự do chỉnh sửa từng câu chữ theo ý muốn của bạn',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e11d48]/15 text-[#e11d48]">
                        <Check className="h-4 w-4" />
                      </span>
                      <span className="text-[#161616]/80">{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2">
                  <p className="mb-3 text-xs tracking-wider text-[#161616]/50 uppercase">
                    Ngôn ngữ hỗ trợ (Bấm để xem thử bản dịch)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {MULTILINGUAL_DATA.map((lang, idx) => (
                      <button
                        key={lang.label}
                        type="button"
                        onClick={() => setActiveLangIndex(idx)}
                        className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                          idx === activeLangIndex
                            ? 'bg-[#e11d48] text-white shadow-xs'
                            : 'border border-[#ddd6d6] bg-[#ece8e8] text-[#161616]/80 hover:border-[#e11d48] hover:text-[#e11d48]'
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          9. VIDEO THIỆP CƯỚI: "KHOE THIỆP LÊN STORY VÀ REELS" (sec_9)
         ===================================================================== */}
      <section className="overflow-hidden bg-[#ece8e8] py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Cột trái */}
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#e11d48]/20 bg-[#e11d48]/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#e11d48] uppercase">
                <Video className="h-4 w-4" />
                <span>Video thiệp cưới</span>
              </div>

              <h2 className="mb-4 text-3xl leading-tight font-bold text-[#161616] md:text-5xl">
                Khoe thiệp lên{' '}
                <span className="font-pattaya font-normal text-[#e11d48]">Story và Reels</span>
              </h2>

              <p className="mb-8 text-base leading-relaxed text-[#161616]/70 md:text-lg">
                Biến tấm thiệp của hai bạn thành một video dọc mượt mà để đăng lên mạng xã hội hoặc gửi nhanh qua tin nhắn.
              </p>

              <ul className="mb-8 space-y-3.5">
                {[
                  'Tạo video từ chính tấm thiệp hai bạn đã thiết kế',
                  'Khung dọc 9:16 vừa vặn cho Facebook, Instagram và TikTok',
                  'Ghi lại trọn vẹn hiệu ứng mở thiệp và từng khung hình kỷ niệm',
                  'Có thể lồng đúng bài nhạc nền bạn đã chọn trong thiệp',
                  'Tải file MP4 về điện thoại để đăng bài hoặc lưu giữ lâu dài',
                ].map((bullet) => (
                  <li key={bullet} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e11d48]/15 text-[#e11d48]">
                      <Check className="h-4 w-4" />
                    </span>
                    <span className="text-sm leading-relaxed text-[#161616]/85 md:text-base">
                      {bullet}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                to="/mau-thiep"
                className="inline-flex transform items-center gap-2 rounded-full bg-[#e11d48] px-8 py-4 text-base font-semibold text-white transition-all duration-300 hover:scale-105 hover:bg-[#be123c] hover:shadow-lg"
              >
                <span>Khám phá mẫu thiệp</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>

            {/* Cột phải: Khung điện thoại 9:16 */}
            <div className="flex flex-col items-center lg:col-span-5">
              <div className="relative mx-auto w-full max-w-[260px] sm:max-w-[280px]">
                <div className="rounded-[2.5rem] border-[6px] border-gray-800 bg-gray-900 p-2 shadow-2xl">
                  <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[2rem] bg-black">
                    <img
                      src="/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/song_hy_red.197afce7.webp"
                      alt="Video thiệp cưới Story & Reels"
                      loading="lazy"
                      width={280}
                      height={498}
                      className="homepage-template-image h-full w-full object-cover"
                      style={{
                        objectPosition: 'center top',
                        transition: 'object-position 12s ease-in-out',
                      }}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
                    <button
                      type="button"
                      onClick={() => handleOpenVideoDemoBySlug('song_hy_red')}
                      className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white"
                    >
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e11d48] text-white shadow-xl transition hover:scale-110">
                        <Play className="ml-0.5 h-6 w-6 fill-current" />
                      </span>
                      <span className="rounded-full bg-black/50 px-3 py-1 text-xs font-medium backdrop-blur-xs">
                        Bấm để xem demo chuyển động
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          10. BẢNG GIÁ RÕ RÀNG MINH BẠCH (Mục 4.7 Quy chuẩn dự án)
         ===================================================================== */}
      <section className="bg-[#f7f5f5] py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="mb-3 text-3xl font-bold text-[#161616] md:text-5xl">
              Bảng giá{' '}
              <span className="font-pattaya font-normal text-[#e11d48]">minh bạch</span>
            </h2>
            <p className="text-base text-[#161616]/70 md:text-lg">
              Tạo miễn phí · Dùng thử 3 ngày đầy đủ · Ưng ý mới thanh toán một lần duy nhất
            </p>
          </div>

          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-3">
            {pricingPlans.map((plan) => (
              <div
                key={plan.code}
                className={`relative flex flex-col justify-between rounded-3xl border p-6 transition md:p-8 ${
                  plan.isPopular
                    ? 'border-2 border-[#e11d48] bg-white shadow-xl'
                    : 'border-[#ddd6d6] bg-white/80 shadow-sm'
                }`}
              >
                <div>
                  {plan.badge && (
                    <span
                      className={`inline-block rounded-full px-3.5 py-1 text-xs font-semibold ${
                        plan.isPopular
                          ? 'bg-[#e11d48] text-white'
                          : 'bg-[#ece8e8] text-[#161616]/80'
                      }`}
                    >
                      {plan.badge}
                    </span>
                  )}

                  <h3 className="mt-4 text-2xl font-bold text-[#161616]">Gói {plan.name}</h3>
                  <p className="mt-1 text-xs text-[#161616]/65">{plan.subtitle}</p>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold text-[#161616]">
                      {plan.priceVnd === 0
                        ? '0đ'
                        : `${plan.priceVnd.toLocaleString('vi-VN')}đ`}
                    </span>
                    <span className="text-xs text-[#161616]/60">
                      / trọn gói ({plan.storageDuration})
                    </span>
                  </div>

                  <ul className="mt-6 space-y-3 text-sm text-[#161616]/85">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e11d48]/15 text-[#e11d48]">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 border-t border-[#ddd6d6]/70 pt-5">
                  <button
                    type="button"
                    onClick={() => onSelectTemplate(featuredTemplates[0])}
                    className={`flex min-h-[46px] w-full items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition ${
                      plan.isPopular
                        ? 'bg-[#e11d48] text-white shadow-md hover:bg-[#be123c]'
                        : 'border border-[#e11d48] bg-white text-[#e11d48] hover:bg-[#e11d48] hover:text-white'
                    }`}
                  >
                    {plan.priceVnd === 0 ? 'Xem mẫu miễn phí' : `Khám phá gói ${plan.name}`}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          11. CẨM NANG THIỆP CƯỚI ONLINE (6 BÀI VIẾT GỐC CHUNG ĐÔI - sec_10)
         ===================================================================== */}
      <section className="bg-[#ece8e8] py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-6xl">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-bold text-[#161616] md:text-5xl">
                Cẩm nang{' '}
                <span className="font-pattaya font-normal text-[#e11d48]">
                  thiệp cưới online
                </span>
              </h2>
              <p className="mx-auto max-w-2xl text-base text-[#161616]/70 md:text-lg">
                Kinh nghiệm, mẹo nhỏ và xu hướng mới nhất giúp hai bạn chuẩn bị thiệp cưới thật chu đáo.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {HANDBOOK_POSTS.map((post) => (
                <Link
                  key={post.id}
                  to="/huong-dan"
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#ddd6d6] bg-[#f7f5f5] shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative aspect-[1200/630] w-full overflow-hidden bg-[#ddd6d6]">
                    <img
                      alt={post.title}
                      loading="lazy"
                      width={600}
                      height={315}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      src={post.imageUrl}
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="mb-2 line-clamp-2 text-lg leading-snug font-bold text-[#161616] transition-colors group-hover:text-[#e11d48]">
                      {post.title}
                    </h3>
                    <p className="mb-4 line-clamp-2 flex-1 text-sm leading-relaxed text-[#161616]/70">
                      {post.summary}
                    </p>
                    <div className="mt-auto flex items-center justify-between border-t border-[#ddd6d6]/70 pt-3 text-xs text-[#161616]/50">
                      <span>{post.readTime}</span>
                      <span className="font-medium text-[#e11d48] group-hover:underline">
                        Đọc tiếp →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <div className="mt-10 text-center">
              <Link
                to="/huong-dan"
                className="inline-flex items-center gap-2 rounded-full border border-[#ddd6d6] bg-[#f7f5f5] px-6 py-3 text-sm font-semibold text-[#161616] transition-all duration-200 hover:border-[#e11d48] hover:text-[#e11d48]"
              >
                <span>Xem tất cả bài viết</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          12. CÂU HỎI THƯỜNG GẶP VỀ THIỆP CƯỚI ONLINE (sec_11)
         ===================================================================== */}
      <section className="bg-[#f7f5f5] py-10 md:py-16">
        <div className="container mx-auto px-4">
          <h2 className="mb-6 text-center text-2xl font-bold text-[#161616] md:mb-12 md:text-4xl">
            Câu hỏi thường gặp về thiệp cưới online
          </h2>

          <div className="mx-auto max-w-lg md:max-w-3xl">
            <div className="w-full divide-y divide-[#ddd6d6] overflow-hidden rounded-2xl border border-[#ddd6d6] bg-white">
              {CHUNGDOI_FAQS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="transition-colors">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-[#161616] transition hover:bg-[#ece8e8]/50 md:text-base"
                      aria-expanded={isOpen}
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#161616]/60 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#e11d48]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#ddd6d6]/50 bg-[#f7f5f5]/60 px-5 py-4 text-sm leading-relaxed text-[#161616]/70 md:text-base">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
