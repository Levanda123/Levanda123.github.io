/*--------------------------------------------------------------
# custom.js – CV svetainės JavaScript funkcionalumas
# Kontaktų forma: duomenų apdorojimas, validacija realiu laiku,
# telefono formatavimas ir formos išvalymas.
--------------------------------------------------------------*/
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    initContactForm();
    initSkillsModule();
  });

  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return; // ši svetainės dalis veikia tik kontaktų puslapyje

    const submitBtn = document.getElementById('submit-btn');
    const clearBtn = document.getElementById('clear-btn');
    const output = document.getElementById('form-output');
    const outputData = document.getElementById('output-data');
    const outputAverage = document.getElementById('output-average');

    /* ---------- Validacijos taisyklės ---------- */
    const NAME_RE = /^\p{L}+$/u;                       // tik raidės (įskaitant lietuviškas)
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;  // vardas@domenas.lt
    const PHONE_RE = /^\+370 6\d{2} \d{5}$/;           // +370 6xx xxxxx
    const RATING_RE = /^(10|[1-9])$/;                  // sveikas skaičius 1–10

    const required = (value) => (value ? '' : 'Šis laukas privalomas.');

    const fields = {
      vardas: {
        validate: (v) => required(v) || (NAME_RE.test(v) ? '' : 'Vardą gali sudaryti tik raidės.')
      },
      pavarde: {
        validate: (v) => required(v) || (NAME_RE.test(v) ? '' : 'Pavardę gali sudaryti tik raidės.')
      },
      email: {
        validate: (v) => required(v) || (EMAIL_RE.test(v) ? '' : 'Įveskite el. paštą tinkamu formatu (pvz., vardas@pastas.lt).')
      },
      telefonas: {
        validate: (v) => required(v) || (PHONE_RE.test(v) ? '' : 'Numeris turi atitikti formatą +370 6xx xxxxx.')
      },
      adresas: {
        validate: (v) => required(v)
      },
      klausimas1: { validate: validateRating },
      klausimas2: { validate: validateRating },
      klausimas3: { validate: validateRating }
    };

    function validateRating(v) {
      return required(v) || (RATING_RE.test(v) ? '' : 'Įveskite sveiką skaičių nuo 1 iki 10.');
    }

    // Susiejame kiekvieną lauką su jo elementais
    Object.keys(fields).forEach((id) => {
      fields[id].input = document.getElementById(id);
      fields[id].error = document.getElementById(id + '-error');
    });

    const touched = new Set(); // laukai, su kuriais vartotojas jau sąveikavo

    const valueOf = (id) => fields[id].input.value.trim();

    /* ---------- Klaidų rodymas realiu laiku ---------- */
    function updateField(id) {
      const field = fields[id];
      const message = field.validate(valueOf(id));
      const show = touched.has(id);

      field.error.textContent = show ? message : '';
      field.input.classList.toggle('is-invalid', show && message !== '');
      field.input.classList.toggle('is-valid', show && message === '');
      field.input.setAttribute('aria-invalid', show && message !== '' ? 'true' : 'false');
    }

    // „Siųsti“ aktyvus tik tada, kai visi laukai užpildyti ir be klaidų
    function updateSubmitState() {
      const allValid = Object.keys(fields).every((id) => fields[id].validate(valueOf(id)) === '');
      submitBtn.disabled = !allValid;
    }

    /* ---------- Telefono numerio formatavimas ---------- */
    function formatPhone(raw) {
      let digits = raw.replace(/\D/g, '');

      if (digits.startsWith('370')) {
        digits = digits.slice(3);              // pašaliname šalies kodą
      }
      digits = digits.replace(/^[^6]+/, '');   // lietuviški mobilieji prasideda 6 (nuimamas ir 8 / 0)
      digits = digits.slice(0, 8);             // 6xx xxxxx – daugiausia 8 skaitmenys

      if (digits.length === 0) return '';

      let result = '+370 ' + digits.slice(0, 3);
      if (digits.length > 3) result += ' ' + digits.slice(3);
      return result;
    }

    fields.telefonas.input.addEventListener('input', (e) => {
      e.target.value = formatPhone(e.target.value);
    });

    /* ---------- Įvykių klausytojai ---------- */
    Object.keys(fields).forEach((id) => {
      const input = fields[id].input;

      input.addEventListener('input', () => {
        touched.add(id);
        updateField(id);
        updateSubmitState();
      });

      input.addEventListener('blur', () => {
        touched.add(id);
        updateField(id);
      });
    });

    /* ---------- Formos pateikimas ---------- */
    form.addEventListener('submit', (event) => {
      event.preventDefault(); // puslapis neperkraunamas

      // papildoma apsauga, jei mygtukas kaip nors būtų paspaustas
      if (submitBtn.disabled) return;

      const formData = {
        vardas: valueOf('vardas'),
        pavarde: valueOf('pavarde'),
        elPastas: valueOf('email'),
        telefonas: valueOf('telefonas'),
        adresas: valueOf('adresas'),
        klausimas1: Number(valueOf('klausimas1')),
        klausimas2: Number(valueOf('klausimas2')),
        klausimas3: Number(valueOf('klausimas3'))
      };

      console.log(formData);
      renderOutput(formData);
    });

    /* ---------- Duomenų pateikimas puslapyje ---------- */
    function addLine(label, value, isEmail) {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = label + ': ';
      p.appendChild(strong);

      if (isEmail) {
        const a = document.createElement('a');
        a.href = 'mailto:' + value;
        a.textContent = value;
        p.appendChild(a);
      } else {
        p.appendChild(document.createTextNode(value));
      }
      outputData.appendChild(p);
    }

    function renderOutput(data) {
      outputData.replaceChildren();

      addLine('Vardas', data.vardas);
      addLine('Pavardė', data.pavarde);
      addLine('El. paštas', data.elPastas, true);
      addLine('Tel. Numeris', data.telefonas);
      addLine('Adresas', data.adresas);
      addLine('1 klausimo įvertinimas', String(data.klausimas1));
      addLine('2 klausimo įvertinimas', String(data.klausimas2));
      addLine('3 klausimo įvertinimas', String(data.klausimas3));

      const average = (data.klausimas1 + data.klausimas2 + data.klausimas3) / 3;
      outputAverage.textContent = data.vardas + ' ' + data.pavarde + ': ' + average.toFixed(2);

      output.hidden = false;
      output.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    /* ---------- Formos išvalymas ---------- */
    clearBtn.addEventListener('click', () => {
      form.reset();                       // išvalo visus laukus be puslapio perkrovimo
      touched.clear();
      Object.keys(fields).forEach(updateField);
      outputData.replaceChildren();
      outputAverage.textContent = '';
      output.hidden = true;
      updateSubmitState();
    });

    // pradinė būsena: „Siųsti“ neaktyvus
    updateSubmitState();
  }
  /*--------------------------------------------------------------
  # Įgūdžių pažangos modulis (skills.html)
  # Dinamiškos kortelės, būsenų keitimas, XP, lygis, progresas,
  # statistika ir būsenų saugojimas Local Storage.
  --------------------------------------------------------------*/
  function initSkillsModule() {
    const board = document.getElementById('skills-board');
    if (!board) return; // modulis veikia tik skills.html puslapyje

    /* ---------- Duomenys ---------- */
    const STORAGE_KEY = 'cvSkillsState';

    const STATUS_LABELS = {
      planned: 'Planuojama',
      learning: 'Mokomasi',
      done: 'Atlikta'
    };

    // Įgūdžių masyvas (8 įgūdžiai, XP 20–80, bendra suma 380 XP)
    const initialSkills = [
      { id: 'stm32',   name: 'Mikrokontrolerių programavimas (STM32)', status: 'planned',  xp: 60, icon: 'bi-cpu' },
      { id: 'python',  name: 'Python automatizavimas',                 status: 'planned',  xp: 30, icon: 'bi-filetype-py' },
      { id: 'js',      name: 'JavaScript',                             status: 'learning', xp: 40, icon: 'bi-braces' },
      { id: 'git',     name: 'Git ir GitHub',                          status: 'learning', xp: 30, icon: 'bi-github' },
      { id: 'build',   name: 'Kompiuterių surinkimas ir diagnostika',  status: 'done',     xp: 70, icon: 'bi-pc-display' },
      { id: 'kicad',   name: 'PCB projektavimas (KiCad)',              status: 'done',     xp: 60, icon: 'bi-motherboard' },
      { id: 'os',      name: 'Linux / Windows administravimas',        status: 'done',     xp: 50, icon: 'bi-terminal' },
      { id: 'matlab',  name: 'MATLAB duomenų vizualizacija',           status: 'done',     xp: 40, icon: 'bi-graph-up' }
    ];

    // Lygių ir rangų lentelė
    const LEVELS = [
      { level: 1, min: 0,   rank: 'Pradedantysis' },
      { level: 2, min: 50,  rank: 'Praktikantas' },
      { level: 3, min: 150, rank: 'Specialistas' },
      { level: 4, min: 300, rank: 'Profesionalas' }
    ];

    const el = {
      lists: {
        planned: document.getElementById('list-planned'),
        learning: document.getElementById('list-learning'),
        done: document.getElementById('list-done')
      },
      counts: {
        planned: document.getElementById('count-planned'),
        learning: document.getElementById('count-learning'),
        done: document.getElementById('count-done')
      },
      totalXp: document.getElementById('total-xp'),
      possibleXp: document.getElementById('possible-xp'),
      level: document.getElementById('current-level'),
      rank: document.getElementById('current-rank'),
      levelRows: document.querySelectorAll('#level-table tbody tr'),
      progress: document.getElementById('xp-progress'),
      progressValue: document.getElementById('xp-progress-value'),
      progressCaption: document.getElementById('progress-caption'),
      scaleStart: document.getElementById('scale-start'),
      scaleEnd: document.getElementById('scale-end'),
      statTotal: document.getElementById('stat-total'),
      statDone: document.getElementById('stat-done'),
      statPercent: document.getElementById('stat-percent')
    };

    let skills = loadSkills();

    /* ---------- Local Storage ---------- */
    // Įkelia išsaugotas būsenas; jei jų nėra ar jos netinkamos – naudoja pradinį masyvą
    function loadSkills() {
      const fresh = initialSkills.map((skill) => ({ ...skill }));

      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (saved && typeof saved === 'object') {
          fresh.forEach((skill) => {
            if (Object.prototype.hasOwnProperty.call(STATUS_LABELS, saved[skill.id])) {
              skill.status = saved[skill.id];
            }
          });
        }
      } catch (error) {
        // Local Storage nepasiekiamas arba duomenys sugadinti – paliekamos pradinės būsenos
      }
      return fresh;
    }

    // Išsaugo esamas įgūdžių būsenas naršyklės vietinėje saugykloje
    function saveSkills() {
      const state = {};
      skills.forEach((skill) => { state[skill.id] = skill.status; });

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (error) {
        // saugykla užpildyta arba išjungta – modulis toliau veikia be saugojimo
      }
    }

    /* ---------- Kortelių atvaizdavimas ---------- */
    function createSkillCard(skill) {
      const card = document.createElement('article');
      card.className = 'kanban-card';
      card.dataset.id = skill.id;
      card.dataset.xp = skill.xp;
      card.dataset.status = skill.status;

      const head = document.createElement('div');
      head.className = 'kanban-card-head';
      const icon = document.createElement('i');
      icon.className = 'bi ' + skill.icon;
      icon.setAttribute('aria-hidden', 'true');
      const title = document.createElement('h4');
      title.textContent = skill.name;
      head.append(icon, title);

      const meta = document.createElement('div');
      meta.className = 'kanban-card-meta';
      const badge = document.createElement('span');
      badge.className = 'status-badge';
      badge.textContent = STATUS_LABELS[skill.status];
      const xp = document.createElement('span');
      xp.className = 'xp-badge';
      xp.textContent = '+' + skill.xp + ' XP';
      meta.append(badge, xp);

      const label = document.createElement('label');
      label.className = 'status-label';
      label.htmlFor = 'status-' + skill.id;
      label.textContent = 'Keisti būseną';

      const select = document.createElement('select');
      select.className = 'status-select';
      select.id = 'status-' + skill.id;
      select.dataset.id = skill.id;
      Object.keys(STATUS_LABELS).forEach((status) => {
        const option = document.createElement('option');
        option.value = status;
        option.textContent = STATUS_LABELS[status];
        option.selected = status === skill.status;
        select.appendChild(option);
      });

      card.append(head, meta, label, select);
      return card;
    }

    // Išvalo lentos stulpelius ir iš naujo sugeneruoja korteles pagal masyvą
    function renderBoard(movedId) {
      Object.keys(el.lists).forEach((status) => el.lists[status].replaceChildren());

      skills.forEach((skill) => {
        const card = createSkillCard(skill);
        if (skill.id === movedId) card.classList.add('just-moved');
        el.lists[skill.status].appendChild(card);
      });

      Object.keys(el.counts).forEach((status) => {
        el.counts[status].textContent = el.lists[status].children.length;
      });
    }

    /* ---------- XP, lygis, rangas ---------- */
    // Bendras XP = tik „Atlikta“ būsenoje esančių įgūdžių taškai
    function calculateTotalXp() {
      return skills
        .filter((skill) => skill.status === 'done')
        .reduce((sum, skill) => sum + skill.xp, 0);
    }

    function calculatePossibleXp() {
      return skills.reduce((sum, skill) => sum + skill.xp, 0);
    }

    // Randa esamą lygį, rangą, kitą lygį ir progresą (0–100 %) iki jo
    function getLevelInfo(totalXp) {
      let index = 0;
      LEVELS.forEach((entry, i) => {
        if (totalXp >= entry.min) index = i;
      });

      const current = LEVELS[index];
      const next = LEVELS[index + 1] || null;
      const percent = next
        ? ((totalXp - current.min) / (next.min - current.min)) * 100
        : 100; // aukščiausias lygis – maksimalus progresas

      return { current, next, percent };
    }

    function updateSummary(totalXp, info) {
      el.totalXp.textContent = totalXp;
      el.possibleXp.textContent = calculatePossibleXp();
      el.level.textContent = info.current.level;
      el.rank.textContent = info.current.rank;

      el.levelRows.forEach((row) => {
        row.classList.toggle('current-level', Number(row.dataset.level) === info.current.level);
      });
    }

    function updateProgress(totalXp, info) {
      const percent = Math.round(info.percent * 10) / 10;
      el.progress.style.setProperty('--progress', percent + '%');
      el.progress.setAttribute('aria-valuenow', String(Math.round(percent)));

      if (info.next) {
        const left = info.next.min - totalXp;
        el.progressCaption.textContent =
          'Liko ' + left + ' XP iki ' + info.next.level + ' lygio (' + info.next.rank + ')';
        el.progressValue.textContent = totalXp + ' / ' + info.next.min + ' XP';
        el.scaleStart.textContent = info.current.level + ' lygis · ' + info.current.min + ' XP';
        el.scaleEnd.textContent = info.next.level + ' lygis · ' + info.next.min + ' XP';
        el.progress.setAttribute('aria-valuetext', percent + ' % kelio iki ' + info.next.level + ' lygio');
      } else {
        el.progressCaption.textContent = 'Pasiektas aukščiausias lygis – ' + info.current.rank;
        el.progressValue.textContent = totalXp + ' XP · maksimalus progresas';
        el.scaleStart.textContent = info.current.level + ' lygis · ' + info.current.min + ' XP';
        el.scaleEnd.textContent = 'Maksimalus lygis';
        el.progress.setAttribute('aria-valuetext', 'Maksimalus progresas');
      }
    }

    /* ---------- Statistika ---------- */
    function updateStats() {
      const total = skills.length;
      const done = skills.filter((skill) => skill.status === 'done').length;
      const percent = total === 0 ? 0 : Math.round((done / total) * 100);

      el.statTotal.textContent = total;
      el.statDone.textContent = done;
      el.statPercent.textContent = percent + '%';
    }

    /* ---------- Bendras modulio atnaujinimas ---------- */
    function refreshModule() {
      const totalXp = calculateTotalXp();
      const info = getLevelInfo(totalXp);
      updateSummary(totalXp, info);
      updateProgress(totalXp, info);
      updateStats();
    }

    /* ---------- Būsenos keitimas ---------- */
    function changeSkillStatus(id, newStatus) {
      const skill = skills.find((item) => item.id === id);
      if (!skill || !STATUS_LABELS[newStatus] || skill.status === newStatus) return;

      skill.status = newStatus;
      saveSkills();
      renderBoard(id);   // kortelė automatiškai perkeliama į atitinkamą stulpelį
      refreshModule();   // XP, lygis, rangas, progresas ir statistika perskaičiuojami

      // grąžiname fokusą į perkeltos kortelės pasirinkimą (patogumas klaviatūrai)
      const moved = document.getElementById('status-' + id);
      if (moved) moved.focus();
    }

    // Vienas klausytojas visai lentai (įvykių delegavimas)
    board.addEventListener('change', (event) => {
      const select = event.target.closest('.status-select');
      if (select) changeSkillStatus(select.dataset.id, select.value);
    });

    /* ---------- Pradinė būsena ---------- */
    renderBoard();
    refreshModule();
  }
})();