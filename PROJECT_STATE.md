# PROJECT_STATE — Maple Bay (Phiêu lưu học tiếng Anh)

> File điều phối trung tâm. Không xoá lịch sử; chỉ thêm hoặc đổi trạng thái.

- **Dự án:** game học tiếng Anh cho người Việt. Thế giới mở, góc nhìn thứ nhất (3D). Luyện nghe, đọc và nói. Mỗi vùng có nhiều chủ đề.
- **Ngày khởi tạo:** 2026-12-22.
- **Loại dự án:** Mới (Track A, theo nhịp game: dựng vùng → chủ dự án chơi duyệt).
- **Giai đoạn hiện tại:** bản 0.4 = Vùng 1–4 (thêm Riverside Park) + từ dọc đường ở cả 4 vùng, chờ **Duyệt 4**.
- **Cổng:** Duyệt 1 = bản 0.1 Vùng 1 → chủ dự án đồng ý (2026-12-23, "oke, làm tiếp vùng 2"). Duyệt 2 = bản 0.2 Vùng 2 → chủ dự án đồng ý (2026-12-23, "oke, làm tiếp vùng 3 Trường Cây Sồi"). Duyệt 3 = bản 0.3 Vùng 3 → chủ dự án đồng ý (2026-12-23, "oke, làm tiếp vùng 4 Công viên Bờ Sông", kèm yêu cầu từ dọc đường). Duyệt 4 = bản 0.4 Vùng 4. Không tự duyệt.
- **Artifact (CÔNG KHAI, chủ dự án tự chia sẻ):** slug 8b18e253-8d6b-44be-a95a-e70be5abef3c · https://claude.ai/artifact/JBE8JmdSzgJxjwyCSQNAuR · v0.1 = 1797933364-b02e · v0.2 = 1797992731-4906 · v0.3 = 1797995743-14aa · v0.4 = 1797998446-32a4. Đăng lại phải kèm shared_live public + artifact_title. Khai báo năng lực: speech, sample, ui (claims all).
- **GitHub:** https://github.com/Lihyang2003/tienganhdee (nhánh main, công khai). Chơi trên GitHub Pages: https://lihyang2003.github.io/tienganhdee/ (Deploy from branch main, trang gốc chuyển vào game/; trò chuyện Claude không chạy ở đây). Chủ dự án yêu cầu đẩy lên sau mỗi lần xong việc.

## Quyết định của chủ dự án (2026-12-22)
- Người học: người lớn mới học, CEFR A1 → B1/B2.
- Thiết bị: điện thoại màn hình ngang + máy tính.
- Kỹ năng Nói: A1 nói theo câu mẫu (trình duyệt nghe, chấm từng từ); từ A2 có hội thoại tự do, Claude trả lời và sửa lỗi.
- Hình 3D: low-poly vẽ bằng code.
- "Nhiều chủ đề, nhiều vùng đất và nhiều hình xịn": lộ trình 15 vùng / 60 chủ đề; ảnh minh hoạ AI cho chân dung, thẻ từ, ảnh bìa.

## Lựa chọn Claude tự đặt (chủ dự án chưa chốt)
- Tên game "Maple Bay", thị trấn tiếng Anh hư cấu. Nhân vật Vùng 1: Mrs. Rose, Leo, Emma, Sam, Mr. Patel, Ms. Green, Mr. Bell, Ms. Lopez, Mr. Jones.
- Web: three.js 0.187.0 tải từ jsdelivr (import map), code thường không đóng gói. Bản three.js lưu ở `vendor/` để chạy không cần mạng nếu cần.
- Giọng đọc: edge-tts (giọng Mỹ, Anh, Úc, Ấn; mỗi người một giọng; có bản chậm). Chỉ ổn khi dùng nội bộ; phát hành thì đổi sang dịch vụ có giấy phép.
- Ảnh: Codex CLI (route_media.py, không tốn phí API). Prompt trong `art/prompts/`, cắt bằng `tools/slice.py`.
- Hội thoại tự do với Claude có sẵn ở bà Green sau khi đỗ thi Vùng 1 (bản thử; theo quyết định thì dùng chính thức từ A2).
- Lưu tiến trình bằng localStorage + claude.hot.

## Lộ trình 15 vùng (`game/js/data_regions.js`)
Mỗi vùng có `plan`: 4 chủ đề, mỗi chủ đề có từ vựng chính (w) và điểm ngữ pháp (g); Bản đồ trong game hiện ngữ pháp dưới tên chủ đề.
A1: 1 Maple Street · 2 Sunny Market · 3 Oak School · 4 Riverside Park · 5 Downtown · 6 Harbor Beach
A2: 7 Airport · 8 Clinic · 9 Central Station · 10 Office Tower · 11 Pine Mountain Camp
B1: 12 University · 13 Radio Maple · 14 Lighthouse Museum · 15 Tech Valley

## Nội dung Vùng 1 · Maple Street (A1)
| Chủ đề | Nhân vật | Từ và câu | Nhiệm vụ trong thế giới |
|---|---|---|---|
| Chào hỏi | Mrs. Rose, vườn hoa nhà hồng | 15 | Chào 3 hàng xóm (chọn hoặc nói câu đáp) |
| Giới thiệu bản thân | Leo, sân bóng rổ | 14 | Nghe tả chỗ, tìm quả bóng dưới cây to cạnh ao |
| Gia đình | Emma, nhà xanh | 18 | Nghe, tìm anh Sam đọc sách trên ghế cạnh ao |
| Nhà cửa | Mr. Patel, nhà vàng vào được | 18 | Vào nhà tìm mèo dưới bàn bếp, bật đèn phòng khách |
| Khám phá | 7 biển hiệu, 7 đồ vật; đồ đạc trong nhà | 14 | — |
| Thi thử | Ms. Green, nhà văn hoá | 10 câu (4 nghe, 3 đọc, 3 nói), đạt 7 | Đỗ thì mở xe buýt sang Vùng 2 |

## Nội dung Vùng 2 · Sunny Market (A1)
| Chủ đề | Nhân vật | Từ và câu | Nhiệm vụ trong thế giới |
|---|---|---|---|
| Số đếm và giá tiền | Mr. Owen, quầy đồ chơi | 22 | Đọc bảng giá, trả lời 3 khách (Ben, Mia, Mr. Ford) |
| Hoa quả và rau | Ms. Ivy, quầy rau quả | 18 | Nghe tả chỗ, lấy cà rốt (xe tải xanh), chanh (giỏ vàng cạnh đài phun nước), dưa hấu (dưới ô đỏ) |
| Quần áo và màu sắc | Nina, quầy quần áo | 21 | Nghe tả quần áo, tìm đúng Lily (váy vàng, mũ đỏ) giữa các bé khác |
| Gọi đồ ở quán cà phê | Lucas, Sunny Café vào được | 19 | Hỏi ông Joe gọi gì, nói lại với Lucas, mang đồ cho ông |
| Khám phá | 7 biển, 7 đồ vật | 14 | — |
| Thi thử | Ms. Park, văn phòng chợ | 10 câu, đạt 7 | Mở đường sang Vùng 3 (chưa dựng) |

## Nội dung Vùng 3 · Oak School (A1)
| Chủ đề | Nhân vật | Từ và câu | Ngữ pháp | Nhiệm vụ trong thế giới |
|---|---|---|---|---|
| Đồ dùng học tập | Mr. Brown, lớp 1A vào được | 21 | this/these, It's/They're, a/an, mệnh lệnh | Lấy thước trên giá sách cạnh quả địa cầu, trả lời Kai (They're crayons), Zoe (Yes, it is) |
| Giờ và ngày | Mrs. Hall, bàn trực cửa trường | 18 (thẻ đồng hồ vẽ SVG) | What time…, at + giờ, on + thứ | Đọc bảng thời khoá biểu, trả lời Max, Nora; nhìn đồng hồ tháp (2 giờ) trả lời ông Grey |
| Một ngày của tôi | Tom, sân bóng | 19 | hiện tại đơn, he/she thêm -s, always/never | Nghe Lucy kể dưới cây sồi, kể lại cho Tom (She gets up…, She goes…) |
| Môn học | Ms. Silva, góc vẽ cạnh vườn | 20 | favorite, because, good at | Tìm giày (ghế sân bóng), hộp màu (cạnh cột cờ), sách khoa học (dưới hoa hướng dương), trả lời Lucy |
| Khám phá | 7 biển, 7 đồ vật | 14 | — | — |
| Thi thử | Mr. Adams, cột cờ | 10 câu, đạt 7 | — | Mở đường sang Vùng 4 |

## Nội dung Vùng 4 · Riverside Park (A1)
Công viên mùa thu, trời nắng có gió (cờ, diều, chong chóng, ống gió). Sông chảy ngang phía nam, qua sông bằng cầu gỗ ở x = 0 (tự đi theo cầu nhờ `W.via`).
| Chủ đề | Nhân vật | Từ và câu | Ngữ pháp | Nhiệm vụ trong thế giới |
|---|---|---|---|---|
| Thời tiết và mùa | Ms. June, trạm thời tiết | 20 | It's + tính từ, What's the weather like? | Trả lời Jack (nhìn trời: sunny and windy), Rita (đọc bảng dự báo: rainy and cold), bà Sue (nhìn lá: autumn) |
| Sở thích và thể thao | Coach Rob, sân quần vợt | 19 | can/can't, like + V-ing | Hỏi ông Lee (bàn cờ), Pia (sân khấu), Ned (bờ sông) ai biết bơi, báo lại Rob: Ned can swim |
| Cơ thể và sức khoẻ | Nurse Amy, lều sơ cứu (chữ thập xanh, không dùng chữ thập đỏ) | 20 | What's the matter?, I have / he has, hurts | Hỏi anh Dan (ghế gần cầu), báo Amy: He has a headache, mang nước cho Dan |
| Động vật | Mr. Finn, cho vịt ăn bên sông | 18 | so sánh hơn -er than | Tìm thỏ (bụi cây cạnh thảm dã ngoại, bờ nam), sóc (cây lớn cạnh bàn cờ), rùa (đá giữa sông gần cầu); trả lời: The rabbit is faster than the turtle |
| Khám phá | 7 biển, 7 đồ vật | 14 | — | — |
| Thi thử | Mrs. Willow, văn phòng công viên | 10 câu, đạt 7 | — | Mở đường sang Vùng 5 (chưa dựng) |

Từ dọc đường (từ v0.4, `game/js/data_road.js`): mỗi vùng có `W.spots` = chỗ lấp lánh; đi ngang qua là học thêm 1 từ (chip góc phải, bấm để mở thẻ có câu ví dụ), từ vào Sổ từ, lưu trong `save.road`. Không bật khi đang có hội thoại hay bảng mở. Một từ chỉ học một lần dù gặp ở vùng khác. Giọng của từ và câu ví dụ được gom theo `W.spots` trong `world_<vùng>.js`.

Ngữ pháp (từ v0.3): mỗi chủ đề có `grammar` {title, vi, rule, ex, quiz}. Thẻ ngữ pháp hiện sau thẻ từ; luyện tập có thêm 1 câu điền chỗ trống; Sổ từ có nút "Ngữ pháp đã học". Vùng 1–2 đã được thêm ngữ pháp.

Đi lại: xe buýt ở cổng mỗi vùng, hoặc bấm vùng đã mở trên Bản đồ. Bản lưu v2 (tự chuyển từ v1): tiến trình chủ đề chung, thi và vị trí theo vùng.
Thêm vùng mới: `data_<vùng>.js` (META, NPCS, TOPICS, EXPLORE, TEST, FREE_TALK, AMBIENT, EXTRA_WORDS), `world_<vùng>.js` (W.found, W.sync, W.house nếu có nhà vào được), khai báo trong `REG` ở main.js, thêm vùng vào `tools/voice_lines.mjs` và giọng mới vào `tools/gen_voice.py`.

## Lệnh
- Chạy thử: `node tools/serve.mjs 8731` rồi mở http://127.0.0.1:8731/?dev (window.__mb).
- Giọng: `node tools/voice_lines.mjs > tools/voice_lines.json` rồi `python tools/gen_voice.py`.
- Ảnh: `python tools/slice.py`.
- Chụp kiểm tra: `OUT=<thư mục> node D:/Design/Game/tools/shots.mjs tools/dev/bot.mjs 844 390` (bot chơi trọn chủ đề Chào hỏi + làm bài thi). Vùng 2: `tools/dev/bot2.mjs` (xe buýt sang chợ, trọn 4 chủ đề, thi, tải lại, về Vùng 1); `tools/dev/shot_market.mjs` chụp nhanh. Vùng 3: `tools/dev/bot3.mjs` (xe buýt từ chợ sang trường, trọn 4 chủ đề, thẻ đồng hồ, ngữ pháp, thi, tải lại, về chợ). Vùng 4: `tools/dev/bot4.mjs` (xe buýt từ trường sang công viên, từ dọc đường, 8 góc chụp, trọn 4 chủ đề, thi, tải lại, về trường).
- Đăng: thư mục không gắn vào phiên, nên chép `game/` (trừ vendor) sang scratchpad rồi publish_files.

## Nhật ký
- 2026-12-22: v0.1 Vùng 1. Bot chơi trọn chủ đề Chào hỏi (học → luyện → 3 bước nhiệm vụ) và làm hết 10 câu thi không lỗi. Chưa thử nhận dạng giọng nói thật (máy kiểm tra không có micro) và chưa thử hội thoại Claude trên claude.ai.
- 2026-12-23: Duyệt 1 đồng ý. v0.2 Vùng 2 Sunny Market: 4 chủ đề, 80 từ và câu, quán cà phê vào được, 5 bộ ảnh mới (6 chân dung + 48 thẻ, Codex), 198 câu giọng mới (11 giọng), đổi vùng bằng xe buýt/bản đồ. Bot chơi trọn 4 chủ đề Vùng 2 + thi + tải lại + quay về Vùng 1 không lỗi; bot Vùng 1 vẫn chạy. Đăng lên artifact (đã công khai) và đẩy lên GitHub.
- 2026-12-23: Duyệt 2 đồng ý. v0.3 Vùng 3 Oak School: 4 chủ đề 78 từ và câu, lớp 1A vào được, tháp đồng hồ, sân bóng, cây sồi, vườn trường; 4 bộ ảnh mới (6 chân dung + 36 thẻ, Codex); 11 giọng mới. Thêm ngữ pháp cho cả 12 chủ đề (thẻ + câu điền), lộ trình từ vựng/ngữ pháp 15 vùng hiện trên Bản đồ, chấm giọng hiểu giờ dạng 10:30. Sửa lỗi bảng mở đè làm kẹt game. Bot Vùng 3 chơi trọn không lỗi; bot Vùng 1 và 2 vẫn chạy. Đăng artifact v0.3 và đẩy GitHub.
- 2026-12-23: Duyệt 3 đồng ý. v0.4 Vùng 4 Riverside Park: 4 chủ đề 77 từ và câu, sông + cầu gỗ + bến thuyền, trạm thời tiết có bảng dự báo đọc được, sân quần vợt, sân khấu, lều sơ cứu, dã ngoại và diều ở bờ nam; 7 bộ ảnh mới (6 chân dung + 72 thẻ, Codex; chữ thập đỏ trên hộp cứu thương đổi sang xanh). Thêm từ dọc đường (39 từ có ảnh và câu ví dụ) cho cả 4 vùng. 12 giọng mới. Bot Vùng 4 chơi trọn không lỗi; bot Vùng 1 và 3 vẫn chạy. Đăng artifact v0.4 và đẩy GitHub.
