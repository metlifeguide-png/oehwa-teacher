export const EN_COURSES = [
  {
    id: 'en-order',
    title: '카페·맥도날드 주문하기',
    desc: '뼈대: "Can I get {slot}?" (〜 주세요)',
    pattern: 'Can I get {slot}, please?',
    patternKo: '〜 하나 주시겠어요?',
    slots: [
      { word: 'an iced coffee', hint: '언 아이스트 커피', ko: '아이스 커피' },
      { word: 'a cheeseburger combo', hint: '어 치즈버거 콤보', ko: '치즈버거 세트' },
      { word: 'some water', hint: '썸 워터', ko: '물 좀' },
      { word: 'this one', hint: '디스 원', ko: '이거' },
    ],
    variations: [
      { tag: '가장 흔한 말', text: 'Can I get a cheeseburger combo?', ko: '치즈버거 세트 주세요.' },
      { tag: '조금 더 공손하게', text: 'Could I have a cheeseburger combo?', ko: '치즈버거 세트로 주실 수 있나요?' },
      { tag: '아주 편하게', text: "I'll do the cheeseburger combo.", ko: '치즈버거 세트로 할게요.' },
    ],
  },
  {
    id: 'en-price',
    title: '가격 묻기 & 계산하기',
    desc: '뼈대: "How much is {slot}?" (〜 얼마예요?)',
    pattern: 'How much is {slot}?',
    patternKo: '〜 얼마예요?',
    slots: [
      { word: 'this', hint: '디스', ko: '이거' },
      { word: 'that bag', hint: '댓 백', ko: '저 가방' },
      { word: 'everything', hint: '에브리띵', ko: '전부 다' },
      { word: 'a ticket', hint: '어 티켓', ko: '티켓 한 장' },
    ],
    variations: [
      { tag: '기본', text: 'How much is this?', ko: '이거 얼마예요?' },
      { tag: '카드로 낼 때', text: 'Can I pay by card?', ko: '카드로 낼 수 있어요?' },
      { tag: '짧게 원어민처럼', text: 'Do you take card?', ko: '카드 받나요?' },
    ],
  },
  {
    id: 'en-where',
    title: '길·장소 물어보기',
    desc: '뼈대: "Where is {slot}?" (〜 어디예요?)',
    pattern: 'Excuse me, where is {slot}?',
    patternKo: '실례지만, 〜이(가) 어디예요?',
    slots: [
      { word: 'the restroom', hint: '더 레스트룸', ko: '화장실' },
      { word: 'the subway station', hint: '더 서브웨이 스테이션', ko: '지하철역' },
      { word: 'the gate', hint: '더 게이트', ko: '탑승구' },
      { word: 'a convenience store', hint: '어 컨비니언스 스토어', ko: '편의점' },
    ],
    variations: [
      { tag: '기본', text: 'Where is the restroom?', ko: '화장실 어디예요?' },
      { tag: '살짝 부드럽게', text: 'Could you tell me where the restroom is?', ko: '화장실이 어디인지 알려주실래요?' },
      { tag: '가까운 곳 찾을 때', text: 'Is there a restroom nearby?', ko: '이 근처에 화장실 있나요?' },
    ],
  },
  {
    id: 'en-vibe',
    title: '기분·맛 느낌 표현하기',
    desc: '단어 하나 대신 여러 가지 진짜 말투 익히기',
    pattern: 'This is {slot}!',
    patternKo: '이거 진짜 〜하다!',
    slots: [
      { word: 'delicious', hint: '딜리셔스', ko: '맛있다 (기본)' },
      { word: 'so good', hint: '소 굿', ko: '진짜 맛있다 (일상)' },
      { word: 'amazing', hint: '어메이징', ko: '끝내준다 (강조)' },
      { word: 'insane', hint: '인세인', ko: '미쳤다/존맛 (슬랭)' },
    ],
    variations: [
      { tag: '교과서 기본', text: "It's delicious.", ko: '맛있어요.' },
      { tag: '일상 원어민', text: 'This is so good!', ko: '이거 진짜 맛있다!' },
      { tag: '친구끼리 슬랭', text: 'Dude, this hits the spot!', ko: '와, 이거 완전 꿀맛이다!' },
    ],
  },
];

export const EN_SCENARIOS = [
  {
    id: 'en-burger',
    title: '맥도날드 햄버거 주문',
    role: '미국 맥도날드 직원',
    desc: '버거·음료 고르고 매장 식사/포장 답하기',
    starter: 'Hi there! Welcome to McDonald’s. What can I get for you today?',
    starterKo: '안녕하세요! 맥도날드입니다. 오늘 무엇을 드릴까요?',
    hints: ['Can I get a cheeseburger combo?', 'For here, please.', 'To go, please.'],
  },
  {
    id: 'en-hotel',
    title: '호텔 체크인',
    role: '호텔 프론트 직원',
    desc: '예약 확인하고 조식·와이파이 묻기',
    starter: 'Welcome! Checking in? May I have your name, please?',
    starterKo: '어서 오세요! 체크인하시나요? 성함을 알려주시겠어요?',
    hints: ['Yes, I have a reservation under Kim.', 'What time is breakfast?', 'What is the Wi-Fi password?'],
  },
  {
    id: 'en-chat',
    title: '외국인 친구와 가벼운 잡담',
    role: '미국인 친구 미아(Mia)',
    desc: '맛있는 음식, 주말 계획 편하게 수다 떨기',
    starter: "Hey! How's your day going? Did you eat anything good today?",
    starterKo: '안녕! 오늘 하루 어때? 맛있는 거 뭐 먹었어?',
    hints: ['Pretty good! I had ramen, it was so good.', 'Not yet, I am hungry!'],
  },
];
