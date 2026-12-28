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
    T('Làm thủ tục bay', 'passport, boarding pass, seat, luggage, gate', 'have to / don’t have to'),
    T('Nghe loa thông báo', 'flight, delay, boarding, departure, arrival', 'will (thông báo, lịch trình); nghe số và giờ'),
    T('Qua hải quan', 'customs, declare, visitor, purpose, stay', 'Câu hỏi Yes/No và Wh- ở nhiều thì'),
    T('Thất lạc hành lý', 'bag, lost, describe, wheels, zip, size', 'Quá khứ đơn (động từ có quy tắc và bất quy tắc)'),
  ] },
  { n: 8, id: 'clinic', lv: 'A2', built: true, en: 'Green Cross Clinic', vi: 'Phòng khám Chữ Thập Xanh', color: '#2bb38a', plan: [
    T('Triệu chứng', 'fever, cough, sore throat, hurt, dizzy', 'It hurts / I feel…; How long…?'),
    T('Đặt lịch hẹn', 'appointment, available, morning, cancel', 'Hiện tại tiếp diễn cho lịch đã hẹn'),
    T('Mua thuốc', 'medicine, tablet, twice a day, before meals', 'should / shouldn’t; How often…?'),
    T('Gọi cấp cứu', 'emergency, ambulance, accident, address', 'must; quá khứ tiếp diễn: I was walking when…'),
  ] },
  { n: 9, id: 'station', lv: 'A2', built: true, en: 'Central Station', vi: 'Ga trung tâm', color: '#c0563a', plan: [
    T('Mua vé tàu', 'single, return, platform, timetable, fare', 'I’d like… / Could I…?; giờ 24 tiếng'),
    T('Đọc lịch tàu', 'depart, arrive, change trains, direct', 'Hiện tại đơn cho lịch trình'),
    T('Tham quan thành phố', 'tower, bridge, square, famous, old', 'So sánh nhất: the tallest, the most famous'),
    T('Kể chuyện đã qua', 'yesterday, last week, first, then, finally', 'Quá khứ đơn + từ nối thứ tự'),
  ] },
  { n: 10, id: 'office', lv: 'A2', built: true, en: 'Office Tower', vi: 'Toà văn phòng', color: '#4a6fa5', plan: [
    T('Công việc hằng ngày', 'meeting, report, colleague, deadline', 'Hiện tại đơn và hiện tại tiếp diễn'),
    T('Gọi điện thoại', 'call back, message, hold on, speak to', 'Could you…?; will cho lời đề nghị: I’ll tell him.'),
    T('Viết email ngắn', 'Dear…, attached, best regards, reply', 'Hiện tại hoàn thành cơ bản: I have sent…'),
    T('Lịch họp', 'schedule, agenda, postpone, available', 'will và be going to'),
  ] },
  { n: 11, id: 'camp', lv: 'A2', built: true, en: 'Pine Mountain Camp', vi: 'Trại núi Thông', color: '#4f7d3a', plan: [
    T('Thiên nhiên', 'mountain, lake, forest, river, view', 'So sánh hơn và so sánh nhất'),
    T('Cắm trại', 'tent, sleeping bag, torch, firewood', 'much / many / a lot of'),
    T('Kế hoạch tương lai', 'plan, hope, maybe, next year', 'will, might, be going to'),
    T('An toàn khi đi rừng', 'danger, careful, map, lost, signal', 'must / mustn’t; câu điều kiện loại 1'),
  ] },
  { n: 12, id: 'uni', lv: 'B1', built: true, en: 'Bayview University', vi: 'Đại học Bayview', color: '#7a4fb0', plan: [
    T('Nghe giảng', 'lecture, notes, topic, main idea, example', 'Từ nối: however, therefore, for example'),
    T('Nêu ý kiến', 'opinion, agree, disagree, point, reason', 'In my opinion…; I agree because…'),
    T('Làm việc nhóm', 'task, role, suggest, share', 'Why don’t we…? / How about + V-ing?'),
    T('Thuyết trình', 'slide, introduce, conclude, question', 'Hiện tại hoàn thành và quá khứ đơn'),
  ] },
  { n: 13, id: 'radio', lv: 'B1', built: true, en: 'Radio Maple', vi: 'Đài phát thanh Maple', color: '#d24d6b', plan: [
    T('Nghe tin tức', 'news, report, weather, traffic, local', 'Câu bị động: was built, is expected'),
    T('Phỏng vấn', 'guest, question, answer, experience', 'Câu tường thuật: She said that…'),
    T('Quảng cáo', 'offer, discount, best, new, limited', 'So sánh và tính từ thuyết phục'),
    T('Làm podcast', 'episode, story, listener, record', 'used to; các thì quá khứ khi kể chuyện'),
  ] },
  { n: 14, id: 'museum', lv: 'B1', built: true, en: 'Lighthouse Museum', vi: 'Bảo tàng Hải Đăng', color: '#b8863b', plan: [
    T('Lịch sử thị trấn', 'century, founder, ship, lighthouse', 'Quá khứ hoàn thành; bị động quá khứ'),
    T('Nghệ thuật', 'painting, artist, colorful, modern, portrait', 'Mệnh đề quan hệ who / which / that'),
    T('Kể lại sự kiện', 'storm, rescue, suddenly, afterwards', 'Kết hợp các thì khi kể chuyện'),
    T('Làm hướng dẫn viên', 'tour, visitors, on your left, famous for', 'Mệnh đề quan hệ where; lời mời và chỉ dẫn'),
  ] },
  { n: 15, id: 'tech', lv: 'B1', built: true, en: 'Tech Valley', vi: 'Thung lũng Công nghệ', color: '#2a9df4', plan: [
    T('Công nghệ', 'app, device, update, battery, online', 'Hiện tại hoàn thành với for / since'),
    T('Mạng xã hội', 'post, share, follower, privacy, comment', 'Câu điều kiện loại 0 và 1'),
    T('Giải quyết vấn đề', 'problem, solution, try, fix, restart', 'Câu điều kiện loại 2; must be / might be (phỏng đoán)'),
    T('Phỏng vấn xin việc', 'experience, skill, strength, team', 'Câu hỏi gián tiếp: Could you tell me…?'),
  ] },
];
REGIONS.forEach(r => (r.topics = r.plan.map(p => p.t)));
