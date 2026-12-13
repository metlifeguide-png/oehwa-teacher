const KO_HINTS_JA = [
  { match: /버거|세트|주문|이거/, better: 'チーズバーガーセットを ください。', alts: ['これ おねがいします！ (편한 말)', 'こちらを いただけますか。 (정중)'] },
  { match: /먹고|매장|여기/, better: 'ここで たべます。', alts: ['てんないで！ (짧게)', '店内で おねがいします。 (정중)'] },
  { match: /포장|가져/, better: 'もちかえりで おねがいします。', alts: ['テイクアウトで！ (일상)', 'もちかえりです。 (기본)'] },
  { match: /카드|계산|결제/, better: 'カードで おねがいします。', alts: ['カード いいですか？ (편한 말)', 'カードで はらえますか。 (정중)'] },
  { match: /봉투|비닐|필요/, better: 'ふくろは いりません。', alts: ['だいじょうぶです！ (괜찮아요)', 'ふくろは けっこうです。 (정중)'] },
  { match: /라멘|맛있|좋아/, better: 'ラーメンが たべたい！めっちゃ おいしいよ。', alts: ['ラーメン すき！ (편한 말)', 'ラーメンが おいしいですね。 (정중)'] },
];

const KO_HINTS_EN = [
  { match: /버거|세트|주문|커피|이거/, better: 'Can I get a cheeseburger combo, please?', alts: ["I'll do the cheeseburger combo. (원어민)", 'Could I have a cheeseburger combo? (정중)'] },
  { match: /먹고|매장|여기/, better: 'For here, please.', alts: ["I'll eat here. (편한 말)", 'Dining in, please. (자연스럽게)'] },
  { match: /포장|가져/, better: 'To go, please.', alts: ['Takeout, please. (편한 말)', 'Can I get that to go? (정중)'] },
  { match: /예약|체크인|이름/, better: 'Yes, I have a reservation under Kim.', alts: ["Checking in, name's Kim. (원어민)", 'I booked a room under Kim. (일상)'] },
  { match: /조식|아침|와이파이|비밀번호/, better: 'What time is breakfast, and what is the Wi-Fi password?', alts: ['When is breakfast? (짧게)', 'Could you tell me the Wi-Fi password? (정중)'] },
  { match: /맛있|라멘|좋아|배고/, better: 'I had ramen, and it was so good!', alts: ['It hits the spot! (꿀맛)', 'It was delicious. (기본)'] },
];

const SCENARIO_REPLIES = {
  'ja-burger': [
    { reply: 'かしこまりました！こちらで おめしあがりですか？', replyKo: '알겠습니다! 여기서 드시고 가시나요?' },
    { reply: 'おのみものは コーラで よろしいですか？おかいけいは カードですか？', replyKo: '음료는 콜라로 괜찮으신가요? 결제는 카드로 하시나요?' },
    { reply: 'ありがとうございます！しょうしょう おまちくださいね。', replyKo: '감사합니다! 잠시만 기다려 주세요.' },
  ],
  'ja-conbini': [
    { reply: 'はい！レジぶくろは ごりようですか？', replyKo: '네! 비닐봉투는 필요하신가요?' },
    { reply: 'かしこまりました。おかいけいは 580えんです。', replyKo: '알겠습니다. 계산은 580엔입니다.' },
    { reply: 'ありがとうございました！また おこしください。', replyKo: '감사합니다! 또 오세요.' },
  ],
  'ja-chat': [
    { reply: 'いいね！わたしも それ だいすき！きょう ひま？', replyKo: '좋다! 나도 그거 완전 좋아해! 오늘 시간 있어?' },
    { reply: 'じゃあ いっしょに カフェ いこうよ！コーヒー のむ？', replyKo: '그럼 같이 카페 가자! 커피 마실래?' },
    { reply: 'きょうは ほんとに たのしかった！また あおうね。', replyKo: '오늘 진짜 재밌었어! 또 보자.' },
  ],
  'en-burger': [
    { reply: 'Got it! Is that for here or to go?', replyKo: '알겠습니다! 여기서 드실 건가요, 포장인가요?' },
    { reply: 'Sure thing. Would you like to pay by card or cash?', replyKo: '네, 알겠습니다. 카드 결제하시나요, 현금인가요?' },
    { reply: 'All set! Your order will be ready in just a minute.', replyKo: '주문 완료되었습니다! 금방 나옵니다.' },
  ],
  'en-hotel': [
    { reply: 'Found it! Here is your key card. Any questions about breakfast or Wi-Fi?', replyKo: '찾았습니다! 카드키 여기 있습니다. 조식이나 와이파이 궁금한 점 있으신가요?' },
    { reply: 'Breakfast starts at 7 AM, and the Wi-Fi password is on the key sleeve.', replyKo: '조식은 아침 7시부터이고, 와이파이 비밀번호는 키 커버에 적혀 있어요.' },
    { reply: 'Enjoy your stay! Let us know if you need anything.', replyKo: '편안한 투숙 되세요! 필요한 게 있으면 언제든 말씀하세요.' },
  ],
  'en-chat': [
    { reply: 'Nice! That sounds so good. Want to grab coffee later?', replyKo: '오 좋다! 진짜 맛있겠다. 나중에 커피 한잔할래?' },
    { reply: 'Awesome! What kind of food do you usually like?', replyKo: '좋아! 평소엔 어떤 음식 좋아해?' },
    { reply: 'Haha totally! Catch up again tomorrow!', replyKo: '하하 완전 인정! 내일 또 얘기하자!' },
  ],
};

function findKoreanSuggestion(lang, text) {
  const list = lang === 'ja' ? KO_HINTS_JA : KO_HINTS_EN;
  const hit = list.find((item) => item.match.test(text));
  if (hit) return hit;
  return lang === 'ja'
    ? { better: 'これを おねがいします。', alts: ['これ ください！ (편한 말)', 'こちらを おねがいします。 (정중)'] }
    : { better: 'Can I get this one, please?', alts: ["I'll take this! (편한 말)", 'Could I have this? (정중)'] };
}

export async function sendFreeTalkTurn({ lang, scenario, history, userText }) {
  const hasHangul = /[가-힣]/.test(userText);
  const userTurns = history.filter((m) => m.from === 'user').length;
  const flow = SCENARIO_REPLIES[scenario.id] || [];
  const step = flow[Math.min(Math.max(userTurns - 1, 0), flow.length - 1)] || {
    reply: lang === 'ja' ? 'いいですね！つづけて 話しましょう。' : 'Sounds great! Keep going!',
    replyKo: '좋아요! 계속 이야기해 봐요.',
  };

  if (hasHangul) {
    const sug = findKoreanSuggestion(lang, userText);
    return {
      reply: step.reply,
      replyKo: step.replyKo,
      ok: false,
      better: sug.better,
      alts: sug.alts,
      tip: '한국어로 말한 내용을 바로 외국어로 바꿨어요. 소리 내어 한 번 따라 말해 보세요!',
    };
  }

  return {
    reply: step.reply,
    replyKo: step.replyKo,
    ok: true,
    better: userText,
    alts: lang === 'ja'
      ? ['これ、おねがいします。 (자연스럽게)', 'これで いいです！ (편한 말)']
      : ["Sounds good, I'll take that! (원어민)", 'Could you help me with this? (정중)'],
    tip: '잘 통했어요! 아래 다른 말투도 한 번씩 입으로 읽어 보세요.',
  };
}
