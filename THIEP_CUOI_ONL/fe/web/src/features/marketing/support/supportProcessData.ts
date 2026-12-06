import { WEDDING_TEMPLATES } from '../../../services/catalogData';

export interface SupportProcessStep {
  readonly id: 'catalog' | 'editor' | 'preview' | 'share';
  readonly tabLabel: string;
  readonly title: string;
  readonly description: string;
  readonly actionLabel: string;
  readonly to: string;
  readonly image: string;
  readonly imageAlt: string;
  readonly caption: string;
}

export const SUPPORT_PROCESS_STEPS: readonly SupportProcessStep[] = [
  {
    id: 'catalog',
    tabLabel: 'Chọn mẫu yêu thích',
    title: 'Khám phá bộ sưu tập mẫu thiệp',
    description: `Khám phá ${WEDDING_TEMPLATES.length} mẫu thiệp cưới từ lãng mạn đến tối giản. Xem nội dung và hiệu ứng trước khi chọn.`,
    actionLabel: 'Khám phá mẫu thiệp',
    to: '/mau-thiep',
    image: '/media/lovea/support/process-catalog.webp',
    imageAlt: 'Kho mẫu thiệp cưới Lovea với các thiết kế và bộ lọc thực tế',
    caption: 'Ảnh chụp kho mẫu thiệp Lovea.',
  },
  {
    id: 'editor',
    tabLabel: 'Cá nhân hóa thông tin',
    title: 'Biến tấm thiệp thành câu chuyện của bạn',
    description: 'Thêm tên hai bạn, ngày lễ, địa điểm và ảnh cưới. Xem thay đổi trực tiếp khi hoàn thiện tấm thiệp.',
    actionLabel: 'Thử chỉnh sửa thiệp',
    to: '/editor-template/thiep-cuoi-122',
    image: '/media/lovea/support/process-editor.webp',
    imageAlt: 'Trình chỉnh sửa Lovea đang hiển thị thông tin và bản xem trước thiệp cưới',
    caption: 'Ảnh chụp trình chỉnh sửa với một thiệp mẫu.',
  },
  {
    id: 'preview',
    tabLabel: 'Xem trước & hoàn thiện',
    title: 'Xem trước từng khoảnh khắc',
    description: 'Kiểm tra nội dung, hình ảnh và hiệu ứng trên điện thoại lẫn máy tính trước khi gửi đến khách.',
    actionLabel: 'Xem thiệp demo',
    to: '/preview/thiep-cuoi-122',
    image: '/media/lovea/support/process-preview.webp',
    imageAlt: 'Bản xem trước một thiệp cưới Lovea để kiểm tra trước khi chia sẻ',
    caption: 'Bản xem trước của thiệp mẫu.',
  },
  {
    id: 'share',
    tabLabel: 'Xuất bản & chia sẻ',
    title: 'Gửi lời mời đến những người thương',
    description: 'Kiểm tra thông tin rồi xuất bản. Khi nhận xác nhận thành công, sao chép đường dẫn thiệp để gửi đến khách.',
    actionLabel: 'Bắt đầu tạo thiệp',
    to: '/mau-thiep',
    image: '/media/lovea/support/process-share.webp',
    imageAlt: 'Màn hình kiểm tra thông tin thiệp Lovea trước khi xuất bản',
    caption: 'Ảnh minh họa bước kiểm tra trước khi xuất bản',
  },
];
