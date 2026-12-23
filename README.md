# Maple Bay · Phiêu lưu học tiếng Anh

Game thế giới mở góc nhìn thứ nhất (3D, three.js) giúp người Việt mới học luyện nghe, đọc và nói tiếng Anh (CEFR A1 → B1).
Mỗi vùng có 4 chủ đề, mỗi chủ đề gồm học thẻ từ, luyện tập và một nhiệm vụ trong thế giới. Cuối vùng có bài thi thử để mở vùng sau.

- Đã có: Vùng 1 Maple Street, Vùng 2 Sunny Market. Lộ trình 15 vùng trong `game/js/data_regions.js`.
- Chơi: https://lihyang2003.github.io/tienganhdee/ (GitHub Pages) hoặc https://claude.ai/artifact/JBE8JmdSzgJxjwyCSQNAuR (có trò chuyện với Claude)
- Chạy máy nhà: `node tools/serve.mjs 8731` rồi mở http://127.0.0.1:8731/ (cần mạng để tải three.js từ jsdelivr).
- Chấm giọng nói dùng nhận dạng giọng của trình duyệt (Chrome, Edge, Safari).

Thư mục: `game/` là bản chạy, `tools/` là công cụ tạo giọng, cắt ảnh và bot kiểm tra, `art/prompts/` là câu lệnh tạo ảnh, `PROJECT_STATE.md` ghi trạng thái và quyết định.

Giọng đọc tạo bằng edge-tts, chỉ dùng nội bộ; phát hành thương mại cần đổi sang dịch vụ có giấy phép.
