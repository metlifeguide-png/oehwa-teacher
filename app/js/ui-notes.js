import { deleteNote, toggleNoteMastered } from './storage.js';
import { speakText } from './voice.js';

export function renderNotes({ root, state, showToast }) {
  let filter = 'pending';

  function draw() {
    const langNotes = state.notes.filter((n) => n.lang === state.lang);
    const list = langNotes.filter((n) => {
      if (filter === 'pending') return !n.mastered;
      if (filter === 'done') return n.mastered;
      return true;
    });

    root.innerHTML = '';

    const head = document.createElement('section');
    head.className = 'card';
    head.innerHTML = `
      <h1>교정노트</h1>
      <p class="sub">프리토크에서 막혔거나 고쳐 받은 문장이 자동으로 쌓입니다. 소리 내어 다시 말해 보세요.</p>
    `;

    const tabs = document.createElement('div');
    tabs.className = 'row';
    [
      ['pending', `복습할 문장 (${langNotes.filter((n) => !n.mastered).length})`],
      ['done', `익힌 문장 (${langNotes.filter((n) => n.mastered).length})`],
      ['all', `전체 (${langNotes.length})`],
    ].forEach(([key, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `chip ${filter === key ? 'active' : ''}`;
      b.textContent = label;
      b.onclick = () => {
        filter = key;
        draw();
      };
      tabs.appendChild(b);
    });
    head.appendChild(tabs);
    root.appendChild(head);

    if (list.length === 0) {
      const empty = document.createElement('section');
      empty.className = 'card';
      empty.innerHTML = `
        <p class="sub" style="margin:0;">
          ${langNotes.length === 0
            ? '아직 저장된 교정 문장이 없어요. 프리토크를 한 번 해보면 틀린 표현이 자동으로 여기에 모입니다.'
            : '이 목록에는 문장이 없어요.'}
        </p>
      `;
      root.appendChild(empty);
      return;
    }

    list.forEach((n) => {
      const card = document.createElement('section');
      card.className = 'card';
      card.innerHTML = `
        <div class="row between" style="margin-bottom:8px;">
          <span class="badge">${n.situation || '프리토크'} · ${n.date}</span>
          <span class="badge ${n.mastered ? 'on' : ''}">${n.mastered ? '익힘' : '복습 필요'}</span>
        </div>
        <div class="sub" style="margin-bottom:6px;">내가 한 말: "${n.said}"</div>
        <div class="${state.lang === 'ja' ? 'jp' : ''}" style="font-size:18px;font-weight:700;margin-bottom:6px;">${n.better}</div>
        ${n.alts?.length ? `<div class="sub" style="margin-bottom:6px;">다른 표현: ${n.alts.join(' · ')}</div>` : ''}
        ${n.tip ? `<div class="sub" style="margin-bottom:12px;">${n.tip}</div>` : ''}
      `;

      const row = document.createElement('div');
      row.className = 'row';

      const hearBtn = document.createElement('button');
      hearBtn.type = 'button';
      hearBtn.className = 'btn btn-ghost';
      hearBtn.textContent = '🔊 듣기';
      hearBtn.onclick = () => speakText(n.better, state.lang, state.ttsRate, showToast);

      const okBtn = document.createElement('button');
      okBtn.type = 'button';
      okBtn.className = `btn ${n.mastered ? 'btn-ghost' : 'btn-ok'}`;
      okBtn.textContent = n.mastered ? '다시 복습하기' : '이제 입에 붙었어요';
      okBtn.onclick = () => {
        toggleNoteMastered(state, n.id);
        draw();
      };

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-ghost';
      delBtn.textContent = '삭제';
      delBtn.onclick = () => {
        deleteNote(state, n.id);
        draw();
      };

      row.append(hearBtn, okBtn, delBtn);
      card.appendChild(row);
      root.appendChild(card);
    });
  }

  draw();
}
