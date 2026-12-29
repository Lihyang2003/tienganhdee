# PROJECT_STATE — Maple Bay (Phiêu lưu học tiếng Anh)

> File điều phối trung tâm. Không xoá lịch sử; chỉ thêm hoặc đổi trạng thái.

- **Dự án:** game học tiếng Anh cho người Việt. Thế giới mở, góc nhìn thứ nhất (3D). Luyện nghe, đọc và nói. Mỗi vùng có nhiều chủ đề.
- **Ngày khởi tạo:** 2026-12-22.
- **Loại dự án:** Mới (Track A, theo nhịp game: dựng vùng → chủ dự án chơi duyệt).
- **Giai đoạn hiện tại:** bản 1.2 = đủ 15 vùng (A1 → B1+), đồ hoạ mới cho mọi vùng, chờ **Duyệt 7**.
- **Luật của chủ dự án (2026-12-23):** mỗi vùng ít nhất 50 từ mới ("mỗi vùng ít nhất 50 từ mới"). Vùng 6: 60 từ mới trong bài, 97 từ mới tính cả khám phá và dọc đường. Chỉ tính từ trong bài thì Vùng 1 (34), 3 (46), 5 (49) dưới 50; tính cả khám phá + dọc đường thì mọi vùng trên 50.
- **Cổng:** Duyệt 1 = bản 0.1 Vùng 1 → chủ dự án đồng ý (2026-12-23, "oke, làm tiếp vùng 2"). Duyệt 2 = bản 0.2 Vùng 2 → chủ dự án đồng ý (2026-12-23, "oke, làm tiếp vùng 3 Trường Cây Sồi"). Duyệt 3 = bản 0.3 Vùng 3 → chủ dự án đồng ý (2026-12-23, "oke, làm tiếp vùng 4 Công viên Bờ Sông", kèm yêu cầu từ dọc đường). Duyệt 4 = bản 0.4 Vùng 4 → chủ dự án đồng ý (2026-12-23, "oke, làm tiếp vùng 5 Trung tâm thị trấn"). Duyệt 5 = bản 0.5 Vùng 5 → chủ dự án đồng ý (2026-12-23, "oke, làm tiếp vùng 6 Bến cảng và bãi biển"). Duyệt 6 = bản 0.6 Vùng 6 → chủ dự án đồng ý (2026-12-23, "oke, làm tiếp vùng 7 Sân bay, cứ làm cho hết 15 vùng luôn, nhiều từ vựng mới nữa"). Duyệt 7 = bản 1.0 (Vùng 7–15 + đi tự do). Không tự duyệt.
- **Artifact (CÔNG KHAI, chủ dự án tự chia sẻ):** slug 8b18e253-8d6b-44be-a95a-e70be5abef3c · https://claude.ai/artifact/JBE8JmdSzgJxjwyCSQNAuR · v0.1 = 1797933364-b02e · v0.2 = 1797992731-4906 · v0.3 = 1797995743-14aa · v0.4 = 1797998446-32a4 · v0.5 = 1798001297-21b1 · v0.6 = 1798003251-b61c · v0.7 = 1798010484-0990 (79 file) · v0.8 = 1798012301-9003 (109 file) · v0.8.1 = 1798423812-be00 (đi tự do) · v0.9 = 1798424444-4e58 (Vùng 11, 119 file) · v1.0 = 1798435352-d607 (đủ 15 vùng, 159 file) · v1.1 = 1798523380-fd05 (nâng độ khó Vùng 7–15, nút cố định trong bảng nổi). publish_files một lần tối đa 64 MiB: đăng lại chỉ gửi file mới/đổi (mode patch). Đăng lại phải kèm shared_live public + artifact_title. Khai báo năng lực: speech, sample, ui (claims all). · v1.2 = 1798543189-33e5 (đồ hoạ mới, 161 file)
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
| Thi thử | Mrs. Willow, văn phòng công viên | 10 câu, đạt 7 | — | Mở đường sang Vùng 5 |

## Nội dung Vùng 5 · Downtown (A1)
Phố Main chạy đông–tây, cắt Park Road (x = -14) và Station Road (x = 20). Bờ bắc: ngân hàng, bưu điện, quảng trường (tượng, đài phun nước, bồ câu, toà thị chính), nhà ga có bảng giờ tàu đọc được và tàu chạy ra vào. Bờ nam: hiệu thuốc (chữ thập xanh), tiệm bánh, rạp phim, nhà hàng có bàn ngoài trời, siêu thị, khách sạn. Phía nam: bệnh viện đối diện thư viện, đồn cảnh sát đối diện bảo tàng. Đèn giao thông đổi màu, vạch sang đường, xe chạy trên phố dừng khi có người phía trước, bản đồ thị trấn vẽ đúng vị trí các toà nhà.
| Chủ đề | Nhân vật | Từ và câu | Ngữ pháp | Nhiệm vụ trong thế giới |
|---|---|---|---|---|
| Hỏi đường | Officer Kim, góc Main / Park Road | 19 | câu mệnh lệnh; between, opposite, next to | Tìm túi của Otto (sau tượng), mang trả; chỉ Otto: khách sạn đối diện nhà ga, bưu điện cạnh ngân hàng |
| Phương tiện | Mr. Ray, quầy vé nhà ga | 19 | by bus / on foot, How do you get to…? | Hỏi Bea (trước hiệu thuốc), Tony (taxi), Nell (đài phun nước); báo Ray: She goes by bike |
| Cửa hàng và nơi chốn | Ms. Grace, quầy thông tin | 19 | Is there a…? There's one on… | Trả lời bà Lin (có hiệu thuốc trên phố Main), Jim (không có sở thú, có bảo tàng); gửi thư ở hòm thư bưu điện |
| Nghề nghiệp | Chef Leon, nhà hàng | 19 | a/an + nghề, He works in a… | Mang cơm cho bác sĩ Moore (bệnh viện) và chú Pete (bưu điện); trả lời Leon: She's a doctor. She works in the hospital |
| Khám phá | 7 biển, 7 đồ vật | 14 | — | — |
| Thi thử | Mayor Hart, toà thị chính | 10 câu, đạt 7 | — | Mở đường sang Vùng 6 |

## Nội dung Vùng 6 · Harbor Beach (A1)
Đường ven biển (z -3) và lối đi ván gỗ, bãi cát tới mép nước; cầu tàu dài ra hải đăng có đèn quay. Bờ bắc: khách sạn Sea View (ban công, quầy lễ tân ngoài trời, bể bơi), nhà hàng The Blue Fish (bàn ngoài trời, bảng thực đơn), tiệm quà lưu niệm, văn phòng cảng. Bãi biển: ô dù, lâu đài cát, tháp cứu hộ, đá có sao biển, cua bò, sân khấu lễ hội với bàn tiệc + bảng lịch 12 tháng chạm được. Biển: thuyền buồm, phà, mòng biển, đảo Gull ngoài khơi.
| Chủ đề | Nhân vật | Từ và câu | Ngữ pháp | Nhiệm vụ trong thế giới |
|---|---|---|---|---|
| Du lịch | Marina, quầy du lịch đầu cầu tàu | 15 | be going to | Hỏi Mo (ô dù) và Hana (cuối cầu tàu); báo Marina: She's going to take photos of the lighthouse |
| Khách sạn | Basil, lễ tân | 15 | Could I…? / Can you…? | Trả lời Gus (phòng đơn), mang khăn tắm cho Cleo ở bể bơi, trả lời giờ ăn sáng |
| Gọi món | Rosa, nhà hàng | 16 | some / any | Trả lời Raj (không còn khoai chiên), Tess (có súp cá), mang hoá đơn |
| Tiệc và ngày tháng | Poppy, sân khấu lễ hội | 15 + 12 tháng | ngày thứ tự (the eleventh of August) | Tìm quà, hỏi bà Dot, trả lời Eli và Poppy về ngày |
| Khám phá | 7 biển, 7 đồ vật | 14 | — | — |
| Thi thử | Captain Reed, văn phòng cảng | 10 câu, đạt 7 | — | Mở đường sang Vùng 7 Sân bay (chưa dựng) |

12 từ dọc đường mới (road4: seagull, seashell, sandcastle, crab, wave, starfish, anchor, palm tree, deck chair, surfboard, bucket and spade, lighthouse), 18 chỗ lấp lánh. 15 giọng mới.

## Nội dung Vùng 7 · Maple Bay Airport (A2)
Sảnh kính lớn. Phía tây: quầy check-in, cân hành lý, cổng an ninh + máy soi, thang cuốn. Giữa: bảng giờ bay treo cao, quầy thông tin, ghế chờ, quầy cà phê, băng chuyền đi bộ. Phía đông: quầy hộ chiếu, chó hải quan, bàn tờ khai, băng chuyền hành lý, văn phòng hành lý thất lạc. Phía nam: cổng 1/2/4/6, sân đỗ có máy bay, ống lồng, máy bay lăn và cất cánh, tháp điều khiển, ống gió, trực thăng, xe xăng. Phía bắc: đường + xe buýt về Harbor Beach.
| Chủ đề | Nhân vật | Từ và câu | Ngữ pháp | Nhiệm vụ trong thế giới |
|---|---|---|---|---|
| Check-in | Sofia, quầy check-in | 24 | have to | Trả lời Luis, tìm hộ chiếu trên cân, đến cổng an ninh trả lời Ito |
| Thông báo | Alma, quầy thông tin | 25 | will | Nghe thông báo (không hiện chữ) rồi trả lời Koa và Wren (đang ngủ) |
| Hải quan | Grant, quầy hộ chiếu | 25 | câu hỏi Yes/No và Wh- | Trả lời Grant 2 lần, lấy tờ khai, trả lời Omar |
| Hành lý thất lạc | Mabel, văn phòng hành lý | 24 | quá khứ đơn | Tìm túi xanh ở băng chuyền, trả lời Paco và Mabel |
| Khám phá | 14 biển và đồ vật | 14 | — | — |
| Thi thử | Iris, cửa ra máy bay số 1 | 10 câu, đạt 7 | — | Mở đường sang Vùng 8 Green Cross Clinic |

12 từ dọc đường mới (road5: control tower, windsock, helicopter, fuel truck, escalator, vending machine, baggage cart, car park, moving walkway, jet engine, wing, traffic cone), 17 chỗ lấp lánh. 14 giọng mới.

## Vùng 8–15 (A2–B1, làm bằng agent, Claude ghép và kiểm tra)
| Vùng | Chủ đề (ngữ pháp) | Thi thử |
|---|---|---|
| 8 Green Cross Clinic | cl_symptoms triệu chứng (It hurts, for/since) · cl_booking đặt lịch (hiện tại tiếp diễn cho lịch hẹn) · cl_pharmacy hiệu thuốc (should, How often) · cl_emergency cấp cứu (must/mustn't, quá khứ tiếp diễn + when) | Dr. Vogel, khu vườn |
| 9 Central Station | st_tickets mua vé (I'd like, giờ 24h) · st_times giờ tàu (hiện tại đơn cho lịch trình) · st_city tham quan (so sánh nhất) · st_story kể chuyện (quá khứ đơn + first/then/finally) | Mrs. Okafor, trưởng ga |
| 10 Office Tower | of_work công việc (hiện tại đơn và tiếp diễn) · of_phone điện thoại (Could you, I'll) · of_email email (hiện tại hoàn thành just/already/yet) · of_meeting lịch họp (will và be going to) | Ms. Okafor, phòng giám đốc |
| 11 Pine Mountain Camp | ca_nature thiên nhiên (so sánh hơn, nhất) · ca_camping cắm trại (much/many/a lot of) · ca_plans kế hoạch (be going to/will/might) · ca_safety an toàn trong rừng (must/mustn't, câu điều kiện loại 1) | Chief Ranger Oren, chỗ ngắm thác nước |
| 12 Bayview University (B1) | un_lecture nghe giảng (however/therefore/for example) · un_opinion nêu ý kiến (In my opinion, I agree because) · un_team làm việc nhóm (Why don't we, How about + V-ing) · un_present thuyết trình (hiện tại hoàn thành và quá khứ đơn) | thi ở giảng đường |
| 13 Radio Maple (B1) | ra_news tin tức (bị động) · ra_interview phỏng vấn (câu tường thuật) · ra_advert quảng cáo (so sánh) · ra_podcast podcast (used to, quá khứ tiếp diễn) | Kwame, phòng giám đốc |
| 14 Lighthouse Museum (B1) | mu_history lịch sử (quá khứ hoàn thành, bị động quá khứ) · mu_art nghệ thuật (mệnh đề quan hệ who/which/that) · mu_storm kể lại sự kiện (phối thì quá khứ) · mu_tour hướng dẫn viên (where, lời mời, chỉ đường) | Lund, cửa hải đăng cũ |
| 15 Tech Valley (B1) | te_tech công nghệ (hiện tại hoàn thành for/since) · te_social mạng xã hội (điều kiện loại 0, 1) · te_fix giải quyết vấn đề (điều kiện loại 2, must be/might be) · te_job phỏng vấn xin việc (câu hỏi gián tiếp) | Mateo, kết thúc cả 15 vùng |

Mỗi vùng có 70–90 từ mới (đếm bằng `node tools/dev/dupes.mjs`), 14–15 khám phá, 12 từ dọc đường (Vùng 10 còn 11, bike rack dùng chung với Vùng 9), 13–15 giọng mới.

Ghép vùng do agent làm: `node tools/dev/merge_region.mjs <id> <số> "<tên>"` (đọc tools/reg/<id>.json, sửa main.js, data_regions.js, data_road.js, gen_voice.py, voice_lines.mjs, botR.mjs), rồi `node tools/dev/dupes.mjs` dò từ trùng giữa các vùng, slice, giọng, botR.

Ảnh atlas (từ v0.7): artifact giới hạn 512 file, nên `tools/slice.py` gộp mỗi bộ ảnh thành một tấm lưới `game/img/s/<bộ>.webp` và ghi `game/js/atlas.js` (số cột, số hàng). `ui.js` (imgStyle/imgBg) cắt ô bằng CSS background. Bộ ảnh của vùng mới khai trong `tools/reg/<vùng>.json` (khóa `sheets`); tên kết thúc bằng `portraits` hoặc `_por` được cắt kiểu chân dung.

Từ dọc đường (từ v0.4, `game/js/data_road.js`): mỗi vùng có `W.spots` = chỗ lấp lánh; đi ngang qua là học thêm 1 từ (chip góc phải, bấm để mở thẻ có câu ví dụ), từ vào Sổ từ, lưu trong `save.road`. Không bật khi đang có hội thoại hay bảng mở. Một từ chỉ học một lần dù gặp ở vùng khác. Giọng của từ và câu ví dụ được gom theo `W.spots` trong `world_<vùng>.js`.

Ngữ pháp (từ v0.3): mỗi chủ đề có `grammar` {title, vi, rule, ex, quiz}. Thẻ ngữ pháp hiện sau thẻ từ; luyện tập có thêm 1 câu điền chỗ trống; Sổ từ có nút "Ngữ pháp đã học". Vùng 1–2 đã được thêm ngữ pháp.

Đi lại (từ v0.8.1, chủ dự án 2026-12-28 "muốn đi mấy vùng cho nó sướng"): mọi vùng đã dựng mở ngay từ đầu, không cần đỗ thi vùng trước. Xe buýt ở cổng đi thẳng sang vùng kề bên hoặc mở Bản đồ để chọn vùng bất kỳ. Bản đồ đánh dấu ✓ vùng đã đỗ thi và nhắc "nên học xong vùng trước" nếu vùng trước chưa đỗ. Thi thử giờ chỉ là dấu hoàn thành vùng. Bản lưu v2 (tự chuyển từ v1): tiến trình chủ đề chung, thi và vị trí theo vùng.
Thêm vùng mới: `data_<vùng>.js` (META, NPCS, TOPICS, EXPLORE, TEST, FREE_TALK, AMBIENT, EXTRA_WORDS), `world_<vùng>.js` (W.found, W.sync, W.house nếu có nhà vào được), khai báo trong `REG` ở main.js, thêm vùng vào `tools/voice_lines.mjs` và giọng mới vào `tools/gen_voice.py`.

## Lệnh
- Chạy thử: `node tools/serve.mjs 8731` rồi mở http://127.0.0.1:8731/?dev (window.__mb).
- Giọng: `node tools/voice_lines.mjs > tools/voice_lines.json` rồi `python tools/gen_voice.py`.
- Ảnh: `python tools/slice.py`.
- Chụp kiểm tra: `OUT=<thư mục> node D:/Design/Game/tools/shots.mjs tools/dev/bot.mjs 844 390` (bot chơi trọn chủ đề Chào hỏi + làm bài thi). Vùng 2: `tools/dev/bot2.mjs` (xe buýt sang chợ, trọn 4 chủ đề, thi, tải lại, về Vùng 1); `tools/dev/shot_market.mjs` chụp nhanh. Vùng 3: `tools/dev/bot3.mjs` (xe buýt từ chợ sang trường, trọn 4 chủ đề, thẻ đồng hồ, ngữ pháp, thi, tải lại, về chợ). Vùng 4: `tools/dev/bot4.mjs` (xe buýt từ trường sang công viên, từ dọc đường, 8 góc chụp, trọn 4 chủ đề, thi, tải lại, về trường). Vùng 5: `tools/dev/bot5.mjs` (xe buýt từ công viên sang Downtown, 10 góc chụp, từ dọc đường, bản đồ, bảng giờ tàu, trọn 4 chủ đề, thi chọn đúng đáp án theo dữ liệu, tải lại, về công viên). Vùng 6: `tools/dev/bot6.mjs` (xe buýt từ Downtown sang bến cảng, 11 góc chụp, từ dọc đường, áp phích, lịch tháng, trọn 4 chủ đề, thi chọn đúng, tải lại, về Downtown). Các bot cũ chọn đáp án thi lần lượt nên điểm thi ngẫu nhiên, trượt là bình thường.
- Đồ hoạ (từ v1.2): `game/js/gfx.js` (gộp hình, cỏ, ánh sáng theo giờ, hậu kỳ, tự hạ độ nét) và `game/js/gfx_core.js` (vật liệu, trời, gió); vùng mới dùng hàm trong `build.js` là tự có đồ hoạ mới. Chụp và đo: `REGIONS=park,uni GFX=high|mid|low TOD=day|sunset|night NPC=1 OUT=<thư mục> node D:/Design/Game/tools/shots.mjs tools/dev/gfx.mjs 844 390`. Kiểm nút cài đặt và tự hạ độ nét: `tools/dev/gfxset.mjs`. Kiểm mọi người và vật còn chạm được: `REGIONS=... tools/dev/tap.mjs`. Kiểm cú pháp: `node --input-type=module --check < file` (lệnh `node --check` thường bỏ sót lỗi).
- Bot chung cho vùng mới: `REGION=<vùng> PREV=<vùng trước> OUT=<thư mục> node D:/Design/Game/tools/shots.mjs tools/dev/botR.mjs 844 390` (tạo bản lưu đã xong các vùng trước, xe buýt sang, chụp các góc trong LOOKS, mở khám phá, chơi trọn mọi chủ đề theo dữ liệu, thẻ từ, thi chọn đúng, tải lại, xe buýt về). Chụp nhanh: `REGION=<vùng> LOOKS='[["tên",x,z,yaw,pitch]]' CARD='{...}' TALK=<npc> OUT=<thư mục> node D:/Design/Game/tools/shots.mjs tools/dev/peek.mjs 844 390`.
- Đăng: thư mục không gắn vào phiên, nên chép `game/` (trừ vendor) sang scratchpad rồi publish_files.

## Nhật ký
- 2026-12-22: v0.1 Vùng 1. Bot chơi trọn chủ đề Chào hỏi (học → luyện → 3 bước nhiệm vụ) và làm hết 10 câu thi không lỗi. Chưa thử nhận dạng giọng nói thật (máy kiểm tra không có micro) và chưa thử hội thoại Claude trên claude.ai.
- 2026-12-23: Duyệt 1 đồng ý. v0.2 Vùng 2 Sunny Market: 4 chủ đề, 80 từ và câu, quán cà phê vào được, 5 bộ ảnh mới (6 chân dung + 48 thẻ, Codex), 198 câu giọng mới (11 giọng), đổi vùng bằng xe buýt/bản đồ. Bot chơi trọn 4 chủ đề Vùng 2 + thi + tải lại + quay về Vùng 1 không lỗi; bot Vùng 1 vẫn chạy. Đăng lên artifact (đã công khai) và đẩy lên GitHub.
- 2026-12-23: Duyệt 2 đồng ý. v0.3 Vùng 3 Oak School: 4 chủ đề 78 từ và câu, lớp 1A vào được, tháp đồng hồ, sân bóng, cây sồi, vườn trường; 4 bộ ảnh mới (6 chân dung + 36 thẻ, Codex); 11 giọng mới. Thêm ngữ pháp cho cả 12 chủ đề (thẻ + câu điền), lộ trình từ vựng/ngữ pháp 15 vùng hiện trên Bản đồ, chấm giọng hiểu giờ dạng 10:30. Sửa lỗi bảng mở đè làm kẹt game. Bot Vùng 3 chơi trọn không lỗi; bot Vùng 1 và 2 vẫn chạy. Đăng artifact v0.3 và đẩy GitHub.
- 2026-12-23: Duyệt 3 đồng ý. v0.4 Vùng 4 Riverside Park: 4 chủ đề 77 từ và câu, sông + cầu gỗ + bến thuyền, trạm thời tiết có bảng dự báo đọc được, sân quần vợt, sân khấu, lều sơ cứu, dã ngoại và diều ở bờ nam; 7 bộ ảnh mới (6 chân dung + 72 thẻ, Codex; chữ thập đỏ trên hộp cứu thương đổi sang xanh). Thêm từ dọc đường (39 từ có ảnh và câu ví dụ) cho cả 4 vùng. 12 giọng mới. Bot Vùng 4 chơi trọn không lỗi; bot Vùng 1 và 3 vẫn chạy. Đăng artifact v0.4 và đẩy GitHub.
- 2026-12-23: Duyệt 4 đồng ý. v0.5 Vùng 5 Downtown: 4 chủ đề 76 từ và câu, 10 toà nhà có biển tên chạm được, quảng trường + toà thị chính, nhà ga + tàu, bảng giờ tàu, bản đồ thị trấn, đèn giao thông, xe chạy dừng khi có người; 6 bộ ảnh mới (6 chân dung + 60 thẻ, Codex, đã soát không có chữ thập đỏ); 17 từ dọc đường mới (19 chỗ lấp lánh); 14 giọng mới. Bot Vùng 5 chơi trọn và thi đạt, tải lại giữ đúng, console sạch; bot Vùng 1 và 4 vẫn chạy. Đăng artifact v0.5 và đẩy GitHub.
- 2026-12-23: Duyệt 5 đồng ý. v0.6 Vùng 6 Harbor Beach: 4 chủ đề, 60 từ mới trong bài (97 tính cả khám phá + dọc đường), khách sạn + bể bơi, nhà hàng, cầu tàu + hải đăng, sân khấu lễ hội + bảng 12 tháng; 6 bộ ảnh mới (6 chân dung + 60 thẻ, Codex, đã soát không chữ, không chữ thập đỏ); 12 từ dọc đường mới; 15 giọng mới (292 câu). Chủ dự án đặt luật mỗi vùng ít nhất 50 từ mới. Bot Vùng 6 chơi trọn và thi đạt, tải lại giữ đúng, console sạch; bot Vùng 5 vẫn chạy. Đăng artifact v0.6 và đẩy GitHub.
- 2026-12-23: Duyệt 6 đồng ý, chủ dự án bảo làm hết 15 vùng. v0.7 Vùng 7 Maple Bay Airport (A2): 4 chủ đề 98 từ và câu, sảnh kính, check-in, an ninh, hải quan, băng chuyền hành lý, sân đỗ có máy bay cất cánh; 6 bộ ảnh mới (6 chân dung + 48 thẻ + 12 từ dọc đường, Codex, đã soát); 14 giọng mới. Đổi ảnh sang atlas (384 → 79 file trên artifact). Thêm bot chung botR và peek. Bot Vùng 7 chơi trọn, thi đạt 7/7 câu chọn, tải lại giữ đúng, console sạch. Đăng artifact v0.7 và đẩy GitHub. Vùng 8–15 giao cho 8 agent chạy nền (chủ dự án cho phép dùng nhiều agent); ảnh Codex hỏng thì dùng Figma AI.
- 2026-12-23: v0.8 Vùng 8 Clinic, 9 Central Station, 10 Office Tower, mỗi vùng do một agent làm (ảnh Codex), Claude ghép, dò trùng từ, tạo giọng, chạy botR: cả 3 vùng chơi trọn 4 chủ đề, thi đạt, tải lại giữ đúng, console sạch. Đăng artifact v0.8 và đẩy GitHub. Chủ dự án bảo dừng ở Vùng 10; Vùng 11–15 đã làm xong phần agent nhưng giữ lại trong máy. Agent Vùng 12 dùng Figma AI (file Thornkeep art) cho 1 bảng ảnh vì Codex hết lượt.
- 2026-12-28: v0.8.1 đi tự do: bỏ khoá vùng, xe buýt có nút mở Bản đồ, Bản đồ có dấu ✓ và gợi ý thứ tự. Bot freego.mjs (bản lưu mới đi thẳng Vùng 1 → 10 → 6, tải lại giữ đúng, console sạch). Đăng artifact và đẩy GitHub.
- 2026-12-28: chủ dự án bảo làm tiếp Vùng 11. v0.9 Vùng 11 Pine Mountain Camp (agent làm sẵn từ 12-23): ghép, 86 từ mới, 14 giọng mới, botR chơi trọn 4 chủ đề, thi đạt, tải lại giữ đúng, console sạch. Đăng artifact và đẩy GitHub.
- 2026-12-28: chủ dự án bảo làm hết các vùng. v1.0 ghép Vùng 12 Bayview University, 13 Radio Maple, 14 Lighthouse Museum, 15 Tech Valley (agent làm sẵn từ 12-23); sửa trần tối ở Radio; 4 vùng botR chơi trọn, thi đạt, tải lại giữ đúng, console sạch; giọng đủ 4219 câu. Tổng 1215 mục từ mới cho 15 vùng. Đăng artifact và đẩy GitHub.
- 2026-12-29: chủ dự án chê từ vựng, ngữ pháp và câu ở các vùng sau còn quá dễ, và muốn nút bấm cùng nút đóng trong bảng nổi luôn cố định. v1.1 (commit 212d895): 7 agent viết lại nội dung Vùng 7–11 lên A2+ (câu khoảng 11–13 từ) và Vùng 12–15 lên B1/B1+ (câu khoảng 15–17 từ, cụm từ B1, ngữ pháp nâng cao); mỗi thẻ ngữ pháp có 5 ví dụ và 6 câu đố; bài đọc trong thi thử dài 60–130 từ. Nói chuyện tự do với Claude theo cấp vùng (A1/A2/B1, Vùng 14–15 là B1+). Nút × dính trên cùng, nút chính dính dưới đáy (style.css), hộp trả lời gọn hơn khi câu dài. Nhãn ngữ pháp trên bản đồ lấy theo dữ liệu mới. Tổng 1259 mục từ mới, 4559 câu giọng. Bài kiểm tra bảng nổi: tools/dev/popup.mjs. Đăng artifact 3 lần (mỗi lần tối đa 64 MiB) và đẩy GitHub. Chờ Duyệt 7.
- 2026-12-29: chủ dự án hỏi dùng three.js làm xịn hơn và bảo làm. v1.2 nâng đồ hoạ cho cả 15 vùng: cỏ và lá động theo gió, cây tán lá, trời có mây, nước phản chiếu, núi mới, người có mặt và khớp tay chân, xe bo tròn, vòng ngày – hoàng hôn – đêm có đèn đường và cửa sổ sáng, bóng mềm, quầng sáng, tia nắng. Cài đặt có thêm Đồ hoạ (Tự động/Cao/Vừa/Thấp, tự hạ khi máy yếu) và Thời gian trong game. Gộp hình: khoảng 2400–3200 lệnh vẽ còn khoảng 670–1030 mỗi khung ở góc xuất phát. Đo trên GT 710: 844×390 mức Cao 37–60 khung/giây, Vừa và Thấp 60; 1600×900 mức Cao 17–22, Vừa 29, Thấp 32, chế độ Tự động (mức Vừa, hạ độ nét) khoảng 45. Bot chơi đủ 4 chủ đề ở Vùng 2–15 và chủ đề Chào hỏi ở Vùng 1, console sạch; popup, đi tự do, nút cài đặt đạt; kiểm chạm 15 vùng: 2 vật không trúng tia thử (of_q_badge bot vẫn nhặt được, te_x_turbine chưa thử tay). Chưa thử trên điện thoại thật. Đăng artifact và đẩy GitHub.
