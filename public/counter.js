(function () {
  const CFG = window.CounterConfig;

  // Подключаем шрифт
  function injectFontFace() {
    if (document.querySelector('style[data-counter-font]')) return;
    const style = document.createElement('style');
    style.setAttribute('data-counter-font', '');
    style.textContent = `@font-face{
      font-family:"${CFG.font.family}";
      src:url("${CFG.font.src}") format("woff2");
      font-weight:${CFG.font.weight};
      font-style:normal;
      font-display:swap;
    }`;
    document.head.appendChild(style);
  }

  function accentColor(prev, next) {
    if (prev == null || next == null) return CFG.styles.neutralColor;
    if (next > prev) return CFG.styles.upColor;
    if (next < prev) return CFG.styles.downColor;
    return CFG.styles.neutralColor;
  }

  // Одна «ячейка» цифры (без прокрутки)
  function createDigitCell({ size, stroke, strokeWidth, fill, letterSpacing }) {
    const cell = size;

    const root = document.createElement('div');
    root.className = 'cell';
    root.style.width = `${cell}px`;
    root.style.height = `${cell}px`;
    root.style.overflow = 'visible'; // чтобы свечение не резалось

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', cell);
    svg.setAttribute('height', cell);
    svg.setAttribute('viewBox', `0 0 ${cell} ${cell}`);
    svg.style.display = 'block';

    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const filterId = 'glow-' + Math.random().toString(36).slice(2);

    if (CFG.styles.glow.enabled) {
      const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
      filter.setAttribute('id', filterId);
      filter.setAttribute('x', '-120%');
      filter.setAttribute('y', '-120%');
      filter.setAttribute('width', '340%');
      filter.setAttribute('height', '340%');

      const blur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
      blur.setAttribute('in', 'SourceAlpha');
      blur.setAttribute('stdDeviation', String(CFG.styles.glow.blurStdDev));
      blur.setAttribute('result', 'blur');

      const flood = document.createElementNS('http://www.w3.org/2000/svg', 'feFlood');
      flood.setAttribute('flood-color', stroke);
      flood.setAttribute('flood-opacity', String(CFG.styles.glow.opacity));

      const comp = document.createElementNS('http://www.w3.org/2000/svg', 'feComposite');
      comp.setAttribute('in', 'flood');
      comp.setAttribute('in2', 'blur');
      comp.setAttribute('operator', 'in');
      comp.setAttribute('result', 'glow');

      const merge = document.createElementNS('http://www.w3.org/2000/svg', 'feMerge');
      const n1 = document.createElementNS('http://www.w3.org/2000/svg', 'feMergeNode');
      n1.setAttribute('in', 'glow');
      const n2 = document.createElementNS('http://www.w3.org/2000/svg', 'feMergeNode');
      n2.setAttribute('in', 'SourceGraphic');

      merge.appendChild(n1); merge.appendChild(n2);
      filter.appendChild(blur); filter.appendChild(flood); filter.appendChild(comp); filter.appendChild(merge);
      defs.appendChild(filter);
    }
    svg.appendChild(defs);

    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', '50%');
    text.setAttribute('y', '52%'); // лёгкая компенсация по вертикали
    text.setAttribute('dominant-baseline', 'middle');
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-family', CFG.font.family);
    text.setAttribute('font-weight', String(CFG.font.weight));
    text.setAttribute('font-size', String(cell * 0.8));
    if (letterSpacing) text.setAttribute('letter-spacing', String(letterSpacing));
    text.setAttribute('fill', fill);
    text.setAttribute('stroke', stroke);
    text.setAttribute('stroke-width', String(strokeWidth));
    if (CFG.styles.glow.enabled) text.setAttribute('filter', `url(#${filterId})`);
    text.textContent = '0';

    svg.appendChild(text);
    root.appendChild(svg);

    function setDigit(ch, accent) {
      text.textContent = ch === '' ? '' : String(ch);
      text.setAttribute('stroke', accent);
      const f = svg.querySelector('feFlood');
      if (f) f.setAttribute('flood-color', accent);
    }

    return { root, setDigit };
  }

  // Создание всего счётчика
  function createCounter(rootEl) {
    injectFontFace();

    let prevValue = null;  // строка
    let reels = [];

    const wrapper = document.createElement('div');
    wrapper.className = 'wrapper';
    wrapper.style.setProperty('--gap', CFG.sizes.gap + 'px');
    rootEl.innerHTML = '';
    rootEl.appendChild(wrapper);

    function rebuild(len, accent) {
      wrapper.innerHTML = '';
      reels = Array.from({ length: len }, () =>
        createDigitCell({
          size: CFG.sizes.digit,
          stroke: accent,
          strokeWidth: CFG.styles.strokeWidth,
          fill: CFG.styles.fill,
          letterSpacing: CFG.font.letterSpacing,
        })
      );
      reels.forEach(r => wrapper.appendChild(r.root));
    }

    function setValue(val) {
      const clean = String(val || '').replace(/[^0-9]/g, '');
      const nextStr = clean || '0';

      const prevNum = prevValue == null ? null : Number(prevValue);
      const nextNum = Number(nextStr);
      const accent = accentColor(prevNum, nextNum);

      // если длина изменилась — просто пересобираем слева-направо
      if (reels.length !== nextStr.length) {
        rebuild(nextStr.length, accent);
      } else {
        // обновляем цвет (обводку/свечение) у существующих
        reels.forEach(r => r.setDigit(r.root.textContent, accent));
      }

      // выставляем цифры по местам
      nextStr.split('').forEach((ch, i) => {
        const r = reels[i];
        if (!r) return;
        r.setDigit(ch, accent);
      });

      prevValue = nextStr;
    }

    return { setValue };
  }

  window.createCounter = createCounter;
})();
