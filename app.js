const menu = document.querySelector('#lesson-menu');
const lessonView = document.querySelector('#lesson');
const menuButton = document.querySelector('.menu-button');
const savedKey = 'bit-a-bit.completed.v1';
const completed = new Set();
let currentLesson;

try {
  const saved = JSON.parse(localStorage.getItem(savedKey));
  if (Array.isArray(saved)) {
    saved.filter(id => lessons.some(lesson => lesson.id === id)).forEach(id => completed.add(id));
  }
} catch {
  // El curso también funciona cuando el navegador bloquea el almacenamiento.
}

function renderNavigation() {
  menu.innerHTML = modules.map((module, moduleIndex) => `
    <section class="nav-module">
      <h2><span class="module-icon" aria-hidden="true">${moduleIndex ? '↯' : '01'}</span>
        <span><small>Módulo ${module.icon}</small>${module.title}</span></h2>
      <ol>${lessons.map((lesson, index) => lesson.module === moduleIndex ? `
        <li><a href="#${lesson.id}" ${lesson === currentLesson ? 'aria-current="page"' : ''}>
          <span class="lesson-number ${completed.has(lesson.id) ? 'is-complete' : ''}" aria-hidden="true">${completed.has(lesson.id) ? '✓' : String(index + 1).padStart(2, '0')}</span>
          <span>${lesson.title}${completed.has(lesson.id) ? '<span class="sr-only">, completada</span>' : ''}</span>
        </a></li>` : '').join('')}</ol>
    </section>`).join('');
  document.querySelector('#progress').value = completed.size;
  document.querySelector('#progress-text').textContent = `${completed.size} / ${lessons.length} lecciones`;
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

function renderLesson(focus = false) {
  const lesson = lessons.find(item => '#' + item.id === location.hash) || lessons[0];
  if (lesson === currentLesson) {
    if (focus) focusLesson();
    return;
  }
  currentLesson = lesson;
  const index = lessons.indexOf(lesson);
  const first = index === 0;
  const next = lessons[index + 1];
  const module = modules[lesson.module];
  document.title = first ? 'Bit a Bit · Lógica digital' : `${lesson.title} · Bit a Bit`;
  closeMenu();
  renderNavigation();
  lessonView.innerHTML = `
    <div class="breadcrumbs"><span>Curso</span><span aria-hidden="true">›</span><span>${module.title}</span><span aria-hidden="true">›</span><strong>Lección ${String(index + 1).padStart(2, '0')}</strong></div>
    ${first ? `<div class="hero">
      <img src="./assets/hero-bits.webp" alt="" width="1120" height="747" fetchpriority="high">
      <div class="hero-copy">
        <span class="hero-tag"><i aria-hidden="true"></i> NÚMEROS BINARIOS</span>
        <h1 id="lesson-title" tabindex="-1">Todo empieza<br>con un <em>bit.</em></h1>
        <p>Descubre cómo dos dígitos pueden representar números y dar vida a los circuitos digitales.</p>
        <button type="button" class="button primary" id="start-lab">Probar los bits <span aria-hidden="true">↘</span></button>
      </div>
    </div>` : ''}
    <div class="lesson-intro">
      <span class="eyebrow"><span></span> LECCIÓN ${String(index + 1).padStart(2, '0')}</span>
      ${first ? `<h2>${lesson.title}</h2>` : `<h1 id="lesson-title" tabindex="-1">${lesson.title}</h1>`}
      <p>${lesson.intro}</p>
    </div>
    <div class="lesson-grid">
      <section class="card lab" aria-labelledby="lab-title">
        <div class="lab-heading">
          <div class="card-icon mint" aria-hidden="true">⚡</div>
          <div><h2 id="lab-title" tabindex="-1">${lesson.lab}</h2><p>${lesson.instruction}</p></div>
          <span class="live"><i aria-hidden="true"></i> En vivo</span>
        </div>
        <div id="lab-content"></div>
      </section>
      <aside class="lesson-aside">
        <section class="card concept">
          <span class="card-icon violet" aria-hidden="true">◇</span>
          <h2>${lesson.concept}</h2>
          <p>${lesson.note}</p>
          ${index < 2 ? `<div class="weight-key" aria-label="Potencias de 2 de izquierda a derecha">${[8, 4, 2, 1].map((weight, position) => `<span><b>${weight}</b><small>2<sup>${3 - position}</sup></small></span>`).join('')}</div>` : ''}
        </section>
        <section class="tip"><span aria-hidden="true">✦</span><div><h2>Recuerda</h2><p>${lesson.tip}</p></div></section>
      </aside>
    </div>
    <section class="card practice" aria-labelledby="practice-title">
      <div class="lab-heading"><div class="card-icon violet" aria-hidden="true">✓</div>
        <div><h2 id="practice-title">Ponlo en práctica</h2><p>Responde y revisa la solución paso a paso.</p></div>
      </div>
      <div id="questions"></div>
    </section>
    <nav class="lesson-footer" aria-label="Navegación entre lecciones">
      ${first ? '<span></span>' : `<a class="button secondary" href="#${lessons[index - 1].id}"><span aria-hidden="true">←</span> Anterior</a>`}
      ${next ? `<a class="button next" href="#${next.id}">Siguiente lección <span aria-hidden="true">→</span></a>` : '<a class="button next" href="#bits">Volver al inicio <span aria-hidden="true">↗</span></a>'}
    </nav>`;

  document.querySelector('#start-lab')?.addEventListener('click', () => {
    const target = document.querySelector('#lab-title');
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
  const lab = document.querySelector('#lab-content');
  const labs = [showBits, showBinaryConversion, showDecimalConversion, showRepresentations, showGates, showGates, showCircuit];
  labs[index](lab, index === 5);
  showPractice(lesson);
  if (focus) focusLesson();
}

function showPractice(lesson) {
  const questions = document.querySelector('#questions');
  const solved = new Set();
  questions.innerHTML = lesson.practice.map((question, index) => `
    <form class="question">
      <fieldset>
        <legend><span class="challenge-counter">Ejercicio ${index + 1} / ${lesson.practice.length}</span>${question.prompt}</legend>
        <div class="choices">${question.options.map((option, choice) => `<label>
          <input type="radio" name="answer" value="${choice}" required><span>${option}</span>
        </label>`).join('')}</div>
      </fieldset>
      <button class="button secondary" type="submit">Comprobar <span aria-hidden="true">→</span></button>
      <div class="feedback" tabindex="-1" hidden></div>
    </form>`).join('');
  questions.insertAdjacentHTML('beforeend', '<p class="completion" role="status"></p>');

  questions.querySelectorAll('form').forEach((form, index) => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const question = lesson.practice[index];
      const right = Number(new FormData(form).get('answer')) === question.answer;
      const feedback = form.querySelector('.feedback');
      feedback.hidden = false;
      feedback.dataset.right = right;
      feedback.innerHTML = `<p>${right ? '¡Correcto!' : 'Revisa la solución y vuelve a intentarlo.'}</p>
        <ol class="solution">${question.steps.map(step => `<li>${step}</li>`).join('')}</ol>`;
      feedback.focus();
      if (!right) return;
      solved.add(index);
      if (solved.size !== lesson.practice.length) return;
      completed.add(lesson.id);
      try {
        localStorage.setItem(savedKey, JSON.stringify([...completed]));
      } catch {
        // Durante esta visita el progreso sigue disponible.
      }
      renderNavigation();
      questions.querySelector('.completion').textContent = completed.size === lessons.length
        ? '¡Completaste las siete lecciones!'
        : '¡Lección completada!';
    });
  });
}

const weights = [8, 4, 2, 1];

function showBits(lab) {
  const bits = [1, 0, 1, 1];
  lab.innerHTML = `<div class="bit-board">${weights.map(weight => `
    <div class="bit-column"><span class="bit-weight">PESO ${weight}</span>
      <button type="button" class="bit-switch" aria-label="Bit de peso ${weight}" aria-pressed="false"></button>
      <span class="bit-product"></span>
    </div>`).join('')}</div>
    <div class="bit-total" role="status">
      <span class="bit-expression"></span>
      <span class="result"><span>DECIMAL</span><strong></strong></span>
    </div>`;
  const buttons = [...lab.querySelectorAll('.bit-switch')];
  const products = [...lab.querySelectorAll('.bit-product')];

  function update() {
    const terms = bits.map((bit, index) => bit * weights[index]);
    buttons.forEach((button, index) => {
      button.textContent = bits[index];
      button.setAttribute('aria-pressed', Boolean(bits[index]));
      products[index].textContent = `${bits[index]} × ${weights[index]} = ${terms[index]}`;
    });
    lab.querySelector('.bit-expression').innerHTML = `<b>${bits.join('')}<sub>2</sub></b><span>=</span>${terms.join(' + ')}`;
    lab.querySelector('.result strong').textContent = terms.reduce((sum, value) => sum + value, 0);
  }

  buttons.forEach((button, index) => button.addEventListener('click', () => {
    bits[index] = 1 - bits[index];
    update();
  }));
  update();
}

function addStepper(lab, describe) {
  lab.insertAdjacentHTML('beforeend', `<div class="step-content" aria-live="polite"></div>
    <div class="stepper">
      <button type="button" class="button secondary step-back" aria-label="Paso anterior">←</button>
      <span class="step-count"></span>
      <button type="button" class="button secondary step-next" aria-label="Siguiente paso">→</button>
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
    return `<div class="place-grid">${weights.map((weight, index) => `
      <div class="${index === step ? 'active-cell' : ''}"><small>2<sup>${3 - index}</sup> = ${weight}</small>
        <b>${digits[index]}</b><span>${index <= step ? terms[index] : '…'}</span></div>`).join('')}</div>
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
    return `<div class="division-grid">${shown.map(({ number, quotient, remainder }, index) => `
      <div class="${step === index ? 'active-cell' : ''}"><b>${number} ÷ 2</b><span>Cociente ${quotient}</span><span>Residuo <strong>${remainder}</strong></span></div>`).join('')}</div>
      <p class="step-caption">${step === divisions.length - 1 ? 'Resultado en binario' : 'Bits encontrados de derecha a izquierda (colocados en su posición)'}:
      <b class="mono">${shown.map(row => row.remainder).reverse().join('')}</b></p>`;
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
      <div><small>${title} · base ${radix}</small><b>${radix === 2 ? binary : number.toString(radix).toUpperCase()}</b></div>`).join('')}</div>
      ${[[3, 'Octal'], [4, 'Hexadecimal']].map(([size, label]) => `<div class="group-row">
        <strong>${label}</strong><div>${groupBits(binary, size).map(group => `
        <span><b>${group}</b><small>↓</small><b>${parseInt(group, 2).toString(2 ** size).toUpperCase()}</b></span>`).join('')}</div>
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
    <button class="signal-button" type="button" aria-label="Entrada ${name}" aria-pressed="false"><span>${name}</span><strong></strong></button>`).join('')}</div>`;
}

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

function wire(context, value, points) {
  context.strokeStyle = value ? '#087762' : '#8b97ae';
  context.beginPath();
  points.forEach(([x, y], index) => index ? context.lineTo(x, y) : context.moveTo(x, y));
  context.stroke();
}

function signalLabel(context, x, y, label, value) {
  context.fillStyle = value ? '#087762' : '#49556e';
  context.font = '600 18px monospace';
  context.fillText(label, x, y);
}

function gateShape(context, name, x, y, highlighted = false) {
  const inverted = ['NAND', 'NOR', 'XNOR', 'NOT'].includes(name);
  const and = name === 'AND' || name === 'NAND';
  const xor = name === 'XOR' || name === 'XNOR';
  context.save();
  context.translate(x, y);
  context.fillStyle = highlighted ? '#ccfaed' : '#f9fcff';
  context.strokeStyle = highlighted ? '#087762' : '#526483';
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
  context.restore();
}

function showGates(lab, derived) {
  const names = derived ? ['XOR', 'NAND', 'NOR', 'XNOR'] : ['AND', 'OR', 'NOT'];
  const values = [1, 0];
  let name = names[0];
  lab.innerHTML = `<div class="gate-picker" role="group" aria-label="Compuerta lógica">
    ${names.map(gate => `<button type="button" class="gate-choice" aria-pressed="false">${gate}</button>`).join('')}</div>
    ${signalButtons(['A', 'B'])}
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
    buttons.forEach(button => button.setAttribute('aria-pressed', button.textContent === name));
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
    wire(context, y, [[241, 68], [314, 68]]);
    signalLabel(context, 330, 74, `Y ${y}`, y);
    gateShape(context, name, 175, 68, true);
    lab.querySelector('.gate-rule').textContent = `${gate.rule} Salida Y = ${y}.`;
    lab.querySelector('.truth-table').innerHTML = `<table><caption>Tabla de verdad · ${name}</caption>
      <thead><tr><th scope="col">A</th>${single ? '' : '<th scope="col">B</th>'}<th scope="col">Y</th></tr></thead>
      <tbody>${rows.map(row => {
        const active = a === row[0] && (single || b === row[1]);
        return `<tr class="${active ? 'active-row' : ''}">${row.map(bit => `<td>${bit}</td>`).join('')}
          <td><strong>${gate.compute(...row)}</strong>${active ? '<span class="sr-only">, combinación actual</span>' : ''}</td></tr>`;
      }).join('')}</tbody></table>`;
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    name = button.textContent;
    update();
  }));
  update();
}

function showCircuit(lab) {
  const values = [1, 0, 0];
  lab.innerHTML = signalButtons(['A', 'B', 'C']) + '<canvas class="diagram" width="936" height="420" role="img"></canvas>';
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
    wire(context, step >= 1 && z, [[179, 153], [247, 153], [247, 120], [290, 120]]);
    wire(context, step === 2 && y, [[344, 105], [398, 105]]);
    signalLabel(context, 12, 53, `A ${a}`, a);
    signalLabel(context, 12, 81, `B ${b}`, b);
    signalLabel(context, 12, 159, `C ${c}`, c);
    signalLabel(context, 190, 50, `X ${x}`, x);
    if (step >= 1) signalLabel(context, 191, 176, `Z ${z}`, z);
    if (step === 2) signalLabel(context, 411, 111, `Y ${y}`, y);
    gateShape(context, 'AND', 114, 61, step === 0);
    gateShape(context, 'NOT', 114, 153, step === 1);
    gateShape(context, 'OR', 282, 105, step === 2);
    return `<p class="step-caption">${captions[step]}</p>`;
  });
  stepper.reset(3);
}

window.addEventListener('hashchange', () => {
  if (location.hash !== '#contenido') renderLesson(true);
});
renderLesson();
