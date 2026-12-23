// Vùng 1 · Maple Street (Khu phố Cây Phong) · A1
// Mỗi câu tiếng Anh đều có nghĩa tiếng Việt (vi). who = ai đọc (giọng thu sẵn).
// img = 'bộ:ô' (ảnh thẻ cắt từ bộ ảnh, đánh số từ 0 theo thứ tự đọc).

export const META = {
  id: 'street', n: 1, en: 'Maple Street', vi: 'Khu phố Cây Phong',
  mayor: 'green', testPlace: 'nhà văn hoá', testPlaceEn: 'the Community Center',
  startHint: 'Đi tới bà Rose có dấu ! trong vườn hoa',
  title: 'Thi thử Vùng 1',
};

export const NPCS = {
  rose:  { name: 'Mrs. Rose',  vi: 'Bà Rose',      role: 'Hàng xóm, nhà hồng', portrait: 0 },
  leo:   { name: 'Leo',        vi: 'Leo',          role: 'Cậu bé chơi bóng rổ', portrait: 1 },
  emma:  { name: 'Emma',       vi: 'Emma',         role: 'Cô bé nhà xanh', portrait: 2 },
  patel: { name: 'Mr. Patel',  vi: 'Ông Patel',    role: 'Chủ nhà cho thuê', portrait: 3 },
  green: { name: 'Ms. Green',  vi: 'Bà Green',     role: 'Thị trưởng', portrait: 4 },
  sam:   { name: 'Sam',        vi: 'Sam',          role: 'Anh trai của Emma', portrait: 5 },
  bell:  { name: 'Mr. Bell',   vi: 'Chú Bell',     role: 'Người đưa thư' },
  lopez: { name: 'Ms. Lopez',  vi: 'Cô Lopez',     role: 'Hàng xóm mới' },
  jones: { name: 'Mr. Jones',  vi: 'Ông Jones',    role: 'Ông cụ đọc báo' },
};

export const TOPICS = [
  {
    id: 'greet', npc: 'rose', en: 'Greetings', vi: 'Chào hỏi', place: 'Vườn hoa nhà bà Rose',
    intro: [
      { who: 'rose', en: 'Oh, hello! You are new here, right?', vi: 'Ồ, xin chào! Cháu mới đến đây phải không?' },
      { who: 'rose', en: 'Welcome to Maple Street. I am Mrs. Rose.', vi: 'Chào mừng đến phố Maple. Bà là bà Rose.' },
      { who: 'rose', en: 'First, let me teach you how to say hello.', vi: 'Trước tiên, để bà dạy cháu cách chào hỏi nhé.' },
    ],
    items: [
      { en: 'hello', vi: 'xin chào', img: 'street:4' },
      { en: 'hi', vi: 'chào (thân mật)' },
      { en: 'good morning', vi: 'chào buổi sáng', img: 'street:0' },
      { en: 'good afternoon', vi: 'chào buổi chiều', img: 'street:1' },
      { en: 'good evening', vi: 'chào buổi tối', img: 'street:2' },
      { en: 'good night', vi: 'chúc ngủ ngon', img: 'street:3', note: 'Chỉ dùng khi chia tay buổi tối hoặc đi ngủ, không dùng để chào khi gặp.' },
      { en: 'goodbye', vi: 'tạm biệt', img: 'street:5' },
      { en: 'How are you?', vi: 'Bạn có khoẻ không?' },
      { en: "I'm fine, thank you.", vi: 'Tôi khoẻ, cảm ơn.' },
      { en: 'And you?', vi: 'Còn bạn thì sao?' },
      { en: 'Nice to meet you.', vi: 'Rất vui được gặp bạn.' },
      { en: 'Nice to meet you, too.', vi: 'Tôi cũng rất vui được gặp bạn.' },
      { en: 'See you later.', vi: 'Hẹn gặp lại sau.' },
      { en: 'Thank you.', vi: 'Cảm ơn.' },
      { en: "You're welcome.", vi: 'Không có gì.' },
    ],
    pairs: [
      { q: 'How are you?', a: "I'm fine, thank you." },
      { q: 'Nice to meet you.', a: 'Nice to meet you, too.' },
      { q: 'Thank you.', a: "You're welcome." },
      { q: 'Goodbye!', a: 'See you later.' },
    ],
    grammar: {
      title: 'Động từ to be rút gọn',
      vi: 'Khi nói, người bản xứ gộp chủ ngữ với am / are / is thành một từ có dấu phẩy trên (’).',
      rule: "I am → I'm · you are → you're · it is → it's · How are you? → I'm fine.",
      ex: [
        { en: "I'm fine, thank you.", vi: 'Tôi khoẻ, cảm ơn.' },
        { en: "You're welcome.", vi: 'Không có gì.' },
        { en: "It's nice to meet you.", vi: 'Rất vui được gặp bạn.' },
      ],
      quiz: [
        { q: 'How ___ you?', a: 'are', bad: ['is', 'am'], vi: 'Bạn có khoẻ không?' },
        { q: '___ fine, thank you.', a: "I'm", bad: ['I', "You're"], vi: 'Tôi khoẻ, cảm ơn.' },
        { q: "You're ___.", a: 'welcome', bad: ['fine', 'thank'], vi: 'Không có gì.' },
      ],
    },
    quest: {
      vi: 'Chào 3 người hàng xóm trên phố', en: 'Say hello to 3 neighbors',
      start: { who: 'rose', en: 'Now go and say hello to three neighbors!', vi: 'Giờ cháu đi chào ba người hàng xóm nhé!' },
      steps: [
        { type: 'reply', target: 'bell', vi: 'Chào chú Bell, người đưa thư, cạnh hòm thư',
          line: { who: 'bell', en: 'Good morning! How are you today?', vi: 'Chào buổi sáng! Hôm nay cháu khoẻ không?' },
          ok: "I'm fine, thank you. And you?", bad: ['Good night!', 'Nice to meet you, too.'],
          end: { who: 'bell', en: "I'm great, thanks! Have a nice day.", vi: 'Chú khoẻ lắm, cảm ơn! Chúc cháu một ngày tốt lành.' } },
        { type: 'reply', target: 'lopez', vi: 'Chào cô Lopez đang đẩy xe nôi trên vỉa hè',
          line: { who: 'lopez', en: "Hi! I'm Maria Lopez. Nice to meet you.", vi: 'Chào cháu! Cô là Maria Lopez. Rất vui được gặp cháu.' },
          ok: 'Nice to meet you, too.', bad: ["You're welcome.", 'Good evening!'],
          end: { who: 'lopez', en: 'Welcome to our street!', vi: 'Chào mừng cháu đến với khu phố của chúng ta!' } },
        { type: 'reply', target: 'jones', vi: 'Chào ông Jones đang đọc báo trước hiên nhà',
          line: { who: 'jones', en: 'Thank you for saying hello. Goodbye now!', vi: 'Cảm ơn cháu đã chào ông. Tạm biệt nhé!' },
          ok: 'Goodbye! See you later.', bad: ['How are you?', 'Good morning!'],
          end: { who: 'jones', en: 'See you later!', vi: 'Hẹn gặp lại!' } },
      ],
      done: { who: 'rose', en: 'Well done! Now everyone knows you.', vi: 'Giỏi lắm! Giờ cả phố đều biết cháu rồi.' },
    },
  },
  {
    id: 'intro', npc: 'leo', en: 'About me', vi: 'Giới thiệu bản thân', place: 'Sân bóng rổ cạnh ao',
    intro: [
      { who: 'leo', en: "Hey! I'm Leo. What's your name?", vi: 'Này! Mình là Leo. Bạn tên là gì?' },
      { who: 'leo', en: 'Cool! Let me show you how to talk about yourself.', vi: 'Tuyệt! Để mình chỉ bạn cách nói về bản thân.' },
    ],
    items: [
      { en: 'name', vi: 'tên' },
      { en: "What's your name?", vi: 'Bạn tên là gì?' },
      { en: 'My name is Leo.', vi: 'Tên mình là Leo.' },
      { en: 'Where are you from?', vi: 'Bạn đến từ đâu?' },
      { en: "I'm from Vietnam.", vi: 'Mình đến từ Việt Nam.' },
      { en: "I'm Vietnamese.", vi: 'Mình là người Việt Nam.' },
      { en: 'How old are you?', vi: 'Bạn bao nhiêu tuổi?' },
      { en: "I'm sixteen years old.", vi: 'Mình mười sáu tuổi.' },
      { en: 'student', vi: 'học sinh, sinh viên', img: 'family:11' },
      { en: 'teacher', vi: 'giáo viên', img: 'street:6' },
      { en: 'friend', vi: 'bạn bè', img: 'family:10' },
      { en: "I'm a student.", vi: 'Mình là học sinh.' },
      { en: 'I live on Maple Street.', vi: 'Mình sống ở phố Maple.' },
      { en: 'This is my friend.', vi: 'Đây là bạn của mình.' },
    ],
    pairs: [
      { q: "What's your name?", a: 'My name is Leo.' },
      { q: 'Where are you from?', a: "I'm from Vietnam." },
      { q: 'How old are you?', a: "I'm sixteen years old." },
      { q: 'Are you a student?', a: "Yes, I'm a student." },
    ],
    speakFree: { en: 'My name is *.', vi: 'Tên tôi là … (nói tên của bạn)' },
    grammar: {
      title: 'Câu hỏi What · Where · How old',
      vi: 'Câu hỏi thông tin bắt đầu bằng từ để hỏi, sau đó là is / are, rồi chủ ngữ.',
      rule: 'What = cái gì · Where = ở đâu · How old = bao nhiêu tuổi · I am / you are / he is',
      ex: [
        { en: "What's your name? My name is Leo.", vi: 'Bạn tên là gì? Mình tên là Leo.' },
        { en: "Where are you from? I'm from Vietnam.", vi: 'Bạn đến từ đâu? Mình đến từ Việt Nam.' },
        { en: "How old are you? I'm twenty.", vi: 'Bạn bao nhiêu tuổi? Mình hai mươi tuổi.' },
      ],
      quiz: [
        { q: '___ are you from?', a: 'Where', bad: ['What', 'How old'], vi: 'Bạn đến từ đâu?' },
        { q: '___ are you? I am sixteen.', a: 'How old', bad: ['Where', 'What'], vi: 'Bạn bao nhiêu tuổi? Mình mười sáu.' },
        { q: 'I ___ a student.', a: 'am', bad: ['is', 'are'], vi: 'Tôi là học sinh.' },
      ],
    },
    quest: {
      vi: 'Tìm quả bóng của Leo', en: "Find Leo's ball",
      steps: [
        { type: 'find', target: 'ball', listen: true, vi: 'Nghe Leo tả chỗ quả bóng rồi đi tìm',
          line: { who: 'leo', en: 'Oh no, my ball! It is under the big tree, next to the pond.', vi: 'Ôi không, quả bóng của mình! Nó ở dưới cái cây to, cạnh cái ao.' },
          end: { who: '', en: 'You found the ball!', vi: 'Bạn đã tìm thấy quả bóng!' } },
        { type: 'go', target: 'leo', vi: 'Mang bóng về cho Leo' },
      ],
      done: { who: 'leo', en: 'Thanks, my friend! You are a good student.', vi: 'Cảm ơn bạn nhé! Bạn là một học trò giỏi.' },
    },
  },
  {
    id: 'family', npc: 'emma', en: 'Family', vi: 'Gia đình', place: 'Sân trước nhà xanh',
    intro: [
      { who: 'emma', en: 'Hi! I am Emma. This is my dog, Max.', vi: 'Chào bạn! Mình là Emma. Đây là chú chó Max của mình.' },
      { who: 'emma', en: 'Do you want to see a photo of my family?', vi: 'Bạn có muốn xem ảnh gia đình mình không?' },
    ],
    items: [
      { en: 'family', vi: 'gia đình', img: 'family:9' },
      { en: 'mother', vi: 'mẹ', img: 'family:1', note: 'Gọi thân mật: mom (Mỹ), mum (Anh).' },
      { en: 'father', vi: 'bố', img: 'family:2', note: 'Gọi thân mật: dad.' },
      { en: 'sister', vi: 'chị gái, em gái', img: 'family:3' },
      { en: 'brother', vi: 'anh trai, em trai', img: 'family:4' },
      { en: 'grandmother', vi: 'bà', img: 'family:5', note: 'Gọi thân mật: grandma.' },
      { en: 'grandfather', vi: 'ông', img: 'family:6', note: 'Gọi thân mật: grandpa.' },
      { en: 'baby', vi: 'em bé', img: 'family:7' },
      { en: 'parents', vi: 'bố mẹ', img: 'family:8' },
      { en: 'children', vi: 'con cái, trẻ em', note: 'Số ít: child.' },
      { en: 'This is my family.', vi: 'Đây là gia đình mình.' },
      { en: 'Who is this?', vi: 'Đây là ai?' },
      { en: 'She is my mother.', vi: 'Đây là mẹ mình.' },
      { en: 'He is my grandfather.', vi: 'Đây là ông mình.' },
      { en: 'I have one brother.', vi: 'Mình có một anh trai.' },
      { en: 'Do you have a sister?', vi: 'Bạn có chị hay em gái không?' },
      { en: 'Yes, I do.', vi: 'Có.' },
      { en: "No, I don't.", vi: 'Không.' },
    ],
    pairs: [
      { q: 'Who is this?', a: 'She is my mother.' },
      { q: 'Do you have a sister?', a: 'Yes, I do.' },
      { q: 'Do you have a brother?', a: "No, I don't." },
    ],
    grammar: {
      title: 'my / your · he / she',
      vi: 'Nói về người trong gia đình: dùng he cho nam, she cho nữ. my = của tôi, your = của bạn.',
      rule: 'he = anh ấy, ông ấy · she = chị ấy, bà ấy · my mother · your father · I have… / Do you have…?',
      ex: [
        { en: 'This is my mother. She is a teacher.', vi: 'Đây là mẹ tôi. Mẹ là giáo viên.' },
        { en: 'He is my grandfather.', vi: 'Đây là ông tôi.' },
        { en: "Do you have a sister? Yes, I do.", vi: 'Bạn có chị em gái không? Có.' },
      ],
      quiz: [
        { q: 'This is my father. ___ is a doctor.', a: 'He', bad: ['She', 'It'], vi: 'Đây là bố tôi. Bố là bác sĩ.' },
        { q: 'This is my sister. ___ is ten.', a: 'She', bad: ['He', 'I'], vi: 'Đây là em gái tôi. Em ấy mười tuổi.' },
        { q: 'Do you have a brother? No, I ___.', a: "don't", bad: ['do', "am not"], vi: 'Bạn có anh em trai không? Không.' },
      ],
    },
    quest: {
      vi: 'Tìm anh trai của Emma', en: "Find Emma's brother",
      steps: [
        { type: 'find', target: 'sam', listen: true, vi: 'Nghe Emma nói anh trai đang ở đâu',
          line: { who: 'emma', en: 'Can you find my brother, Sam? He is reading a book on the bench by the pond.', vi: 'Bạn tìm giúp mình anh Sam được không? Anh ấy đang đọc sách trên ghế cạnh ao.' },
          end: { who: 'sam', en: "Hi! Yes, I'm Sam, Emma's brother. Tell her I'm coming!", vi: 'Chào! Đúng rồi, mình là Sam, anh của Emma. Bảo em ấy là mình về ngay!' } },
        { type: 'go', target: 'emma', vi: 'Quay lại báo cho Emma' },
      ],
      done: { who: 'emma', en: 'Thank you! You are like family now.', vi: 'Cảm ơn bạn! Giờ bạn như người nhà rồi.' },
    },
  },
  {
    id: 'home', npc: 'patel', en: 'My home', vi: 'Nhà cửa', place: 'Ngôi nhà vàng cho thuê',
    intro: [
      { who: 'patel', en: 'Good afternoon! I am Mr. Patel. This yellow house is for rent.', vi: 'Chào buổi chiều! Tôi là ông Patel. Ngôi nhà vàng này đang cho thuê.' },
      { who: 'patel', en: 'Before you look inside, learn the names of the rooms.', vi: 'Trước khi vào xem, cháu học tên các phòng đã nhé.' },
    ],
    items: [
      { en: 'house', vi: 'ngôi nhà', img: 'home:0' },
      { en: 'room', vi: 'căn phòng' },
      { en: 'kitchen', vi: 'nhà bếp', img: 'home:1' },
      { en: 'bedroom', vi: 'phòng ngủ', img: 'home:2' },
      { en: 'bathroom', vi: 'phòng tắm', img: 'home:3' },
      { en: 'living room', vi: 'phòng khách', img: 'home:4' },
      { en: 'door', vi: 'cửa ra vào', img: 'home:5' },
      { en: 'window', vi: 'cửa sổ', img: 'home:6' },
      { en: 'table', vi: 'cái bàn', img: 'home:7' },
      { en: 'chair', vi: 'cái ghế', img: 'home:8' },
      { en: 'bed', vi: 'cái giường', img: 'home:9' },
      { en: 'sofa', vi: 'ghế sofa', img: 'home:10' },
      { en: 'lamp', vi: 'cái đèn', img: 'home:11' },
      { en: 'Where is the cat?', vi: 'Con mèo ở đâu?' },
      { en: "It's in the kitchen.", vi: 'Nó ở trong bếp.' },
      { en: "It's under the table.", vi: 'Nó ở dưới cái bàn.' },
      { en: "It's on the bed.", vi: 'Nó ở trên giường.' },
      { en: 'There is a sofa in the living room.', vi: 'Có một cái sofa trong phòng khách.' },
    ],
    pairs: [
      { q: 'Where is the cat?', a: "It's under the table." },
      { q: 'Where is the bed?', a: "It's in the bedroom." },
      { q: 'Is there a sofa?', a: 'Yes, there is a sofa in the living room.' },
    ],
    grammar: {
      title: 'There is / There are · in, on, under',
      vi: 'Nói “có cái gì ở đâu” dùng There is (một vật) và There are (nhiều vật). Nói vị trí dùng giới từ.',
      rule: 'There is + 1 vật · There are + nhiều vật · in = trong · on = trên · under = dưới · next to = cạnh',
      ex: [
        { en: 'There is a bed in my room.', vi: 'Có một cái giường trong phòng tôi.' },
        { en: 'There are two chairs in the kitchen.', vi: 'Có hai cái ghế trong bếp.' },
        { en: "The cat is under the table.", vi: 'Con mèo ở dưới cái bàn.' },
      ],
      quiz: [
        { q: 'There ___ a lamp on the table.', a: 'is', bad: ['are', 'am'], vi: 'Có một cái đèn trên bàn.' },
        { q: 'There ___ three bedrooms.', a: 'are', bad: ['is', 'am'], vi: 'Có ba phòng ngủ.' },
        { q: 'The ball is ___ the bed.', a: 'under', bad: ['on', 'in'], vi: 'Quả bóng ở DƯỚI cái giường.' },
      ],
    },
    quest: {
      vi: 'Vào nhà vàng, làm theo lời ông Patel', en: "Help Mr. Patel in the yellow house",
      steps: [
        { type: 'find', target: 'cat', listen: true, vi: 'Vào nhà, tìm con mèo Pepper',
          line: { who: 'patel', en: 'Please find my cat, Pepper. She is under the table in the kitchen.', vi: 'Cháu tìm giúp con mèo Pepper nhé. Nó ở dưới cái bàn trong bếp.' },
          end: { who: '', en: 'Meow! You found Pepper.', vi: 'Meo! Bạn đã tìm thấy Pepper.' } },
        { type: 'find', target: 'lamp', listen: true, vi: 'Bật đèn trong phòng khách',
          line: { who: 'patel', en: 'Thank you! Now please turn on the lamp in the living room.', vi: 'Cảm ơn cháu! Giờ cháu bật giúp cái đèn trong phòng khách nhé.' },
          end: { who: '', en: 'The lamp is on.', vi: 'Đèn đã bật.' } },
        { type: 'go', target: 'patel', vi: 'Ra ngoài gặp lại ông Patel' },
      ],
      done: { who: 'patel', en: 'Wonderful! You know every room in the house.', vi: 'Tuyệt vời! Cháu đã biết hết các phòng trong nhà rồi.' },
    },
  },
];

// Khám phá: biển hiệu và đồ vật chạm vào được trong thế giới (id = tên vật trong world.js)
export const EXPLORE = [
  { id: 's_street', en: 'Maple Street', vi: 'Phố Maple (phố Cây Phong)', kind: 'sign' },
  { id: 's_welcome', en: 'Welcome to Maple Bay', vi: 'Chào mừng đến Maple Bay', kind: 'sign' },
  { id: 's_stop', en: 'STOP', vi: 'DỪNG LẠI', kind: 'sign' },
  { id: 's_bus', en: 'Bus Stop', vi: 'Điểm dừng xe buýt', kind: 'sign' },
  { id: 's_pond', en: 'No swimming', vi: 'Cấm bơi', kind: 'sign' },
  { id: 's_rent', en: 'For Rent', vi: 'Cho thuê', kind: 'sign' },
  { id: 's_gate', en: 'Please close the gate.', vi: 'Vui lòng đóng cổng.', kind: 'sign' },
  { id: 'mailbox', en: 'mailbox', vi: 'hòm thư', kind: 'thing' },
  { id: 'tree', en: 'tree', vi: 'cái cây', img: 'street:9', kind: 'thing' },
  { id: 'flower', en: 'flower', vi: 'bông hoa', img: 'street:10', kind: 'thing' },
  { id: 'bike', en: 'bicycle', vi: 'xe đạp', img: 'street:11', kind: 'thing' },
  { id: 'max', en: 'dog', vi: 'con chó', img: 'street:8', kind: 'thing' },
  { id: 'car', en: 'car', vi: 'xe ô tô', kind: 'thing' },
  { id: 'bench', en: 'bench', vi: 'ghế dài', kind: 'thing' },
];

// Thi thử cuối vùng: 4 nghe, 3 đọc, 3 nói. Đạt 7/10.
export const TEST = {
  npc: 'green', pass: 7,
  intro: [
    { who: 'green', en: 'Hello! I am Ms. Green, the mayor of Maple Bay.', vi: 'Xin chào! Tôi là bà Green, thị trưởng Maple Bay.' },
    { who: 'green', en: 'Pass this test and you can travel to the next part of town.', vi: 'Qua bài thi này thì cháu được đi tiếp sang khu khác của thị trấn.' },
  ],
  qs: [
    { k: 'listen', audio: [{ who: 'lopez', en: 'Good evening, Mrs. Rose!' }], vi: 'Lúc này là buổi nào trong ngày?',
      opts: ['Buổi tối', 'Buổi sáng', 'Buổi chiều', 'Nửa đêm'] },
    { k: 'listen', audio: [{ who: 'bell', en: "What's your name?" }, { who: 'anna', en: "My name is Anna. I'm from England." }], vi: 'Anna đến từ đâu?',
      opts: ['Nước Anh', 'Nước Mỹ', 'Việt Nam', 'Nước Úc'] },
    { k: 'listen', audio: [{ who: 'ben', en: 'This is my family. I have two sisters and one brother.' }], vi: 'Người nói có mấy chị em gái?',
      opts: ['Hai', 'Một', 'Ba', 'Không có'] },
    { k: 'listen', audio: [{ who: 'anna', en: 'Where is the dog?' }, { who: 'ben', en: "It's under the table." }], vi: 'Con chó ở đâu?',
      opts: ['Dưới cái bàn', 'Trên cái bàn', 'Trên giường', 'Trong phòng tắm'] },
    { k: 'read', text: 'COMMUNITY CENTER\nOpen: 9 a.m. – 5 p.m.\nClosed on Sunday', textVi: 'NHÀ VĂN HOÁ\nMở cửa: 9 giờ sáng – 5 giờ chiều\nĐóng cửa ngày Chủ nhật',
      vi: 'Ngày Chủ nhật nhà văn hoá thế nào?', opts: ['Đóng cửa', 'Mở cả ngày', 'Mở từ 9 giờ', 'Mở đến 5 giờ'] },
    { k: 'read', text: "Hi! I'm Ben. I'm twelve years old. I'm a student. I live on Maple Street with my mom, my dad and my grandma.",
      textVi: 'Chào! Mình là Ben. Mình mười hai tuổi. Mình là học sinh. Mình sống ở phố Maple cùng mẹ, bố và bà.',
      vi: 'Ben sống cùng ai?', opts: ['Mẹ, bố và bà', 'Mẹ và anh trai', 'Bố và ông', 'Một mình'] },
    { k: 'read', text: 'Nice to meet you.', textVi: 'Rất vui được gặp bạn.', vi: 'Chọn câu trả lời đúng:',
      opts: ['Nice to meet you, too.', "I'm fine, thank you.", 'Good night.', 'Yes, I do.'], en: true },
    { k: 'speak', say: 'Good morning! How are you?', vi: 'Nói câu chào buổi sáng và hỏi thăm sức khoẻ.' },
    { k: 'speak', say: "My name is *. I'm from Vietnam.", vi: 'Giới thiệu tên của bạn và nói bạn đến từ Việt Nam.' },
    { k: 'speak', ask: { who: 'green', en: 'Where is the cat?' }, hintImg: 'home:1', say: "It's in the kitchen.", vi: 'Nghe câu hỏi. Con mèo đang ở trong bếp: hãy trả lời.' },
  ],
  pass_line: { who: 'green', en: 'Congratulations! You passed. Maple Street is your home now.', vi: 'Chúc mừng cháu! Cháu đã đỗ. Phố Maple giờ là nhà của cháu.' },
  fail_line: { who: 'green', en: 'Almost! Practice a little more and try again.', vi: 'Gần được rồi! Luyện thêm chút nữa rồi thi lại nhé.' },
};

// Hội thoại tự do với bà Green (Claude trả lời), mở sau khi đỗ thi thử.
export const FREE_TALK = {
  npc: 'green', name: 'Ms. Green', follow: 'name, country, age, family, home',
  open: { who: 'green', en: 'Now tell me about you. What is your name, and who is in your family?', vi: 'Giờ kể bà nghe về cháu đi. Cháu tên gì, nhà cháu có những ai?' },
  persona: 'You are Ms. Green, the friendly mayor of Maple Bay, a small English-speaking town in a language-learning game. The learner is a Vietnamese adult beginner (CEFR A1) who just learned greetings, introducing yourself, family words and rooms of a house.',
};

// Câu nói thường ngày khi người dân không có việc gì với bạn
export const AMBIENT = {
  bell: { who: 'bell', en: 'Hello! I have a letter for Mrs. Rose.', vi: 'Chào cháu! Chú có một lá thư cho bà Rose.' },
  lopez: { who: 'lopez', en: 'Shh! My baby is sleeping.', vi: 'Suỵt! Em bé của cô đang ngủ.' },
  jones: { who: 'jones', en: 'What a beautiful morning!', vi: 'Một buổi sáng thật đẹp!' },
  sam: { who: 'sam', en: 'I love this book. It is about the sea.', vi: 'Mình rất thích cuốn sách này. Nó kể về biển.' },
  green_locked: { who: 'green', en: 'Please learn the four topics first. Then come back for the test.', vi: 'Cháu học xong bốn chủ đề trước nhé. Sau đó quay lại đây thi.' },
  gate_locked: { who: '', en: 'The bus leaves after you pass the test at the Community Center.', vi: 'Xe buýt chỉ chạy khi bạn đã đỗ bài thi ở nhà văn hoá.' },
  bus: { who: '', en: 'Where do you want to go?', vi: 'Bạn muốn đi đâu?' },
  welcome: { who: '', en: 'Welcome to Maple Bay!', vi: 'Chào mừng bạn đến Maple Bay!' },
  again: { who: '', en: 'Try again.', vi: 'Thử lại nhé.' },
};
// Từ lẻ gặp trong nhà (không thuộc bài nào)
export const EXTRA_WORDS = [
  { en: 'fridge', vi: 'tủ lạnh' }, { en: 'bathtub', vi: 'bồn tắm' }, { en: 'cat', vi: 'con mèo', img: 'street:7' }, { en: 'ball', vi: 'quả bóng' },
];

export const GATES = {
  east: { en: 'To Sunny Market', vi: 'Đi Chợ Nắng (Vùng 2)' },
};
