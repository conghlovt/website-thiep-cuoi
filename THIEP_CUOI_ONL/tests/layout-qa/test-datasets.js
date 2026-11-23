/**
 * Bộ dữ liệu thử nghiệm Stress Test chuẩn cho hệ thống Thiệp Cưới Online
 * Phục vụ QA Automation & Test Engineer (Agent Khối 3)
 */

const TEST_DATASETS = {
  // 1. Dữ liệu ngắn: Tên 1-2 từ (vd: "Quân & Trang", "An & Vy")
  SHORT: {
    id: 'SHORT',
    label: 'Dữ liệu siêu ngắn (1-2 từ)',
    groomFullName: 'Văn Quân',
    brideFullName: 'Thu Trang',
    groomShortName: 'Quân',
    brideShortName: 'Trang',
    groomFather: 'Văn Bình',
    groomMother: 'Thị Lan',
    brideFather: 'Văn Hưng',
    brideMother: 'Thị Cúc',
    partyVenueTitle: 'Tư gia',
    address: 'Hà Nội',
    weddingDate: '2026-11-15',
    weddingTime: '11:00',
    invitationMessage: 'Trân trọng kính mời.'
  },

  // 2. Dữ liệu chuẩn tiếng Việt có dấu: Tên 3 từ (vd: "Phạm Quốc Huy & Nguyễn Mai Anh")
  STANDARD: {
    id: 'STANDARD',
    label: 'Dữ liệu chuẩn tiếng Việt có dấu (3 từ)',
    groomFullName: 'Phạm Quốc Huy',
    brideFullName: 'Nguyễn Mai Anh',
    groomShortName: 'Quốc Huy',
    brideShortName: 'Mai Anh',
    groomFather: 'Phạm Quang Hải',
    groomMother: 'Đoàn Thị Mai',
    brideFather: 'Nguyễn Tiến Minh',
    brideMother: 'Lê Thị Hải Yến',
    partyVenueTitle: 'Trung Tâm Hội Nghị Trống Đồng Palace',
    address: '18A Lý Văn Phức, Phường Cát Linh, Đống Đa, Hà Nội',
    weddingDate: '2026-11-21',
    weddingTime: '17:30',
    invitationMessage: 'Sự hiện diện của quý khách là niềm vinh hạnh lớn cho gia đình chúng tôi.'
  },

  // 3. Dữ liệu dài: Tên 4-5 từ (30-50 ký tự) (vd: "Nguyễn Hoàng Minh Trí & Trần Thị Lê Thanh Hằng")
  LONG: {
    id: 'LONG',
    label: 'Dữ liệu tên dài (4-5 từ, 30-50 ký tự)',
    groomFullName: 'Nguyễn Hoàng Minh Trí',
    brideFullName: 'Trần Thị Lê Thanh Hằng',
    groomShortName: 'Minh Trí',
    brideShortName: 'Thanh Hằng',
    groomFather: 'Nguyễn Hoàng Đức Trọng',
    groomMother: 'Võ Thị Phương Thảo',
    brideFather: 'Trần Văn Hoàng Nam',
    brideMother: 'Huỳnh Thị Bích Ngọc',
    partyVenueTitle: 'Trung Tâm Hội Nghị Tiệc Cưới Quốc Tế Grand Palace Convention Center - Sảnh Diamond Luxury VIP 3',
    address: 'Tầng 5, Số 142/18B Đường Hoàng Văn Thụ, Phường 9, Quận Phú Nhuận, Thành phố Hồ Chí Minh',
    weddingDate: '2026-12-05',
    weddingTime: '18:00',
    invitationMessage: 'Tình yêu không phải là tìm kiếm một người hoàn hảo, mà là cùng nhau hoàn thiện mỗi ngày. Chúng mình trân trọng kính mời quý bạn bè và gia đình đến chung vui trong ngày trọng đại nhất cuộc đời.'
  },

  // 4. Dữ liệu địa chỉ dài: Địa chỉ 3-4 dòng kèm tên sảnh tiệc dài
  LONG_ADDRESS: {
    id: 'LONG_ADDRESS',
    label: 'Dữ liệu địa chỉ & sảnh tiệc 3-4 dòng dài',
    groomFullName: 'Phạm Quốc Huy',
    brideFullName: 'Nguyễn Mai Anh',
    groomShortName: 'Quốc Huy',
    brideShortName: 'Mai Anh',
    groomFather: 'Phạm Quang Hải',
    groomMother: 'Đoàn Thị Mai',
    brideFather: 'Nguyễn Tiến Minh',
    brideMother: 'Lê Thị Hải Yến',
    partyVenueTitle: 'Trung Tâm Hội Nghị & Tiệc Cưới Quốc Tế The Adora Center Grand Ballroom Luxury Garden 08',
    address: 'Toà Nhà Landmark Complex, Khối Tháp A, Tầng 3, Số 431 Hoàng Văn Thụ, Phường 4, Quận Tân Bình, Kế bên Công viên Hoàng Văn Thụ, TP. Hồ Chí Minh',
    weddingDate: '2026-12-12',
    weddingTime: '11:30',
    invitationMessage: 'Trân trọng kính mời quý khách tới dự bữa cơm thân mật.'
  },

  // 5. Dữ liệu lời mời dài: 2-3 đoạn văn dài
  LONG_INVITATION: {
    id: 'LONG_INVITATION',
    label: 'Dữ liệu lời mời dài 2-3 đoạn văn',
    groomFullName: 'Phan Gia Khánh',
    brideFullName: 'Phạm Quỳnh Anh',
    groomShortName: 'Gia Khánh',
    brideShortName: 'Quỳnh Anh',
    groomFather: 'Phan Văn Hoàng',
    groomMother: 'Lê Thị Mai',
    brideFather: 'Phạm Văn Mạnh',
    brideMother: 'Huỳnh Thị Kim Oanh',
    partyVenueTitle: 'GEM Center Sài Gòn',
    address: '08 Nguyễn Bỉnh Khiêm, Phường Đa Kao, Quận 1, TP. Hồ Chí Minh',
    weddingDate: '2026-12-20',
    weddingTime: '18:00',
    invitationMessage: `Gửi đến toàn thể gia đình, họ hàng nội ngoại và bạn bè thân mến!\n\nSau chặng đường 8 năm bên nhau cùng vượt qua bao buồn vui thăng trầm, chúng mình đã quyết định nắm chặt tay nhau bước vào cánh cửa hôn nhân, cùng nhau xây đắp một mái ấm vẹn tròn hạnh phúc.\n\nSự hiện diện, lời chúc phúc và nụ cười rạng rỡ của bạn là món quà vô giá nhất đối với chúng mình trong ngày trọng đại này. Hãy cùng chúng mình nâng ly chúc mừng cho khởi đầu tuyệt vời này!`
  },

  // 6. Dữ liệu rỗng / thiếu trường
  EMPTY_MISSING: {
    id: 'EMPTY_MISSING',
    label: 'Dữ liệu rỗng / thiếu trường (Empty Edge Cases)',
    groomFullName: '',
    brideFullName: '',
    groomShortName: '',
    brideShortName: '',
    groomFather: '',
    groomMother: '',
    brideFather: '',
    brideMother: '',
    partyVenueTitle: '',
    address: '',
    weddingDate: '',
    weddingTime: '',
    invitationMessage: ''
  }
};

const VIEWPORTS = [
  { name: 'Mobile S', width: 320, height: 568, category: 'mobile', label: 'iPhone SE (1st gen)' },
  { name: 'Mobile Standard', width: 360, height: 740, category: 'mobile', label: 'Galaxy S8 / Android std' },
  { name: 'iPhone Mini/X', width: 375, height: 812, category: 'mobile', label: 'iPhone X / 11 Pro / 12 mini' },
  { name: 'iPhone Pro', width: 390, height: 844, category: 'mobile', label: 'iPhone 12/13/14 Pro' },
  { name: 'iPhone Max', width: 414, height: 896, category: 'mobile', label: 'iPhone Plus / Pro Max' },
  { name: 'Tablet Portrait', width: 768, height: 1024, category: 'tablet', label: 'iPad Portrait' },
  { name: 'Desktop Small', width: 1024, height: 768, category: 'desktop', label: 'Laptop / iPad Landscape' },
  { name: 'Desktop Full HD', width: 1440, height: 900, category: 'desktop', label: 'Desktop Full HD' }
];

module.exports = {
  TEST_DATASETS,
  VIEWPORTS
};
