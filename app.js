const menu = document.querySelector('#lesson-menu');
const lessonView = document.querySelector('#lesson');
const menuButton = document.querySelector('.menu-button');
const savedKey = 'bit-a-bit.completed.v1';
const completed = new Set();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const weights = [8, 4, 2, 1];
let currentLesson;
let redrawLab = null;

try {
  const saved = JSON.parse(localStorage.getItem(savedKey));
  if (Array.isArray(saved)) {
    saved.filter(id => lessons.some(lesson => lesson.id === id)).forEach(id => completed.add(id));
  }
} catch {
  // El curso también funciona cuando el navegador bloquea el almacenamiento.
}

/* ---------- Utilidades visuales ---------- */

const iconPaths = {
  flask: '<path d="M9 3h6M10 3v6l-5.4 9.2A2 2 0 0 0 6.3 21h11.4a2 2 0 0 0 1.7-2.8L14 9V3"/><path d="M7.5 15h9"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.8 10.6c.6.6.8 1.3.8 2.4h6c0-1.1.2-1.8.8-2.4A6 6 0 0 0 12 3Z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  retry: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  'arrow-down': '<path d="M12 5v14M6 13l6 6 6-6"/>',
  trophy: '<path d="M8 4h8v6a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 14v3M8.5 20h7M10 17h4v3h-4Z"/>',
  home: '<path d="m4 11 8-7 8 7"/><path d="M6 9.5V20h12V9.5M10 20v-5h4v5"/>'
};

function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${iconPaths[name]}</svg>`;
}

function pad(number) {
  return String(number).padStart(2, '0');
}

function restartAnimation(element, className) {
  if (!element) return;
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

function keys(bits, extra = '') {
  return [...bits].map(bit => `<span class="key ${bit === '1' ? 'on' : ''} ${extra}">${bit}</span>`).join('');
}

const gateBodies = {
  AND: 'M0 -27H29C70 -27 70 27 29 27H0Z',
  OR: 'M0 -27C29 -29 47 -25 66 0C47 25 29 29 0 27Q25 0 0 -27Z',
  NOT: 'M0 -27L60 0L0 27Z'
};

function gateGroup(name, x = 0, y = 0) {
  const and = name === 'AND' || name === 'NAND';
  const xor = name === 'XOR' || name === 'XNOR';
  const inverted = ['NAND', 'NOR', 'XNOR', 'NOT'].includes(name);
  const body = name === 'NOT' ? 'NOT' : and ? 'AND' : 'OR';
  return `<g transform="translate(${x} ${y})">
    ${xor ? '<path class="gate-xor" d="M-9 -27Q16 0 -9 27"/>' : ''}
    <path class="gate-body" d="${gateBodies[body]}"/>
    ${inverted ? `<circle class="gate-body" cx="${name === 'NOT' || and ? 66 : 72}" cy="0" r="6"/>` : ''}
  </g>`;
}

function gateSvg(name, { wires = true } = {}) {
  const and = name === 'AND' || name === 'NAND';
  const inverted = ['NAND', 'NOR', 'XNOR', 'NOT'].includes(name);
  const outStart = inverted ? (name === 'NOT' || and ? 72 : 78) : and ? 60 : 66;
  const inputs = name === 'NOT' ? 'M-22 0H2' : 'M-22 -13H10M-22 13H10';
  return `<svg class="gate-svg" viewBox="${wires ? '-26 -34 130 68' : '-12 -31 92 62'}" aria-hidden="true" focusable="false">
    ${wires ? `<path class="gate-wires" d="${inputs}M${outStart} 0H100"/>` : ''}
    ${gateGroup(name)}
  </svg>`;
}

function circuitSvg() {
  const wire = (path, on) => `<path class="wire ${on ? 'on' : ''}" d="${path}"/>`;
  return `<svg class="circuit-svg" viewBox="0 0 310 150" aria-hidden="true" focusable="false">
    ${wire('M22 27H68', 1)}${wire('M22 53H68', 0)}${wire('M22 115H68', 0)}
    ${wire('M120 40H160V65H202', 0)}${wire('M132 115H160V91H202', 1)}${wire('M256 78H284', 1)}
    ${gateGroup('AND', 60, 40)}${gateGroup('NOT', 60, 115)}${gateGroup('OR', 190, 78)}
    <circle class="led on" cx="292" cy="78" r="8"/>
    <text x="4" y="32">A</text><text x="4" y="58">B</text><text x="4" y="120">C</text>
  </svg>`;
}

function bannerVisual(id) {
  switch (id) {
    case 'binario-decimal':
      return `<div class="viz">
        <div class="viz-weights">${weights.map(weight => `<span>×${weight}</span>`).join('')}</div>
        <div class="viz-keys">${keys('1101')}</div>
        <div class="viz-equation">8 + 4 + 0 + 1 = <strong>13</strong></div>
      </div>`;
    case 'decimal-binario':
      return `<div class="viz">
        <div class="viz-number">13<small>₁₀</small></div>
        <div class="viz-arrow">÷2 <i></i> ÷2 <i></i> ÷2 <i></i> ÷2</div>
        <div class="viz-keys">${keys('1101')}</div>
      </div>`;
    case 'representaciones':
      return `<div class="viz viz-bases">${[['BIN', '1010 1011', 2], ['OCT', '253', 8], ['DEC', '171', 10], ['HEX', 'AB', 16]]
        .map(([tag, value, base]) => `<div data-base="${base}"><span>${tag}</span><strong>${value}</strong></div>`).join('')}</div>`;
    case 'compuertas':
      return `<div class="viz viz-gates">${['AND', 'OR', 'NOT'].map(gate => `<figure>${gateSvg(gate)}<figcaption>${gate}</figcaption></figure>`).join('')}</div>`;
    case 'compuertas-derivadas':
      return `<div class="viz viz-gates viz-gates-4">${['XOR', 'NAND', 'NOR', 'XNOR'].map(gate => `<figure>${gateSvg(gate)}<figcaption>${gate}</figcaption></figure>`).join('')}</div>`;
    case 'circuitos':
      return `<div class="viz">${circuitSvg()}<div class="viz-equation">Y = (A AND B) OR (NOT C)</div></div>`;
    default:
      return '';
  }
}

function conceptExtra(lesson) {
  switch (lesson.id) {
    case 'bits':
    case 'binario-decimal':
      return `<div class="weight-key" role="img" aria-label="Pesos de izquierda a derecha: 8 es 2 elevado a 3, 4 es 2 elevado a 2, 2 es 2 elevado a 1 y 1 es 2 elevado a 0">
        ${weights.map((weight, position) => `<span><b>${weight}</b><small>2<sup>${3 - position}</sup></small></span>`).join('')}</div>`;
    case 'decimal-binario':
      return `<div class="residue-order" role="img" aria-label="Ejemplo con 13: el primer residuo ocupa la posición de la derecha y el último la de la izquierda. Resultado 1101.">
        ${[['1', '4.º'], ['1', '3.º'], ['0', '2.º'], ['1', '1.º']].map(([bit, order], index) => `<span class="${index === 3 ? 'first' : ''}"><b>${bit}</b><small>${order}</small></span>`).join('')}
        <p>← cada residuo nuevo entra por la izquierda</p></div>`;
    case 'representaciones':
      return `<div class="group-demo" role="img" aria-label="10101011 se agrupa en 1010 y 1011, que en hexadecimal valen A y B">
        <span><b>1010</b><small>↓</small><i>A</i></span><span><b>1011</b><small>↓</small><i>B</i></span></div>`;
    case 'compuertas':
      return `<div class="signal-legend" role="img" aria-label="Señal activa: 1, en verde. Señal inactiva: 0, en gris.">
        <span class="on"><i></i>1 · activa</span><span><i></i>0 · inactiva</span></div>`;
    case 'compuertas-derivadas':
      return `<div class="invert-demo" role="img" aria-label="OR con un círculo a la salida se convierte en NOR">
        <figure>${gateSvg('OR')}<figcaption>OR</figcaption></figure><span>+ ○ =</span>
        <figure>${gateSvg('NOR')}<figcaption>NOR</figcaption></figure></div>`;
    case 'circuitos':
      return `<ol class="formula-steps">
        <li><span>1</span><code>X = A AND B</code></li>
        <li><span>2</span><code>Z = NOT C</code></li>
        <li><span>3</span><code>Y = X OR Z</code></li></ol>`;
    default:
      return '';
  }
}

function celebrate(origin) {
  if (reducedMotion.matches) return;
  const rect = origin.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.className = 'confetti';
  layer.setAttribute('aria-hidden', 'true');
  const colors = ['#5ef0c8', '#a99bff', '#ffbf47', '#5cc8ff', '#ff7a9a'];
  for (let index = 0; index < 42; index++) {
    const piece = document.createElement('i');
    piece.style.left = `${rect.left + rect.width / 2}px`;
    piece.style.top = `${rect.top + rect.height / 2}px`;
    piece.style.background = colors[index % colors.length];
    piece.style.setProperty('--x', `${(Math.random() - 0.5) * 560}px`);
    piece.style.setProperty('--y', `${-140 - Math.random() * 220}px`);
    piece.style.setProperty('--r', `${Math.random() * 720 - 360}deg`);
    piece.style.animationDelay = `${Math.random() * 90}ms`;
    layer.append(piece);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 1700);
}

/* ---------- Navegación ---------- */

function renderNavigation() {
  menu.innerHTML = modules.map((module, moduleIndex) => {
    const items = lessons.filter(lesson => lesson.module === moduleIndex);
    const done = items.filter(lesson => completed.has(lesson.id)).length;
    return `<section class="nav-module" data-module="${moduleIndex}">
      <h2><span class="module-icon" aria-hidden="true">${moduleIndex ? gateSvg('AND', { wires: false }) : '01'}</span>
        <span><small>Módulo ${module.icon}</small>${module.title}</span>
        <span class="module-count" aria-hidden="true">${done}/${items.length}</span></h2>
      <ol>${items.map(lesson => {
        const index = lessons.indexOf(lesson);
        const isDone = completed.has(lesson.id);
        return `<li class="${isDone ? 'is-complete' : ''}"><a href="#${lesson.id}" ${lesson === currentLesson ? 'aria-current="page"' : ''}>
          <span class="lesson-number" aria-hidden="true">${isDone ? icon('check') : pad(index + 1)}</span>
          <span>${lesson.title}${isDone ? '<span class="sr-only">, completada</span>' : ''}</span>
        </a></li>`;
      }).join('')}</ol>
    </section>`;
  }).join('');
  document.querySelector('#progress').value = completed.size;
  document.querySelector('#progress-text').textContent = `${completed.size} / ${lessons.length} lecciones`;
  document.querySelector('#progress-segments').innerHTML = lessons.map(lesson => `<i data-module="${lesson.module}"
    class="${completed.has(lesson.id) ? 'done' : ''} ${lesson === currentLesson ? 'current' : ''}"></i>`).join('');
}

function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
}

menuButton.addEventListener('click', () => {
  menuButton.setAttribute('aria-expanded', String(menuButton.getAttribute('aria-expanded') === 'false'));
});

document.querySelector('#course-nav').addEventListener('keyup', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuButton.focus();
  }
});

menu.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (link?.hash === location.hash) {
    event.preventDefault();
    focusLesson();
  }
});

function focusLesson() {
  closeMenu();
  document.querySelector('#lesson-title').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

/* ---------- Lección ---------- */

function renderLesson(focus = false) {
  const lesson = lessons.find(item => '#' + item.id === location.hash) || lessons[0];
  if (lesson === currentLesson) {
    if (focus) focusLesson();
    return;
  }
  currentLesson = lesson;
  redrawLab = null;
  const index = lessons.indexOf(lesson);
  const first = index === 0;
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  const module = modules[lesson.module];
  const exerciseCount = lessons.reduce((sum, item) => sum + item.practice.length, 0);
  document.title = first ? 'Bit a Bit · Lógica digital' : `${lesson.title} · Bit a Bit`;
  closeMenu();
  renderNavigation();
  lessonView.dataset.module = lesson.module;
  lessonView.innerHTML = `
    <div class="breadcrumbs"><span>Curso</span><span aria-hidden="true">›</span><span>${module.title}</span><span aria-hidden="true">›</span><strong>Lección ${pad(index + 1)}</strong></div>
    ${first ? `<div class="hero">
      <img src="./assets/hero-bits.webp" alt="" width="1120" height="747" fetchpriority="high">
      <div class="hero-copy">
        <span class="hero-tag"><i aria-hidden="true"></i> NÚMEROS BINARIOS</span>
        <h1 id="lesson-title" tabindex="-1">Todo empieza<br>con un <em>bit.</em></h1>
        <p>Descubre cómo dos dígitos pueden representar números y dar vida a los circuitos digitales.</p>
        <div class="hero-actions">
          <button type="button" class="button primary" id="start-lab">Probar los bits ${icon('arrow-down')}</button>
          <ul class="hero-stats">
            <li><b>${lessons.length}</b> lecciones</li>
            <li><b>${exerciseCount}</b> ejercicios</li>
            <li><b>${modules.length}</b> módulos</li>
          </ul>
        </div>
      </div>
    </div>
    <div class="lesson-intro">
      <span class="eyebrow"><span></span> LECCIÓN ${pad(index + 1)}</span>
      <h2>${lesson.title}</h2>
      <p>${lesson.intro}</p>
    </div>` : `<div class="lesson-banner">
      <div class="banner-copy">
        <span class="hero-tag"><i aria-hidden="true"></i> MÓDULO ${module.icon} · LECCIÓN ${pad(index + 1)}</span>
        <h1 id="lesson-title" tabindex="-1">${lesson.title}</h1>
        <p>${lesson.intro}</p>
        <ul class="banner-meta">
          <li>${icon('flask')} Laboratorio interactivo</li>
          <li>${icon('target')} ${lesson.practice.length} ejercicios</li>
          ${completed.has(lesson.id) ? `<li class="is-done">${icon('check')} Completada</li>` : ''}
        </ul>
      </div>
      <div class="banner-visual" aria-hidden="true">${bannerVisual(lesson.id)}</div>
    </div>`}
    <div class="lesson-grid">
      <section class="card lab" aria-labelledby="lab-title">
        <div class="card-heading">
          <div class="card-icon" aria-hidden="true">${icon('flask')}</div>
          <div><span class="kicker">Paso 1 · Explora</span><h2 id="lab-title" tabindex="-1">${lesson.lab}</h2><p>${lesson.instruction}</p></div>
          <span class="live"><i aria-hidden="true"></i> En vivo</span>
        </div>
        <div id="lab-content"></div>
      </section>
      <aside class="lesson-aside">
        <section class="card concept">
          <div class="card-heading">
            <span class="card-icon" aria-hidden="true">${icon('layers')}</span>
            <div><span class="kicker">Paso 2 · Comprende</span><h2>${lesson.concept}</h2></div>
          </div>
          <p>${lesson.note}</p>
          ${conceptExtra(lesson)}
        </section>
        <section class="tip"><span class="tip-icon" aria-hidden="true">${icon('bulb')}</span><div><h2>Recuerda</h2><p>${lesson.tip}</p></div></section>
      </aside>
    </div>
    <section class="card practice" aria-labelledby="practice-title">
      <div class="card-heading">
        <div class="card-icon" aria-hidden="true">${icon('target')}</div>
        <div><span class="kicker">Paso 3 · Practica</span><h2 id="practice-title">Ponlo en práctica</h2><p>Responde y revisa la solución paso a paso.</p></div>
        <span class="score" aria-hidden="true"></span>
      </div>
      <div id="questions"></div>
    </section>
    <nav class="lesson-footer" aria-label="Navegación entre lecciones">
      ${previous ? `<a class="button secondary" href="#${previous.id}">${icon('arrow-left')} Anterior</a>` : '<span></span>'}
      ${next
        ? `<a class="next-card" href="#${next.id}"><span><small>Siguiente · Lección ${pad(index + 2)}</small><strong>${next.title}</strong></span>${icon('arrow-right')}</a>`
        : `<a class="next-card" href="#bits"><span><small>Fin del curso</small><strong>Volver al inicio</strong></span>${icon('home')}</a>`}
    </nav>`;

  document.querySelector('#start-lab')?.addEventListener('click', () => {
    const target = document.querySelector('#lab-title');
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });
  const lab = document.querySelector('#lab-content');
  const labs = [showBits, showBinaryConversion, showDecimalConversion, showRepresentations, showGates, showGates, showCircuit];
  labs[index](lab, index === 5);
  showPractice(lesson);
  if (focus) focusLesson();
}

function showPractice(lesson) {
  const questions = document.querySelector('#questions');
  const score = document.querySelector('.score');
  const solved = new Set();
  const total = lesson.practice.length;
  score.innerHTML = lesson.practice.map(() => '<i></i>').join('') + `<b>0/${total}</b>`;
  questions.innerHTML = lesson.practice.map((question, index) => `
    <form class="question">
      <fieldset>
        <legend><span class="challenge-counter">Ejercicio ${index + 1} de ${total}</span>${question.prompt}</legend>
        <div class="choices">${question.options.map((option, choice) => `<label>
          <input type="radio" name="answer" value="${choice}" required><span><b aria-hidden="true">${String.fromCharCode(65 + choice)}</b>${option}</span>
        </label>`).join('')}</div>
      </fieldset>
      <button class="button check" type="submit">Comprobar ${icon('arrow-right')}</button>
      <div class="feedback" tabindex="-1" hidden></div>
    </form>`).join('');
  questions.insertAdjacentHTML('beforeend', '<div class="completion" role="status"></div>');

  questions.querySelectorAll('form').forEach((form, index) => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const question = lesson.practice[index];
      const picked = Number(new FormData(form).get('answer'));
      const right = picked === question.answer;
      const feedback = form.querySelector('.feedback');
      form.querySelectorAll('.choices label').forEach((label, choice) => {
        label.classList.toggle('is-right', right && choice === picked);
        label.classList.toggle('is-wrong', !right && choice === picked);
      });
      feedback.hidden = false;
      feedback.dataset.right = right;
      feedback.innerHTML = `<p class="feedback-title">${icon(right ? 'check' : 'retry')} ${right ? '¡Correcto!' : 'Revisa la solución y vuelve a intentarlo.'}</p>
        <ol class="solution" role="list">${question.steps.map(step => `<li>${step}</li>`).join('')}</ol>`;
      restartAnimation(feedback, 'pop');
      if (!right) restartAnimation(form.querySelector('.is-wrong'), 'shake');
      feedback.focus();
      if (!right || solved.has(index)) return;
      solved.add(index);
      form.classList.add('is-solved');
      score.querySelectorAll('i')[index].classList.add('on');
      score.querySelector('b').textContent = `${solved.size}/${total}`;
      if (solved.size !== total) return;
      completed.add(lesson.id);
      try {
        localStorage.setItem(savedKey, JSON.stringify([...completed]));
      } catch {
        // Durante esta visita el progreso sigue disponible.
      }
      renderNavigation();
      const next = lessons[lessons.indexOf(lesson) + 1];
      const completion = questions.querySelector('.completion');
      completion.innerHTML = `${icon('trophy')}<div><strong>${completed.size === lessons.length
        ? '¡Completaste las siete lecciones!'
        : '¡Lección completada!'}</strong>
        ${next ? `<a href="#${next.id}">Continúa con «${next.title}» ${icon('arrow-right')}</a>` : `<a href="#bits">Volver al inicio ${icon('home')}</a>`}</div>`;
      celebrate(completion);
    });
  });
}

/* ---------- Laboratorios ---------- */

function showBits(lab) {
  const bits = [1, 0, 1, 1];
  lab.innerHTML = `<div class="stage bits-stage">
    <div class="bit-board">${weights.map((weight, index) => `
      <div class="bit-column"><span class="bit-weight">PESO ${weight}<small>2<sup>${3 - index}</sup></small></span>
        <button type="button" class="bit-switch" aria-label="Bit de peso ${weight}" aria-pressed="false"></button>
        <span class="bit-product"></span>
      </div>`).join('')}</div>
    <div class="bit-total" role="status">
      <span class="bit-expression"></span>
      <span class="result"><span>DECIMAL</span><strong></strong></span>
    </div>
    <div class="range-caption" aria-hidden="true"><span>Los 16 valores posibles con 4 bits</span><span>0 – 15</span></div>
    <div class="range-meter" aria-hidden="true">${Array.from({ length: 16 }, (_, value) => `<span><i></i><small>${value}</small></span>`).join('')}</div>
  </div>`;
  const buttons = [...lab.querySelectorAll('.bit-switch')];
  const products = [...lab.querySelectorAll('.bit-product')];
  const cells = [...lab.querySelectorAll('.range-meter span')];
  const result = lab.querySelector('.result strong');

  function update() {
    const terms = bits.map((bit, index) => bit * weights[index]);
    const total = terms.reduce((sum, value) => sum + value, 0);
    buttons.forEach((button, index) => {
      button.textContent = bits[index];
      button.setAttribute('aria-pressed', Boolean(bits[index]));
      products[index].textContent = `${bits[index]} × ${weights[index]} = ${terms[index]}`;
      products[index].classList.toggle('on', Boolean(bits[index]));
    });
    lab.querySelector('.bit-expression').innerHTML = `<b>${bits.join('')}<sub>2</sub></b><span class="eq">=</span>${terms
      .map((term, index) => `<span class="term ${bits[index] ? 'on' : ''}">${term}</span>`).join('<span class="plus">+</span>')}`;
    result.textContent = total;
    cells.forEach((cell, value) => {
      cell.classList.toggle('filled', value < total);
      cell.classList.toggle('current', value === total);
    });
  }

  buttons.forEach((button, index) => button.addEventListener('click', () => {
    bits[index] = 1 - bits[index];
    update();
    restartAnimation(result, 'pop');
  }));
  update();
}

function addStepper(lab, describe) {
  lab.insertAdjacentHTML('beforeend', `<div class="step-content" aria-live="polite"></div>
    <div class="stepper">
      <button type="button" class="button secondary step-back" aria-label="Paso anterior">${icon('arrow-left')}</button>
      <span class="step-info"><span class="step-count"></span><span class="step-dots" aria-hidden="true"></span></span>
      <button type="button" class="button step-next" aria-label="Siguiente paso">${icon('arrow-right')}</button>
    </div>`);
  const content = lab.querySelector('.step-content');
  const previous = lab.querySelector('.step-back');
  const next = lab.querySelector('.step-next');
  let step = 0;
  let length = 0;

  function update() {
    content.innerHTML = describe(step);
    previous.disabled = step === 0;
    next.disabled = step >= length - 1;
    lab.querySelector('.step-count').textContent = length ? `Paso ${step + 1} de ${length}` : 'Sin pasos';
    lab.querySelector('.step-dots').innerHTML = Array.from({ length },
      (_, index) => `<i class="${index < step ? 'done' : index === step ? 'current' : ''}"></i>`).join('');
  }

  previous.addEventListener('click', () => {
    step--;
    update();
    if (previous.disabled) next.focus();
  });
  next.addEventListener('click', () => {
    step++;
    update();
    if (next.disabled) previous.focus();
  });
  return {
    reset(count) {
      step = 0;
      length = count;
      update();
    },
    update
  };
}

function showBinaryConversion(lab) {
  lab.innerHTML = `<label class="field">Número binario <select>
    <option>1101</option><option>0110</option><option>1001</option><option>1111</option><option>0000</option>
    </select></label>`;
  const select = lab.querySelector('select');
  const stepper = addStepper(lab, step => {
    const digits = [...select.value].map(Number);
    const terms = digits.map((bit, index) => bit * weights[index]);
    const partial = terms.slice(0, step + 1);
    return `<div class="stage stage-pad"><div class="place-grid">${weights.map((weight, index) => `
      <div class="${index === step ? 'active-cell' : index < step ? 'done-cell' : 'pending-cell'}"><small>2<sup>${3 - index}</sup> = ${weight}</small>
        <span class="key ${digits[index] ? 'on' : ''}">${digits[index]}</span><span class="product">${index <= step ? `= ${terms[index]}` : '…'}</span></div>`).join('')}</div></div>
      <p class="step-caption"><strong>${digits[step]} × ${weights[step]} = ${terms[step]}.</strong>
      ${step === 3 ? 'Resultado final' : 'Suma parcial'}: ${partial.join(' + ')} = <b>${partial.reduce((sum, value) => sum + value, 0)}</b>.</p>`;
  });
  select.addEventListener('change', () => stepper.reset(weights.length));
  stepper.reset(weights.length);
}

function showDecimalConversion(lab) {
  lab.innerHTML = '<label class="field">Número decimal <input type="text" inputmode="numeric" value="13" maxlength="3" aria-describedby="decimal-error"></label><p class="input-error" id="decimal-error" role="status"></p>';
  const input = lab.querySelector('input');
  let divisions = [];
  const stepper = addStepper(lab, step => {
    if (!divisions.length) return '';
    const shown = divisions.slice(0, step + 1);
    const built = shown.map(row => row.remainder).reverse();
    return `<div class="stage stage-pad">
      <div class="division-grid">${shown.map(({ number, quotient, remainder }, index) => `
        <div class="${step === index ? 'active-cell' : ''}"><b>${number} ÷ 2</b><span>Cociente ${quotient}</span><span>Residuo <strong class="key mini ${remainder ? 'on' : ''}">${remainder}</strong></span><small class="bit-place" aria-hidden="true">→ 2<sup>${index}</sup></small></div>`).join('')}</div>
      <div class="binary-build" aria-hidden="true"><span class="build-label">Binario</span><div>${built
        .map((bit, index) => `<span class="key ${bit ? 'on' : ''} ${index === 0 ? 'new' : ''}">${bit}</span>`).join('')}</div></div>
    </div>
    <p class="step-caption">${step === divisions.length - 1 ? 'Resultado en binario' : 'Bits encontrados de derecha a izquierda (colocados en su posición)'}:
    <b class="mono">${built.join('')}</b></p>`;
  });

  function update() {
    const valid = /^\d{1,3}$/.test(input.value) && Number(input.value) <= 255;
    input.setAttribute('aria-invalid', !valid);
    lab.querySelector('.input-error').textContent = valid ? '' : 'Escribe un entero entre 0 y 255.';
    divisions = [];
    if (valid) {
      let number = Number(input.value);
      do {
        const quotient = Math.floor(number / 2);
        divisions.push({ number, quotient, remainder: number % 2 });
        number = quotient;
      } while (number > 0);
    }
    stepper.reset(divisions.length);
  }

  input.addEventListener('input', update);
  update();
}

const bases = [
  { radix: 2, title: 'Binario', digits: /^[01]+$/ },
  { radix: 8, title: 'Octal', digits: /^[0-7]+$/ },
  { radix: 10, title: 'Decimal', digits: /^\d+$/ },
  { radix: 16, title: 'Hexadecimal', digits: /^[\dA-F]+$/i }
];

function groupBits(binary, size) {
  const length = Math.ceil(binary.length / size) * size;
  const padded = binary.padStart(length, '0');
  return Array.from({ length: length / size }, (_, index) => padded.slice(index * size, (index + 1) * size));
}

function showRepresentations(lab) {
  lab.innerHTML = `
    <div class="fields">
      <label class="field">Base de entrada <select>${bases.map(base => `<option value="${base.radix}" ${base.radix === 10 ? 'selected' : ''}>${base.title} (${base.radix})</option>`).join('')}</select></label>
      <label class="field">Valor <input type="text" value="171" maxlength="8" autocomplete="off" spellcheck="false" aria-describedby="base-error"></label>
    </div><p class="input-error" id="base-error" role="status"></p>
    <div class="representation-results" aria-live="polite"></div>`;
  const select = lab.querySelector('select');
  const input = lab.querySelector('input');
  const results = lab.querySelector('.representation-results');
  let lastValue = 171;

  function update() {
    const base = bases.find(option => option.radix === Number(select.value));
    const raw = input.value.trim();
    const number = parseInt(raw, base.radix);
    const valid = base.digits.test(raw) && number <= 255;
    input.setAttribute('aria-invalid', !valid);
    lab.querySelector('.input-error').textContent = valid ? '' : `Usa dígitos de base ${base.radix} y un valor equivalente a 0–255.`;
    if (!valid) {
      results.innerHTML = '';
      return;
    }
    lastValue = number;
    const binary = number.toString(2).padStart(8, '0');
    results.innerHTML = `<div class="base-grid">${bases.map(({ title, radix }) => `
      <div data-base="${radix}" class="${radix === base.radix ? 'is-input' : ''}"><small>${title} · base ${radix}</small><b>${radix === 2 ? binary : number.toString(radix).toUpperCase()}</b>${radix === base.radix ? '<span class="input-badge">Entrada</span>' : ''}</div>`).join('')}</div>
      ${[[3, 'Octal', 8], [4, 'Hexadecimal', 16]].map(([size, label, radix]) => `<div class="group-row" data-base="${radix}">
        <strong>${label}<small>Grupos de ${size} bits</small></strong><div>${groupBits(binary, size).map(group => `
        <span><b>${group}</b><small aria-hidden="true">↓</small><b class="digit">${parseInt(group, 2).toString(2 ** size).toUpperCase()}</b></span>`).join('')}</div>
      </div>`).join('')}`;
  }

  select.addEventListener('change', () => {
    input.value = lastValue.toString(Number(select.value)).toUpperCase();
    update();
  });
  input.addEventListener('input', update);
  update();
}

const gates = {
  AND: { compute: (a, b) => a & b, rule: 'Las dos entradas tienen que valer 1.' },
  OR: { compute: (a, b) => a | b, rule: 'Al menos una entrada tiene que valer 1.' },
  NOT: { compute: a => 1 - a, rule: 'La salida invierte el valor de A.' },
  XOR: { compute: (a, b) => a ^ b, rule: 'Las entradas tienen que ser distintas.' },
  NAND: { compute: (a, b) => 1 - (a & b), rule: 'Invierte la salida de AND.' },
  NOR: { compute: (a, b) => 1 - (a | b), rule: 'Invierte la salida de OR.' },
  XNOR: { compute: (a, b) => 1 - (a ^ b), rule: 'Las entradas tienen que ser iguales.' }
};

function addSignalControls(lab, values, update) {
  const buttons = [...lab.querySelectorAll('.signal-button')];
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    values[index] = 1 - values[index];
    update();
  }));
  return () => buttons.forEach((button, index) => {
    button.querySelector('strong').textContent = values[index];
    button.setAttribute('aria-pressed', Boolean(values[index]));
  });
}

function signalButtons(inputs) {
  return `<div class="signal-controls">${inputs.map(name => `
    <button class="signal-button" type="button" aria-label="Entrada ${name}" aria-pressed="false"><span class="signal-name">${name}</span><span class="toggle" aria-hidden="true"><i></i></span><strong></strong></button>`).join('')}</div>`;
}

/* ---------- Dibujo de circuitos ---------- */

const palette = {
  on: '#5ef0c8',
  onText: '#8ff7da',
  off: '#4a5b85',
  offText: '#9aa8c6',
  pending: '#34446e',
  gate: '#18234a',
  gateStroke: '#8190b6',
  focus: '#b4a7ff',
  focusFill: '#2a2862'
};
const monoFont = '"IBM Plex Mono", Consolas, monospace';

function canvasContext(canvas, description) {
  canvas.setAttribute('aria-label', description);
  const context = canvas.getContext('2d');
  context.setTransform(2, 0, 0, 2, 0, 0);
  context.clearRect(0, 0, canvas.width / 2, canvas.height / 2);
  context.lineWidth = 2.8;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  return context;
}

function wire(context, value, points, pending = false) {
  context.save();
  if (pending) {
    context.setLineDash([3, 7]);
    context.strokeStyle = palette.pending;
  } else if (value) {
    context.strokeStyle = palette.on;
    context.shadowColor = palette.on;
    context.shadowBlur = 10;
    context.lineWidth = 3.4;
  } else {
    context.strokeStyle = palette.off;
  }
  context.beginPath();
  points.forEach(([x, y], index) => index ? context.lineTo(x, y) : context.moveTo(x, y));
  context.stroke();
  context.restore();
}

function signalLabel(context, x, y, label, value) {
  context.save();
  context.font = `600 17px ${monoFont}`;
  const width = context.measureText(label).width;
  context.fillStyle = value ? 'rgba(94, 240, 200, .14)' : 'rgba(255, 255, 255, .05)';
  context.strokeStyle = value ? 'rgba(94, 240, 200, .5)' : 'rgba(255, 255, 255, .14)';
  context.lineWidth = 1.2;
  context.beginPath();
  if (context.roundRect) context.roundRect(x - 8, y - 18, width + 16, 25, 8);
  else context.rect(x - 8, y - 18, width + 16, 25);
  context.fill();
  context.stroke();
  context.fillStyle = value ? palette.onText : palette.offText;
  context.fillText(label, x, y);
  context.restore();
}

function led(context, x, y, value) {
  context.save();
  if (value) {
    context.shadowColor = palette.on;
    context.shadowBlur = 24;
  }
  context.fillStyle = value ? palette.on : '#16213f';
  context.strokeStyle = value ? '#d6fff2' : palette.off;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(x, y, 10, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.restore();
}

function gateShape(context, name, x, y, highlighted = false) {
  const inverted = ['NAND', 'NOR', 'XNOR', 'NOT'].includes(name);
  const and = name === 'AND' || name === 'NAND';
  const xor = name === 'XOR' || name === 'XNOR';
  context.save();
  context.translate(x, y);
  context.fillStyle = highlighted ? palette.focusFill : palette.gate;
  context.strokeStyle = highlighted ? palette.focus : palette.gateStroke;
  if (highlighted) {
    context.shadowColor = palette.focus;
    context.shadowBlur = 16;
  }
  context.beginPath();
  context.moveTo(0, -27);
  if (name === 'NOT') {
    context.lineTo(60, 0);
    context.lineTo(0, 27);
  } else if (and) {
    context.lineTo(29, -27);
    context.bezierCurveTo(70, -27, 70, 27, 29, 27);
    context.lineTo(0, 27);
  } else {
    context.bezierCurveTo(29, -29, 47, -25, 66, 0);
    context.bezierCurveTo(47, 25, 29, 29, 0, 27);
    context.quadraticCurveTo(25, 0, 0, -27);
  }
  context.closePath();
  context.fill();
  context.stroke();
  context.shadowBlur = 0;
  if (xor) {
    context.beginPath();
    context.moveTo(-9, -27);
    context.quadraticCurveTo(16, 0, -9, 27);
    context.stroke();
  }
  if (inverted) {
    context.beginPath();
    context.arc(name === 'NOT' || and ? 66 : 72, 0, 6, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  }
  context.fillStyle = highlighted ? '#efeaff' : '#a3b0cc';
  context.font = `700 ${name.length > 3 ? 9 : 10}px ${monoFont}`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(name, name === 'NOT' ? 19 : and ? 27 : 37, 1);
  context.restore();
}

function showGates(lab, derived) {
  const names = derived ? ['XOR', 'NAND', 'NOR', 'XNOR'] : ['AND', 'OR', 'NOT'];
  const values = [1, 0];
  let name = names[0];
  lab.innerHTML = `<div class="control-row">
      <div class="control-group"><span class="control-label">Compuerta</span>
        <div class="gate-picker" role="group" aria-label="Compuerta lógica">
        ${names.map(gate => `<button type="button" class="gate-choice" data-gate="${gate}" aria-pressed="false">${gateSvg(gate)}${gate}</button>`).join('')}</div>
      </div>
      <div class="control-group"><span class="control-label">Entradas</span>${signalButtons(['A', 'B'])}</div>
    </div>
    <canvas class="diagram" width="800" height="288" role="img"></canvas>
    <p class="step-caption gate-rule" role="status"></p>
    <div class="truth-table"></div>`;
  const buttons = [...lab.querySelectorAll('.gate-choice')];
  const canvas = lab.querySelector('canvas');
  const updateControls = addSignalControls(lab, values, update);

  function update() {
    const [a, b] = values;
    const gate = gates[name];
    const single = name === 'NOT';
    const y = gate.compute(a, b);
    const rows = single ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
    buttons.forEach(button => button.setAttribute('aria-pressed', button.dataset.gate === name));
    updateControls();
    lab.querySelectorAll('.signal-button')[1].hidden = single;
    const context = canvasContext(canvas, `Compuerta ${name} con A = ${a}${single ? '' : ', B = ' + b}. Y = ${y}.`);
    const inputY = single ? 68 : 54;
    wire(context, a, [[92, inputY], [191, inputY]]);
    signalLabel(context, 27, inputY + 6, `A ${a}`, a);
    if (!single) {
      wire(context, b, [[92, 82], [191, 82]]);
      signalLabel(context, 27, 88, `B ${b}`, b);
    }
    wire(context, y, [[241, 68], [312, 68]]);
    gateShape(context, name, 175, 68, true);
    led(context, 322, 68, y);
    signalLabel(context, 343, 74, `Y ${y}`, y);
    lab.querySelector('.gate-rule').textContent = `${gate.rule} Salida Y = ${y}.`;
    lab.querySelector('.truth-table').innerHTML = `<table><caption>Tabla de verdad · ${name}</caption>
      <thead><tr><th scope="col">A</th>${single ? '' : '<th scope="col">B</th>'}<th scope="col">Y</th></tr></thead>
      <tbody>${rows.map(row => {
        const active = a === row[0] && (single || b === row[1]);
        const output = gate.compute(...row);
        return `<tr class="${active ? 'active-row' : ''}">${row.map(bit => `<td><span class="bit ${bit ? 'on' : ''}">${bit}</span></td>`).join('')}
          <td class="out"><strong class="bit ${output ? 'on' : ''}">${output}</strong>${active ? '<span class="sr-only">, combinación actual</span><span class="now-tag" aria-hidden="true">ahora</span>' : ''}</td></tr>`;
      }).join('')}</tbody></table>`;
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    name = button.dataset.gate;
    update();
  }));
  redrawLab = update;
  update();
}

function showCircuit(lab) {
  const values = [1, 0, 0];
  lab.innerHTML = `<div class="control-row">
      <div class="control-group"><span class="control-label">Entradas</span>${signalButtons(['A', 'B', 'C'])}</div>
      <code class="formula">Y = (A AND B) OR (NOT C)</code>
    </div>
    <canvas class="diagram" width="936" height="420" role="img"></canvas>`;
  const canvas = lab.querySelector('canvas');
  const updateControls = addSignalControls(lab, values, () => stepper.update());
  const stepper = addStepper(lab, step => {
    const [a, b, c] = values;
    const x = gates.AND.compute(a, b);
    const z = gates.NOT.compute(c);
    const y = gates.OR.compute(x, z);
    const captions = [
      `AND recibe ${a} y ${b}. Su salida X es ${x}.`,
      `NOT invierte ${c}. Su salida Z es ${z}.`,
      `OR recibe X = ${x} y Z = ${z}. La salida final Y es ${y}.`
    ];
    updateControls();
    const context = canvasContext(canvas, `A = ${a}, B = ${b}, C = ${c}. ${captions[step]}`);
    wire(context, a, [[60, 47], [118, 47]]);
    wire(context, b, [[60, 75], [118, 75]]);
    wire(context, c, [[60, 153], [118, 153]]);
    wire(context, x, [[173, 61], [230, 61], [230, 91], [290, 91]]);
    wire(context, z, [[179, 153], [247, 153], [247, 120], [290, 120]], step < 1);
    wire(context, y, [[344, 105], [392, 105]], step < 2);
    signalLabel(context, 12, 53, `A ${a}`, a);
    signalLabel(context, 12, 81, `B ${b}`, b);
    signalLabel(context, 12, 159, `C ${c}`, c);
    signalLabel(context, 190, 47, `X ${x}`, x);
    if (step >= 1) signalLabel(context, 191, 180, `Z ${z}`, z);
    gateShape(context, 'AND', 114, 61, step === 0);
    gateShape(context, 'NOT', 114, 153, step === 1);
    gateShape(context, 'OR', 282, 105, step === 2);
    led(context, 402, 105, step === 2 && y);
    if (step === 2) signalLabel(context, 422, 111, `Y ${y}`, y);
    return `<p class="step-caption">${captions[step]}</p>`;
  });
  redrawLab = () => stepper.update();
  stepper.reset(3);
}

window.addEventListener('hashchange', () => {
  if (location.hash !== '#contenido') renderLesson(true);
});
renderLesson();
document.fonts?.ready.then(() => redrawLab?.());
