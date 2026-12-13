export function renderToday({ root, state, courses, scenarios, onGoTab, onStartCourse, onStartScenario }) {
  const pendingNotes = state.notes.filter((n) => n.lang === state.lang && !n.mastered).length;
  const firstCourse = courses[0];
  const firstScenario = scenarios[0];

  root.innerHTML = '';

  const hero = document.createElement('section');
  hero.className = 'card card-hero';
  hero.innerHTML = `
    <h1>${state.lang === 'ja' ? '오늘의 일본어 말하기' : '오늘의 영어 말하기'}</h1>
    <p class="sub">단어를 따로 외우지 말고, 뼈대 문장 하나로 단어를 갈아끼우며 입으로 바로 익혀요.</p>
    <div class="row" style="margin-bottom:14px;">
      <span class="badge num">오늘 말한 문장 ${state.todaySpoken}회</span>
      <span class="badge num">연속 ${state.streak}일</span>
      <span class="badge num">복습할 교정 ${pendingNotes}개</span>
    </div>
  `;
  const startBtn = document.createElement('button');
  startBtn.type = 'button';
  startBtn.className = 'btn btn-primary btn-full';
  startBtn.textContent = `오늘의 코스 시작: ${firstCourse.title}`;
  startBtn.onclick = () => onStartCourse(firstCourse.id);
  hero.appendChild(startBtn);
  root.appendChild(hero);

  const quick = document.createElement('section');
  quick.className = 'card';
  quick.innerHTML = `
    <h2>바로 실전 프리토크</h2>
    <p class="sub">상황극에서 막히면 한국어로 말해도 돼요. 틀린 문장은 교정노트에 자동 저장됩니다.</p>
  `;
  const talkBtn = document.createElement('button');
  talkBtn.type = 'button';
  talkBtn.className = 'btn btn-soft btn-full';
  talkBtn.textContent = `${firstScenario.title} 해보기`;
  talkBtn.onclick = () => onStartScenario(firstScenario.id);
  quick.appendChild(talkBtn);
  root.appendChild(quick);

  const listCard = document.createElement('section');
  listCard.className = 'card';
  listCard.innerHTML = `<h2>전체 말하기 코스</h2><p class="sub">원하는 상황부터 골라 연습하세요.</p>`;
  const list = document.createElement('div');
  list.className = 'course-list';
  courses.forEach((c) => {
    const count = state.drillCounts[c.id] || 0;
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'course-item';
    item.innerHTML = `
      <div>
        <strong>${c.title}</strong>
        <span>${c.desc}</span>
      </div>
      <span class="badge num">${count}회</span>
    `;
    item.onclick = () => onStartCourse(c.id);
    list.appendChild(item);
  });
  listCard.appendChild(list);
  root.appendChild(listCard);

  if (pendingNotes > 0) {
    const revBtn = document.createElement('button');
    revBtn.type = 'button';
    revBtn.className = 'btn btn-ghost btn-full';
    revBtn.textContent = `교정노트 복습하러 가기 (${pendingNotes}개 남음)`;
    revBtn.onclick = () => onGoTab('notes');
    root.appendChild(revBtn);
  }
}
