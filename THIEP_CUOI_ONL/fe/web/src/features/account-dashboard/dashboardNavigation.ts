import { Eye, Handshake, LayoutDashboard, FileHeart, HeartHandshake, Globe, MessageSquare, UsersRound, Crown, LifeBuoy, Heart, UserRound } from 'lucide-react';

export const dashboardNav = [
  { title: '', items: [{ path: '', label: 'Tổng quan', icon: LayoutDashboard }] },
  { title: 'Thiết kế của tôi', items: [{ path: 'invitations', label: 'Thiệp của tôi', icon: FileHeart }, { path: 'wedding-profile', label: 'Hồ sơ cưới', icon: HeartHandshake }, { path: 'websites', label: 'Website của tôi', icon: Globe }, { path: 'favorites', label: 'Mẫu yêu thích', icon: Heart }] },
  { title: 'Khách mời', items: [{ path: 'wishes', label: 'Lời chúc', icon: MessageSquare }, { path: 'rsvp', label: 'Phản hồi tham dự', icon: UsersRound }] },
  { title: 'Gói và tài khoản', items: [{ path: 'plans', label: 'Gói dịch vụ', icon: Crown }, { path: 'views', label: 'Mua thêm lượt xem', icon: Eye }, { path: 'partners', label: 'Chương trình đối tác', icon: Handshake }, { path: 'profile', label: 'Thông tin tài khoản', icon: UserRound }] },
  { title: 'Hỗ trợ', items: [{ path: 'support', label: 'Trung tâm hỗ trợ', icon: LifeBuoy }] },
];
export const dashboardTitles = Object.fromEntries(dashboardNav.flatMap(group => group.items).map(item => [item.path, item.label]));
