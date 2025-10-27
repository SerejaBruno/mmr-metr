window.CounterConfig = {
  font: {
    family: 'MyCounter',            // имя шрифта (как хотим называть)
    src: '/fonts/MyCounter.woff2',  // путь к твоему WOFF2 в папке public/fonts
    weight: 700,
    letterSpacing: 0,               // доп. интервал между цифрами
  },
  sizes: {
    digit: 96,   // высота цифры (px)
    gap: 10,     // расстояние между колонками (px)
  },
  animation: {
    durationMs: 650,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    mode: 'forward', // 'forward' (как одометр) или 'nearest'
  },
  styles: {
    fill: '#FFFFFF',     // цвет заливки цифры
    strokeWidth: 2.5,    // толщина обводки
    upColor: '#4da3ff',  // СИНИЙ — рост
    downColor: '#ff4d4d',// КРАСНЫЙ — падение
    neutralColor: '#FFFFFF',
    glow: { enabled: true, blurStdDev: 4, opacity: 0.9 }, // свечение
  },
  slot: {
  cyclesMin: 2,       // минимум полных оборотов (каждый оборот = 0..9)
  cyclesMax: 4,       // максимум оборотов
  staggerMs: 90,      // задержка старта между колонками (справа налево)
  easing: 'cubic-bezier(0.15, 0.9, 0.1, 1)', // более “механическое” торможение
  randomize: true     // true = каждому разряду случайное число оборотов
  },
};
