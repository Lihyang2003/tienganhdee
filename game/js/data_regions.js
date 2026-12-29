// Lộ trình cả thế giới Maple Bay: 15 vùng, mỗi vùng 4 chủ đề + khám phá + thi thử.
// plan: mỗi chủ đề có t = tên, w = từ vựng chính, g = điểm ngữ pháp. built: vùng đã dựng.
export const LEVELS = [
  { id: 'A1', vi: 'Sơ cấp', en: 'Beginner' },
  { id: 'A2', vi: 'Sơ trung cấp', en: 'Elementary' },
  { id: 'B1', vi: 'Trung cấp', en: 'Intermediate' },
];

const T = (t, w, g) => ({ t, w, g });
export const REGIONS = [
  { n: 1, id: 'street', lv: 'A1', en: 'Maple Street', vi: 'Khu phố Cây Phong', built: true, color: '#e8743b', plan: [
    T('Chào hỏi', 'hello, good morning/evening, goodbye, thank you, nice to meet you', 'to be rút gọn: I’m, you’re; How are you? I’m fine.'),
    T('Giới thiệu bản thân', 'name, country, age, from, student, friend', 'I am / you are; câu hỏi What, Where, How old'),
    T('Gia đình', 'mother, father, sister, brother, grandparents, baby', 'he / she is; my / your; Do you have…? Yes, I do.'),
    T('Nhà cửa', 'kitchen, bedroom, bathroom, table, chair, bed, lamp', 'There is / There are; in, on, under, next to'),
  ] },
  { n: 2, id: 'market', lv: 'A1', en: 'Sunny Market', vi: 'Chợ Nắng', built: true, color: '#f2b233', plan: [
    T('Số đếm và giá tiền', 'số 1–100, dollar, coin, cheap, expensive', 'How much is…? / How much are…? It’s… / They’re…'),
    T('Hoa quả và rau', 'apple, banana, grapes, carrot, tomato, potato', 'like / don’t like; Do you like…?; số nhiều -s / -es'),
    T('Quần áo và màu sắc', 'T-shirt, dress, jeans, hat, shoes, red, blue, yellow', 'Tính từ đứng trước danh từ; She’s wearing… (hiện tại tiếp diễn)'),
    T('Gọi đồ ở quán cà phê', 'coffee, tea, juice, cake, sandwich, menu', 'I’d like… / Can I have…?; a cup of / a glass of / a piece of'),
  ] },
  { n: 3, id: 'school', lv: 'A1', en: 'Oak School', vi: 'Trường Cây Sồi', built: true, color: '#5b8def', plan: [
    T('Đồ dùng học tập', 'pen, pencil, ruler, eraser, notebook, schoolbag, scissors', 'this / these; It’s a… / They’re…; Can I borrow…?; câu mệnh lệnh'),
    T('Giờ và ngày trong tuần', 'o’clock, half past, quarter past, Monday–Sunday, weekend', 'What time is it?; at + giờ, on + thứ'),
    T('Một ngày của tôi', 'get up, have breakfast, go to school, do homework, go to bed', 'Hiện tại đơn; he / she thêm -s; always, usually, never'),
    T('Môn học', 'math, science, history, geography, art, music, P.E.', 'My favorite subject is…; because; easy / difficult'),
  ] },
  { n: 4, id: 'park', lv: 'A1', en: 'Riverside Park', vi: 'Công viên Bờ Sông', built: true, color: '#3fa34d', plan: [
    T('Thời tiết và mùa', 'sunny, rainy, windy, hot, cold, spring, summer, autumn, winter', 'It’s + tính từ; What’s the weather like?'),
    T('Sở thích và thể thao', 'swim, ride a bike, dance, play chess, tennis', 'can / can’t; like + V-ing'),
    T('Cơ thể và sức khoẻ', 'head, arm, leg, stomach, headache, tired', 'What’s the matter?; I have / he has a…; My… hurts'),
    T('Động vật', 'duck, rabbit, squirrel, bird, fish, big, small, fast', 'So sánh hơn: bigger than, faster than'),
  ] },
  { n: 5, id: 'downtown', lv: 'A1', built: true, en: 'Downtown', vi: 'Trung tâm thị trấn', color: '#8a63d2', plan: [
    T('Hỏi đường', 'turn left / right, go straight, corner, crossing, block', 'Câu mệnh lệnh; between, opposite, next to'),
    T('Phương tiện đi lại', 'bus, train, taxi, bike, on foot, ticket', 'by bus / on foot; How do you get to…?'),
    T('Cửa hàng và nơi chốn', 'bank, post office, pharmacy, bakery, cinema', 'Is there a… near here? There’s one on…'),
    T('Nghề nghiệp', 'doctor, driver, cook, police officer, nurse', 'a / an + nghề; He works in a…; hiện tại đơn ngôi thứ 3'),
  ] },
  { n: 6, id: 'harbor', lv: 'A1', built: true, en: 'Harbor Beach', vi: 'Bến cảng và bãi biển', color: '#1aa6b7', plan: [
    T('Đi du lịch', 'trip, suitcase, beach, boat, map, holiday', 'be going to (dự định)'),
    T('Khách sạn', 'room, key, reception, single, double, breakfast', 'Could I…? / Can you…? (đề nghị lịch sự)'),
    T('Nhà hàng', 'menu, starter, main course, dessert, bill', 'some / any; danh từ đếm được và không đếm được'),
    T('Sinh nhật và lễ hội', 'tháng trong năm, first–thirty-first, party, gift', 'Số thứ tự và ngày tháng; When is your birthday?'),
  ] },
  { n: 7, id: 'airport', lv: 'A2', built: true, en: 'Maple Bay Airport', vi: 'Sân bay Maple Bay', color: '#2f7fd0', plan: [
    T('Làm thủ tục bay', 'gate, passenger, weigh, baggage allowance, overweight', 'have to · don’t have to · mustn’t · bắt buộc, không cần và bị cấm'),
    T('Nghe loa thông báo', 'flight, departure, cancelled, last call, connecting flight', 'will + mệnh đề thời gian · when / before / as soon as + hiện tại đơn'),
    T('Qua hải quan', 'customs, purpose, nationality, declare, accommodation', 'Câu hỏi nhiều thì và câu hỏi lịch sự · Could you tell me where…?'),
    T('Thất lạc hành lý', 'lost, describe, found, left, go missing', 'Quá khứ tiếp diễn và quá khứ đơn · while / when'),
  ] },
  { n: 8, id: 'clinic', lv: 'A2', built: true, en: 'Green Cross Clinic', vi: 'Phòng khám Chữ Thập Xanh', color: '#2bb38a', plan: [
    T('Triệu chứng', 'symptom, hurt, pain, itchy, swollen', 'Hiện tại hoàn thành với for / since · so với quá khứ đơn với ago'),
    T('Đặt lịch hẹn', 'nurse, make an appointment, cancel, reschedule, fully booked', 'Lịch đã hẹn (am / is / are + V-ing) và quyết định ngay lúc nói (will)'),
    T('Mua thuốc', 'medicine, twice a day, before meals, after meals, dose', 'Lời khuyên: should / shouldn’t · If + hiện tại đơn, you should…'),
    T('Gọi cấp cứu', 'urgent, address, injured, breathe, stay calm', 'Báo tin vừa xảy ra: has just / already / yet + V3 · must / mustn’t'),
  ] },
  { n: 9, id: 'station', lv: 'A2', built: true, en: 'Central Station', vi: 'Ga trung tâm', color: '#c0563a', plan: [
    T('Mua vé tàu', 'fare, off-peak, season ticket, booking fee, non-refundable', 'Hỏi lịch sự: Could you tell me…? · I’d rather…'),
    T('Đọc lịch tàu', 'depart, change trains, direct, connection, running late', 'Hiện tại đơn cho lịch tàu · When / As soon as + hiện tại'),
    T('Tham quan thành phố', 'landmark, worth visiting, guided tour, breathtaking, crowded', 'So sánh nhất · one of the + -est · (not) as … as'),
    T('Kể chuyện đã qua', 'after that, while, luckily, unfortunately, eventually', 'Quá khứ tiếp diễn + quá khứ đơn · when / while'),
  ] },
  { n: 10, id: 'office', lv: 'A2', built: true, en: 'Office Tower', vi: 'Toà văn phòng', color: '#4a6fa5', plan: [
    T('Công việc hằng ngày', 'snowed under, responsible for, deal with, work from home, commute', 'Hiện tại đơn và tiếp diễn · việc tạm thời · động từ trạng thái'),
    T('Gọi điện thoại', 'caller, extension, take a message, put through, get through', 'Nhờ lịch sự: ask sb to… · Would you mind + V-ing? · I’ll…'),
    T('Viết email ngắn', 'subject line, Best regards, attached, forward, follow up', 'Hiện tại hoàn thành hay quá khứ đơn · just / already / yet'),
    T('Lịch họp', 'available, attend, client, push back, bring forward', 'Nói về tương lai: lịch hẹn (be + V-ing) · be going to · will'),
  ] },
  { n: 11, id: 'camp', lv: 'A2', built: true, en: 'Pine Mountain Camp', vi: 'Trại núi Thông', color: '#4f7d3a', plan: [
    T('Thiên nhiên', 'scenery, spectacular, altitude, wildlife, by far', 'So sánh nâng cao · much / a bit + -er · (not) as … as · the most … I’ve ever'),
    T('Cắm trại', 'campsite, put up, take down, run out of, supplies', 'too much / too many / (not) enough · a few / a little'),
    T('Kế hoạch tương lai', 'look forward to, as soon as, definitely, probably, in advance', 'Tương lai: hiện tại tiếp diễn, be going to, will, might · as soon as / when + hiện tại'),
    T('An toàn khi đi rừng', 'unless, emergency, dangerous, wander off, risk', 'mustn’t / don’t have to / should · If và unless (điều kiện loại 1)'),
  ] },
  { n: 12, id: 'uni', lv: 'B1', built: true, en: 'Bayview University', vi: 'Đại học Bayview', color: '#7a4fb0', plan: [
    T('Nghe giảng', 'pollinator, crop yield, decline, pesticide, habitat loss', 'Mệnh đề quan hệ · who / which / that / where / whose'),
    T('Nêu ý kiến', 'argue that, counterargument, convincing, drawback, single-use plastic', 'Lập luận · Although / Despite / whereas · It could be argued that…'),
    T('Làm việc nhóm', 'delegate, workload, contribute, meet a deadline, come up with', 'Đề xuất trang trọng · suggest + V-ing / suggest that… · It might be worth + V-ing'),
    T('Thuyết trình', 'outline, visual aids, eye contact, Q&A session, move on to', 'Hiện tại hoàn thành tiếp diễn · have been + V-ing · for / since'),
  ] },
  { n: 13, id: 'radio', lv: 'B1', built: true, en: 'Radio Maple', vi: 'Đài phát thanh Maple', color: '#d24d6b', plan: [
    T('Nghe tin tức', 'breaking news, eyewitness, spokesperson, local residents, disruption', 'Bị động nâng cao · has been closed · must be repaired · is said to'),
    T('Phỏng vấn', 'look back on, open up, turning point, admit, insist on', 'Tường thuật nâng cao · asked if / asked where · admit, warn, promise'),
    T('Quảng cáo', 'value for money, affordable, durable, persuade, target audience', 'So sánh nâng cao · far lighter · not as … as · the more …, the more …'),
    T('Làm podcast', 'nostalgic, anecdote, make a living, hardship, vivid memory', 'used to · would · be used to / get used to'),
  ] },
  { n: 14, id: 'museum', lv: 'B1', built: true, en: 'Lighthouse Museum', vi: 'Bảo tàng Hải Đăng', color: '#b8863b', plan: [
    T('Lịch sử thị trấn', 'heritage, archive, descendant, date back to, emigrate', 'Quá khứ hoàn thành (tiếp diễn) · had done / had been doing'),
    T('Nghệ thuật', 'masterpiece, brushstroke, depict, abstract, critic', 'Mệnh đề quan hệ không xác định · , who / , which / whose'),
    T('Kể lại sự kiện', 'capsize, distress signal, gale, stranded, put to sea', 'Kể chuyện nâng cao · by the time / as soon as / just as'),
    T('Làm hướng dẫn viên', 'itinerary, admission fee, self-guided, make your way, flash photography', 'where / when / in which · ngôn ngữ dẫn đoàn trang trọng'),
  ] },
  { n: 15, id: 'tech', lv: 'B1', built: true, en: 'Tech Valley', vi: 'Thung lũng Công nghệ', color: '#2a9df4', plan: [
    T('Công nghệ', 'storage space, screen time, user-friendly, keep up with, rely on', 'Hiện tại hoàn thành tiếp diễn và hiện tại hoàn thành đơn'),
    T('Mạng xã hội', 'misinformation, cyberbullying, scroll through, fact-check, online reputation', 'Câu điều kiện loại 3, câu điều kiện hỗn hợp · I wish + quá khứ'),
    T('Giải quyết vấn đề', 'glitch, troubleshoot, overheat, rule out, root cause', 'Phỏng đoán về quá khứ · must have / might have / can’t have + V3 · should have'),
    T('Phỏng vấn xin việc', 'shortlisted, track record, work under pressure, notice period, probation period', 'Câu hỏi gián tiếp và ngôn ngữ trang trọng khi phỏng vấn'),
  ] },
];
REGIONS.forEach(r => (r.topics = r.plan.map(p => p.t)));
