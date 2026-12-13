import { speakText, startListening, stopListening } from './voice.js';
import { recordSpoken } from './storage.js';

export function renderDrill({ root, state, courses, activeCourseId, onSelectCourse, showToast, onRefresh }) {
  const course = courses.find((c) => c.id === activeCourseId) || courses[0];
  let slotIdx = 0;
  let tryCount = 0;
  let showAlts = false;
  let listening = false;
  let heardText = '';

  function draw() {
    const slot = course.slots[slotIdx];
    const sentence = course.pattern.replace('{slot}', slot.word);
    const shouldShowHint =
      state.hintMode === 'always' || (state.hintMode === 'auto' && tryCount < 2);

    root.innerHTML = '';

    const picker = document.createElement('div');
    picker.className = 'row';
    picker.style.marginBottom = '12px';
    courses.forEach((c) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `chip ${c.id === course.id ? 'active' : ''}`;
      chip.textContent = c.title;
      chip.onclick = () => {
        stopListening();
        onSelectCourse(c.id);
      };
      picker.appendChild(chip);
    });
    root.appendChild(picker);

    const card = document.createElement('section');
    card.className = 'card drill-box';
    card.innerHTML = `
      <span class="badge">${course.title}</span>
      <div class="drill-target ${state.lang === 'ja' ? 'jp' : ''}">${sentence}</div>
      <div class="drill-hint">${shouldShowHint ? slot.hint : '소리만 듣고 글자를 눈으로 익혀 보세요'}</div>
      <div class="drill-ko">${slot.ko} · ${course.patternKo}</div>
    `;

    const chips = document.createElement('div');
    chips.className = 'slot-chips';
    course.slots.forEach((s, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `chip ${idx === slotIdx ? 'active' : ''}`;
      b.textContent = s.ko.split(' ')[0];
      b.onclick = () => {
        slotIdx = idx;
        heardText = '';
        draw();
        speakText(course.pattern.replace('{slot}', s.word), state.lang, state.ttsRate, showToast);
      };
      chips.appendChild(b);
    });
    card.appendChild(chips);

    const actions = document.createElement('div');
    actions.className = 'row';
    actions.style.justifyContent = 'center';

    const listenBtn = document.createElement('button');
    listenBtn.type = 'button';
    listenBtn.className = 'btn btn-ghost';
    listenBtn.textContent = '🔊 듣기';
    listenBtn.onclick = () => speakText(sentence, state.lang, state.ttsRate, showToast);

    const micBtn = document.createElement('button');
    micBtn.type = 'button';
    micBtn.className = `btn ${listening ? 'btn-ok' : 'btn-primary'}`;
    micBtn.textContent = listening ? '듣는 중... (누르면 중지)' : '🎤 따라 말하기';
    micBtn.onclick = () => {
      if (listening) {
        stopListening();
        listening = false;
        draw();
        return;
      }
      listening = true;
      heardText = '';
      draw();
      const started = startListening({
        lang: state.lang,
        onResult: (txt) => {
          heardText = txt;
          const liveEl = card.querySelector('#drill-heard');
          if (liveEl) liveEl.textContent = `들은 말: "${txt}"`;
        },
        onEnd: (finalTxt) => {
          listening = false;
          if (finalTxt) {
            heardText = finalTxt;
            tryCount += 1;
            recordSpoken(state, course.id);
            showToast('좋아요! 다음 단어로 바꿔 말해 보세요.');
          }
          draw();
        },
        onError: (msg) => {
          listening = false;
          showToast(msg);
          draw();
        },
      });
      if (!started) listening = false;
    };

    const doneBtn = document.createElement('button');
    doneBtn.type = 'button';
    doneBtn.className = 'btn btn-soft';
    doneBtn.textContent = '다음 단어';
    doneBtn.onclick = () => {
      tryCount += 1;
      recordSpoken(state, course.id);
      slotIdx = (slotIdx + 1) % course.slots.length;
      heardText = '';
      draw();
    };

    actions.append(listenBtn, micBtn, doneBtn);
    card.appendChild(actions);

    const heardEl = document.createElement('p');
    heardEl.id = 'drill-heard';
    heardEl.className = 'sub';
    heardEl.style.marginTop = '12px';
    heardEl.textContent = heardText ? `내가 말한 내용: "${heardText}"` : '';
    card.appendChild(heardEl);

    const altToggle = document.createElement('button');
    altToggle.type = 'button';
    altToggle.className = 'btn btn-ghost btn-full';
    altToggle.style.marginTop = '8px';
    altToggle.textContent = showAlts ? '다른 표현 접기' : '같은 뜻, 다른 말투 여러 개 보기';
    altToggle.onclick = () => {
      showAlts = !showAlts;
      draw();
    };
    card.appendChild(altToggle);

    if (showAlts) {
      const altBox = document.createElement('div');
      altBox.className = 'alt-list';
      course.variations.forEach((v) => {
        const item = document.createElement('div');
        item.className = 'alt-item row between';
        item.innerHTML = `
          <div>
            <span class="alt-tag">${v.tag}</span>
            <strong class="${state.lang === 'ja' ? 'jp' : ''}">${v.text}</strong>
            <div class="sub" style="margin:2px 0 0;">${v.ko}</div>
          </div>
        `;
        const play = document.createElement('button');
        play.type = 'button';
        play.className = 'icon-btn';
        play.setAttribute('aria-label', `${v.text} 듣기`);
        play.textContent = '🔊';
        play.onclick = () => speakText(v.text, state.lang, state.ttsRate, showToast);
        item.appendChild(play);
        altBox.appendChild(item);
      });
      card.appendChild(altBox);
    }

    root.appendChild(card);
  }

  draw();
}
