/**
 * ============================================================
 *  CẤU HÌNH & DỮ LIỆU MẶC ĐỊNH - CHECKLIST ĐÁM CƯỚI
 * ============================================================
 *  Hướng dẫn nhanh:
 *  - Đổi mật khẩu đăng nhập ở dòng `password` bên dưới.
 *  - Đổi tên cặp đôi / ngày cưới / ngân sách mặc định ở `DEFAULT_WEDDING_DATA`.
 *  - Sau khi lưu, đẩy lên GitHub Pages là dùng được ngay.
 */

window.WEDDING_CONFIG = {
  // 👇 ĐỔI MẬT KHẨU ĐƠN GIẢN TẠI ĐÂY (không phân biệt khoảng trắng đầu/cuối)
  password: "20021999",

  // 👇 DÁN LINK GOOGLE APPS SCRIPT WEB APP VÀO ĐÂY ĐỂ 2 VỢ CHỒNG ĐỒNG BỘ TỰ ĐỘNG
  // (Ví dụ: "https://script.google.com/macros/s/AKfycb.../exec")
  googleSheetUrl: "https://script.google.com/macros/s/AKfycbwUg0PYTOrfZ8M6_W5cquHBDOjlmDIBDwrf0OLPVM9eU7MfLigq0FDE7s4IplJp3T0Exw/exec",

  // Khóa lưu dữ liệu trên trình duyệt (localStorage)
  storageKey: "wedding_checklist_data_v1",
  authStorageKey: "wedding_checklist_auth_v1",
  authSessionKey: "wedding_checklist_auth_session_v1",
  cloudUrlStorageKey: "wedding_checklist_gsheet_url_v1",
  cloudVersionStorageKey: "wedding_checklist_gsheet_ver_v1",

  // Danh sách người thực hiện (giống cột Người thực hiện trong file gốc)
  assignees: [
    "VỢ",
    "CHỒNG",
    "CẢ 2",
    "BỐ MẸ VỢ",
    "BỐ MẸ CHỒNG"
  ]
};

window.DEFAULT_WEDDING_DATA = {
  schemaVersion: 2,
  meta: {
    title: "Checklist Đám Cưới",
    subtitle: "Kế hoạch chuẩn bị ngày chung đôi",
    weddingDate: "",
    headerNote: "Tự động lưu trên trình duyệt • Dùng nút Sao lưu để đồng bộ giữa các thiết bị"
  },
  budget: {
    currentFunds: 0,    // Số tiền đang có ban đầu (trước cưới)
    expectedGifts: 0    // Số tiền mừng dự tính (thu trong tiệc)
  },
  categories: [
    {
      id: "cat-1",
      name: "Ảnh cưới",
      items: [
        { id: "i-1-1", name: "Chụp ảnh cưới", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-1-2", name: "Váy cưới + váy đi bàn + áo dài", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-1-3", name: "Chọn ảnh phóng", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-2",
      name: "Nhẫn",
      items: [
        { id: "i-2-1", name: "Nhẫn cưới", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-3",
      name: "Phòng cưới",
      items: [
        { id: "i-3-1", name: "Bàn trang điểm", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-3-2", name: "Tủ quần áo", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-3-3", name: "Nệm", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-3-4", name: "Chăn, ga, gối", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-3-5", name: "Trang trí hoa phòng cưới", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-3-6", name: "Trang trí phòng cô dâu", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-4",
      name: "Thiệp cưới",
      items: [
        { id: "i-4-1", name: "Thiệp cưới nhà gái (500c)", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-4-2", name: "Thiệp cưới nhà trai", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-4-3", name: "Thiệp online", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-5",
      name: "Lễ ăn hỏi",
      items: [
        { id: "i-5-1", name: "7 tráp ăn hỏi", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-5-2", name: "Tiền trao duyên", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-5-3", name: "Túi / lì xì trao duyên", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-5-4", name: "Nón lá", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-5-5", name: "Lễ đen", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-5-6", name: "Bánh kẹo ăn hỏi", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-5-7", name: "Thuê đội bưng quả", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-6",
      name: "Rạp cưới nhà gái",
      items: [
        { id: "i-6-1", name: "Chọn đơn vị trang trí tư gia nhà gái", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-6-2", name: "Chọn concept", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-6-3", name: "Hoàn thiện", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-6-4", name: "Trang trí hoa ban thờ + mâm ngũ quả", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-6-5", name: "Mua xốp, khay, băng dính, hoa cắm trang trí bàn đãi khách", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-7",
      name: "Rạp cưới nhà trai",
      items: [
        { id: "i-7-1", name: "Chọn đơn vị trang trí tư gia nhà trai", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-7-2", name: "Chọn concept", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-7-3", name: "Hoàn thiện", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-7-4", name: "Hộp rót gạo", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-7-5", name: "Đặt hoa trang trí bàn đãi khách", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-7-6", name: "Hoa trang trí bàn trong nhà", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-8",
      name: "Xe hoa + Hoa cầm tay",
      items: [
        { id: "i-8-1", name: "Hoa trang trí xe ăn hỏi + cưới 1 ngày", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-8-2", name: "Hoa cầm tay Cô dâu + hoa cài áo Chú rể 1 ngày", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-9",
      name: "Phóng sự cưới",
      items: [
        { id: "i-9-1", name: "Chụp phóng sự ăn hỏi + cưới (nhà gái)", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-9-2", name: "Chụp phóng sự cưới nhà trai", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-10",
      name: "Trang điểm nhà gái",
      items: [
        { id: "i-10-1", name: "Makeup cô dâu ăn hỏi, cưới + take care", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-10-2", name: "Makeup cô dâu tiệc", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-10-3", name: "Test makeup cô dâu cưới", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-10-4", name: "Makeup mẹ Cô dâu 1 ngày + chị dâu", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-11",
      name: "Trang điểm nhà trai",
      items: [
        { id: "i-11-1", name: "Makeup mẹ Chú rể 1 ngày", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-11-2", name: "Makeup Chú rể + họ hàng 1 ngày", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-12",
      name: "Trang phục Cô dâu",
      items: [
        { id: "i-12-1", name: "Váy đi bàn cô dâu", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-12-2", name: "Guốc mộc / giày cao gót", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-12-3", name: "Váy cưới (trong combo)", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-12-4", name: "Áo dài ăn hỏi (trong combo)", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-12-5", name: "Dép đế xuồng đeo khi mặc váy cưới", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-12-6", name: "Lens đeo 1 ngày", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-12-7", name: "Nail", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-12-8", name: "Khuyên tai, phụ kiện", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-12-9", name: "Váy mặc sau khi làm lễ", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-12-10", name: "Nước hoa", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-13",
      name: "Trang phục Bố Mẹ Cô dâu",
      items: [
        { id: "i-13-1", name: "May áo dài mẹ Cô dâu 1 bộ", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-13-2", name: "May vest bố Cô dâu 1 bộ", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-14",
      name: "Trang phục Chú rể",
      items: [
        { id: "i-14-1", name: "Áo dài ăn hỏi (trong combo)", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-14-2", name: "Quần âu đen", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-14-3", name: "Áo sơ mi + cufflink cho chồng", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-14-4", name: "Vest chú rể (tặng sinh nhật)", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-14-5", name: "Giày", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-14-6", name: "Tất cao cổ đen", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-14-7", name: "Cà vạt", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-15",
      name: "Trang phục Bố Mẹ Chú rể",
      items: [
        { id: "i-15-1", name: "May áo dài mẹ chồng 1 bộ", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-16",
      name: "Chuẩn bị (Nhà gái)",
      items: [
        { id: "i-16-1", name: "Bánh kẹo", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-16-2", name: "Phong bì + bút để bàn gallery", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-16-3", name: "Tiền lẻ + muối rải đường", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-16-4", name: "Taxi đi lại cho bạn bè", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-16-5", name: "Book homestay cho bạn ở xa", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-17",
      name: "Chuẩn bị (Nhà trai)",
      items: [
        { id: "i-17-1", name: "Bánh kẹo", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-17-2", name: "Phong bì + bút để bàn gallery", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-17-3", name: "Mua bàn chải cho khách ở lại, sữa tắm, khăn giấy", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-17-4", name: "Book nhà nghỉ cho bạn ở xa", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-17-5", name: "Pháo giấy (10)", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-20",
      name: "Tiệc cưới & Đặt bàn nhà hàng",
      items: [
        { id: "i-20-1", name: "Đặt bàn tiệc cưới (nhà hàng / trung tâm tiệc)", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-20-2", name: "Thử món & chốt thực đơn", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-20-3", name: "Đồ uống (bia, nước ngọt, rượu vang, nước suối)", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-20-4", name: "Bàn dự phòng / phát sinh tiệc", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-20-5", name: "MC, âm thanh, ánh sáng, màn hình LED", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-20-6", name: "Trang trí sảnh tiệc / backdrop / bàn gallery", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-20-7", name: "Bánh cưới & tháp rượu champagne", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-18",
      name: "Xe + Cỗ (Nhà gái)",
      items: [
        { id: "i-18-1", name: "Xe đưa dâu nhà gái 1 ngày", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-18-2", name: "Đặt cỗ / bàn tiệc nhà gái", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    },
    {
      id: "cat-19",
      name: "Xe + Cỗ (Nhà trai)",
      items: [
        { id: "i-19-1", name: "Xe đón dâu nhà trai 1 ngày", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-19-2", name: "Xe hoa (người nhà)", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" },
        { id: "i-19-3", name: "Đặt cỗ / bàn tiệc nhà trai", status: "", assignee: "", estimated: 0, actual: 0, deposit: 0, paid: 0, deadline: "", contact: "" }
      ]
    }
  ],
  resources: {
    moodboard: {
      links: [
        {
          id: "mb-1",
          title: "Moodboard tham khảo (Canva)",
          url: "https://canva.link/moodboardnhung",
          note: "Mở link → vào Tệp → Tạo bản sao để tự chỉnh sửa trên Canva của mình"
        }
      ],
      palette: ["#8B3A4A", "#D9A79C", "#F5ECE6", "#C9A96E", "#4A6B5D"],
      notes: ""
    },
    photoNotes: {
      links: [
        {
          id: "ph-1",
          title: "File note chỉnh ảnh tham khảo (Canva)",
          url: "https://canva.link/jfkmg965nvqjjgw",
          note: "Mở link → vào Tệp → Tạo bản sao để ghi chú ảnh gửi studio"
        }
      ],
      items: [
        {
          id: "pn-1",
          code: "VD: IMG_0124",
          usage: "Ảnh phóng lớn (60x90)",
          note: "Chỉnh màu sáng trong, giữ nét tự nhiên",
          done: false
        }
      ],
      notes: ""
    },
    weddingVideo: {
      links: [
        {
          id: "vd-1",
          title: "Mẫu video cưới tham khảo (Canva)",
          url: "https://www.canva.com/design/DAHaAzBzkgk/Jx3TtbqC7UnB_cscIchI1Q/edit",
          note: "Mở link → vào Tệp → Tạo bản sao để chỉnh sửa video cưới"
        }
      ],
      songs: [
        { id: "sg-1", moment: "Nhạc đón khách", song: "", url: "" },
        { id: "sg-2", moment: "Tiến vào lễ đường", song: "", url: "" },
        { id: "sg-3", moment: "Rót rượu & Cắt bánh", song: "", url: "" },
        { id: "sg-4", moment: "Tiệc chúc mừng", song: "", url: "" }
      ],
      notes: ""
    }
  }
};
