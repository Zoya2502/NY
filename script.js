// Фоновый цифровой снегопад
const canvas = document.getElementById('snow-canvas');
const ctxCanvas = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const snowSymbols = ['❄', '❅', '❆', '•', '0', '1'];
const flakes = Array.from({ length: 115 }, function() {
    return {
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 3 + 1.5,
        speedY: Math.random() * 1.4 + 0.6,
        speedX: Math.random() * 0.8 - 0.4,
        symbol: snowSymbols[Math.floor(Math.random() * snowSymbols.length)],
        isDot: Math.random() > 0.45
    };
});

let snowColor = 'rgba(0, 243, 255, 0.72)';

setInterval(function() {
    ctxCanvas.clearRect(0, 0, canvas.width, canvas.height);
    ctxCanvas.fillStyle = snowColor;
    ctxCanvas.font = '14px monospace';

    for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (f.isDot) {
            ctxCanvas.beginPath();
            ctxCanvas.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctxCanvas.fill();
        } else {
            ctxCanvas.fillText(f.symbol, f.x, f.y);
        }

        f.y += f.speedY;
        f.x += f.speedX;

        if (f.y > canvas.height) {
            f.y = -10;
            f.x = Math.random() * canvas.width;
        }
        if (f.x > canvas.width) f.x = 0;
        if (f.x < 0) f.x = canvas.width;
    }
}, 32);

// Звуковой движок с полноценной новогодней музыкой в финале
class SoundEngine {
    constructor() {
        this.ctx = null;
        this.isMuted = false;
        this.ambientInterval = null;
        this.victoryTimers = [];
        this.isVictoryPlaying = false;
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
        this.startAmbient();
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.isMuted) {
            this.stopVictoryMusic();
        }
        return this.isMuted;
    }

    playTone(freq, type, duration, volume) {
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(volume || 0.1, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + (duration || 0.2));

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + (duration || 0.2));
    }

    playBellNote(freq, duration, volume) {
        if (this.isMuted || !this.ctx) return;
        // Основной тон + звонкий обертон для эффекта новогодних колокольчиков
        this.playTone(freq, 'triangle', duration, volume);
        this.playTone(freq * 2, 'sine', duration * 0.7, volume * 0.35);
    }

    playEpicStartSound() {
        if (this.isMuted || !this.ctx) return;
        const bells = [523.25, 659.25, 783.99, 1046.50, 1318.51];
        bells.forEach(function(f, idx) {
            setTimeout(function() {
                sound.playBellNote(f, 0.85, 0.12);
            }, idx * 120);
        });
    }

    stopVictoryMusic() {
        this.isVictoryPlaying = false;
        this.victoryTimers.forEach(function(id) {
            clearTimeout(id);
        });
        this.victoryTimers = [];
    }

    // Полноценная новогодняя мелодия в финале (бой курантов + «В лесу родилась ёлочка» + «Jingle Bells»)
    playVictoryFanfare() {
        this.stopVictoryMusic();
        if (this.isMuted || !this.ctx) return;

        // Останавливаем фоновый эмбиент, чтобы не мешал праздничной музыке
        if (this.ambientInterval) {
            clearInterval(this.ambientInterval);
            this.ambientInterval = null;
        }

        this.isVictoryPlaying = true;

        const playSequence = () => {
            if (!this.isVictoryPlaying || this.isMuted) return;

            // Ноты: частота (Гц), время старта (мс), длительность (сек), тип (bell/bass)
            const melody = [
                // 1. Волшебный перезвон курантов (вступление)
                { f: 523.25, t: 0,    d: 0.5, k: 'bell' },
                { f: 659.25, t: 250,  d: 0.5, k: 'bell' },
                { f: 783.99, t: 500,  d: 0.5, k: 'bell' },
                { f: 1046.5, t: 750,  d: 1.0, k: 'bell' },
                { f: 130.81, t: 750,  d: 1.2, k: 'bass' },

                // 2. «В лесу родилась ёлочка» (первая фраза)
                { f: 523.25, t: 1800, d: 0.45, k: 'bell' }, // В ле-
                { f: 880.00, t: 2200, d: 0.45, k: 'bell' }, // су
                { f: 880.00, t: 2600, d: 0.45, k: 'bell' }, // ро-
                { f: 783.99, t: 3000, d: 0.45, k: 'bell' }, // ди-
                { f: 880.00, t: 3400, d: 0.45, k: 'bell' }, // лась
                { f: 698.46, t: 3800, d: 0.55, k: 'bell' }, // ё-
                { f: 523.25, t: 4300, d: 0.45, k: 'bell' }, // лоч-
                { f: 523.25, t: 4700, d: 0.75, k: 'bell' }, // ка
                { f: 174.61, t: 3800, d: 1.2,  k: 'bass' },

                // «В лесу она росла»
                { f: 523.25, t: 5500, d: 0.45, k: 'bell' }, // В ле-
                { f: 880.00, t: 5900, d: 0.45, k: 'bell' }, // су
                { f: 880.00, t: 6300, d: 0.45, k: 'bell' }, // о-
                { f: 932.33, t: 6700, d: 0.45, k: 'bell' }, // на
                { f: 783.99, t: 7100, d: 0.45, k: 'bell' }, // рос-
                { f: 1046.5, t: 7500, d: 1.1,  k: 'bell' }, // ла!
                { f: 130.81, t: 7500, d: 1.2,  k: 'bass' },

                // «Зимой и летом стройная»
                { f: 1046.5, t: 8700, d: 0.45, k: 'bell' }, // Зи-
                { f: 587.33, t: 9100, d: 0.45, k: 'bell' }, // мой
                { f: 587.33, t: 9500, d: 0.45, k: 'bell' }, // и
                { f: 932.33, t: 9900, d: 0.45, k: 'bell' }, // ле-
                { f: 932.33, t: 10300, d: 0.45, k: 'bell' }, // том
                { f: 880.00, t: 10700, d: 0.45, k: 'bell' }, // строй-
                { f: 783.99, t: 11100, d: 0.45, k: 'bell' }, // на-
                { f: 698.46, t: 11500, d: 0.75, k: 'bell' }, // я,
                { f: 174.61, t: 11500, d: 1.0,  k: 'bass' },

                // «Зелёная была!»
                { f: 523.25, t: 12300, d: 0.45, k: 'bell' }, // зе-
                { f: 880.00, t: 12700, d: 0.45, k: 'bell' }, // лё-
                { f: 880.00, t: 13100, d: 0.45, k: 'bell' }, // на-
                { f: 783.99, t: 13500, d: 0.45, k: 'bell' }, // я
                { f: 880.00, t: 13900, d: 0.45, k: 'bell' }, // бы-
                { f: 698.46, t: 14300, d: 1.2,  k: 'bell' }, // ла!
                { f: 174.61, t: 14300, d: 1.4,  k: 'bass' },

                // 3. Припев «Jingle Bells» (праздничный финал)
                { f: 659.25, t: 16000, d: 0.35, k: 'bell' },
                { f: 659.25, t: 16350, d: 0.35, k: 'bell' },
                { f: 659.25, t: 16700, d: 0.65, k: 'bell' },
                { f: 130.81, t: 16000, d: 1.2,  k: 'bass' },

                { f: 659.25, t: 17400, d: 0.35, k: 'bell' },
                { f: 659.25, t: 17750, d: 0.35, k: 'bell' },
                { f: 659.25, t: 18100, d: 0.65, k: 'bell' },
                { f: 130.81, t: 17400, d: 1.2,  k: 'bass' },

                { f: 659.25, t: 18800, d: 0.35, k: 'bell' },
                { f: 783.99, t: 19150, d: 0.35, k: 'bell' },
                { f: 523.25, t: 19500, d: 0.45, k: 'bell' },
                { f: 587.33, t: 19950, d: 0.35, k: 'bell' },
                { f: 659.25, t: 20300, d: 1.2,  k: 'bell' },
                { f: 130.81, t: 20300, d: 1.4,  k: 'bass' },

                { f: 698.46, t: 21600, d: 0.35, k: 'bell' },
                { f: 698.46, t: 21950, d: 0.35, k: 'bell' },
                { f: 698.46, t: 22300, d: 0.45, k: 'bell' },
                { f: 698.46, t: 22750, d: 0.35, k: 'bell' },
                { f: 174.61, t: 21600, d: 1.2,  k: 'bass' },

                { f: 698.46, t: 23100, d: 0.35, k: 'bell' },
                { f: 659.25, t: 23450, d: 0.35, k: 'bell' },
                { f: 659.25, t: 23800, d: 0.35, k: 'bell' },
                { f: 659.25, t: 24150, d: 0.35, k: 'bell' },
                { f: 130.81, t: 23100, d: 1.2,  k: 'bass' },

                { f: 783.99, t: 24500, d: 0.35, k: 'bell' },
                { f: 783.99, t: 24850, d: 0.35, k: 'bell' },
                { f: 698.46, t: 25200, d: 0.35, k: 'bell' },
                { f: 587.33, t: 25550, d: 0.35, k: 'bell' },
                { f: 523.25, t: 25900, d: 1.5,  k: 'bell' },
                { f: 1046.5, t: 25900, d: 1.5,  k: 'bell' },
                { f: 130.81, t: 25900, d: 1.6,  k: 'bass' }
            ];

            melody.forEach((n) => {
                const timerId = setTimeout(() => {
                    if (!this.isVictoryPlaying || this.isMuted) return;
                    if (n.k === 'bell') {
                        this.playBellNote(n.f, n.d, 0.14);
                    } else {
                        this.playTone(n.f, 'sine', n.d, 0.11);
                    }
                }, n.t);
                this.victoryTimers.push(timerId);
            });

            // Повторяем новогоднее попурри через 28.5 секунд, пока открыт финальный экран
            const loopTimer = setTimeout(() => {
                if (this.isVictoryPlaying && !this.isMuted) {
                    playSequence();
                }
            }, 28500);
            this.victoryTimers.push(loopTimer);
        };

        playSequence();
    }

    playMessageSound() {
        this.playBellNote(780, 0.16, 0.08);
        setTimeout(function() {
            sound.playBellNote(1046.50, 0.24, 0.08);
        }, 80);
    }

    playGlitchSound() {
        if (this.isMuted || !this.ctx) return;
        const freqs = [140, 480, 110, 720, 160, 880];
        freqs.forEach(function(f, i) {
            setTimeout(function() {
                sound.playTone(f, i % 2 === 0 ? 'sawtooth' : 'square', 0.09, 0.12);
            }, i * 55);
        });
    }

    playErrorSound() {
        this.playTone(160, 'sawtooth', 0.25, 0.14);
        setTimeout(function() {
            sound.playTone(120, 'sawtooth', 0.35, 0.14);
        }, 120);
    }

    playSuccessSound() {
        this.playBellNote(523.25, 0.25, 0.12);
        setTimeout(function() {
            sound.playBellNote(659.25, 0.25, 0.12);
        }, 140);
        setTimeout(function() {
            sound.playBellNote(783.99, 0.3, 0.13);
        }, 280);
        setTimeout(function() {
            sound.playBellNote(1046.50, 0.6, 0.15);
        }, 420);
    }

    startAmbient() {
        if (this.ambientInterval || this.isVictoryPlaying) return;
        const notes = [130.81, 164.81, 196.00, 246.94, 196.00];
        let step = 0;
        this.ambientInterval = setInterval(function() {
            if (!sound.isMuted && sound.ctx && !sound.isVictoryPlaying) {
                sound.playTone(notes[step % notes.length], 'sine', 2.2, 0.025);
                step++;
            }
        }, 2500);
    }
}

const sound = new SoundEngine();

// Реакции Ледяного Хранителя на выбор учеников в начале
const HERO_REACTIONS = [
    {
        avatar: "🔥",
        status: "ЛЕДЯНОЙ ХРАНИТЕЛЬ [УДИВЛЁН И ВПЕЧАТЛЁН]",
        cssClass: "react-warm",
        glitchType: "rgb",
        reply: "«Горячие слова! Мне нравится ваша смелость, 7 класс. Но в моём ледяном архиве красивые обещания не топят лёд — здесь работают только точный расчёт и логика. Проверим, насколько горяч ваш ум!»",
        stage1CustomMsg: "Ну что, храбрецы, обещавшие растопить мой лёд? Первая Снежная Печать соткана из битов, байтов и шифров. Посмотрим, справитесь ли вы!"
    },
    {
        avatar: "⚡",
        status: "ЛЕДЯНОЙ ХРАНИТЕЛЬ [ПРИНЯЛ ВЫЗОВ]",
        cssClass: "react-storm",
        glitchType: "crash",
        reply: "«Дерзкий вызов принят! Люблю соперников, которые не прячутся от вьюги. Но учтите: мои Снежные Печати Наук заморозили не одного умника. Посмотрим, устоите ли вы!»",
        stage1CustomMsg: "Вы сами просили показать мои Печати без страха! Вот первая — соткана из битов, байтов и шифров. Не замёрзните на старте!"
    },
    {
        avatar: "🔮",
        status: "ЛЕДЯНОЙ ХРАНИТЕЛЬ [РАСКРЫВАЕТ ТАЙНУ]",
        cssClass: "react-mystery",
        glitchType: "invert",
        reply: "«Любознательность — редкий дар... Секрет прост: компьютер умеет считать за доли секунды, но только человек способен понимать смысл и создавать праздник. Докажите, что вы хозяева знаний!»",
        stage1CustomMsg: "Раз вы искали секрет моих испытаний — вот первая разгадка: она скрыта в битах, байтах и шифрах. Докажите, что ваш ум сильнее машины!"
    }
];

let selectedChoiceIndex = 0;

const STAGES = [
    {
        id: 1,
        subject: "ИНФОРМАТИКА",
        code: "481359",
        hint: "УРОК 1 (Информатика): Решите 6 заданий на бумажных карточках (Пакет Улик №1) и введите 6-значный ключ.",
        introMessages: [
            { sender: "СИСТЕМА БЕЗОПАСНОСТИ", type: "system", text: "Инициализация боевого терминала... Первый ледяной барьер: СЕКТОР «ИНФОРМАТИКА»." },
            { sender: "ПЕРЕХВАТ СИГНАЛА", type: "corrupted", glitch: "crash", alert: "❄️ ВНИМАНИЕ! ОБЛЕДЕНЕНИЕ ЭКРАНА! СЕКТОР ПАМЯТИ #01 ЗАМОРОЖЕН!", text: "01001110 01000101 01010111 00100000 01011001 01000101 01000001 01010010... [ОШИБКА ДЕКОДИРОВАНИЯ: ТРЕБУЕТСЯ ВМЕШАТЕЛЬСТВО ЧЕЛОВЕКА]" },
            { sender: "ЛЕДЯНОЙ ХРАНИТЕЛЬ", type: "antagonist", dynamicChoice: true, text: "Первая Снежная Печать соткана из битов, байтов и шифров. Посмотрим, сможете ли вы прочитать то, что замело цифровой метелью!" },
            { sender: "ДИСПЕТЧЕР «ОРИОН»", type: "lore", text: "🎄 ЗАДАНИЕ НА УРОК ИНФОРМАТИКИ: Возьмите у учителя Пакет Улик №1. Вычислите информационные объёмы и расшифруйте слово, чтобы получить 6-значный ключ!" }
        ],
        successMessages: [
            { sender: "СИСТЕМА БЕЗОПАСНОСТИ", type: "system", glitch: "rgb", text: "КЛЮЧ 481359 ПРИНЯТ! ПЕРВАЯ КРИПТОГРАФИЧЕСКАЯ ПЕЧАТЬ РАСТОПЛЕНА! 🔥" },
            { sender: "ДНЕВНИК ХРАНИТЕЛЯ [ЗАПИСЬ №1]", type: "lore", text: "Из-под слоя инея всплыл цифровой свиток: «Тот, кто одолеет шифры, должен пройти испытание числа и степени — ибо без алгебры куранты не пробьют полночь...»" },
            { sender: "ЛЕДЯНОЙ ХРАНИТЕЛЬ", type: "antagonist", glitch: "invert", text: "Впечатляет, становится теплее... Но впереди Алгебраический Реактор. Увидимся на уроке Алгебры!" }
        ]
    },
    {
        id: 2,
        subject: "АЛГЕБРА",
        code: "8155",
        hint: "УРОК 2 (Алгебра): Выполните задания со степенями на карточках (Пакет Улик №2) и введите 4-значный код.",
        introMessages: [
            { sender: "ДИСПЕТЧЕР «ОРИОН»", type: "system", text: "Агенты, мы вошли во второй контур защиты — АЛГЕБРАИЧЕСКИЙ РЕАКТОР." },
            { sender: "СИСТЕМА БЕЗОПАСНОСТИ", type: "corrupted", glitch: "rgb", alert: "❄️ ПЕРЕГРУЗКА КОНТУРА! ТЕМПЕРАТУРА В ЯДРЕ ПАДАЕТ ПО ЭКСПОНЕНТЕ!", text: "Показатели степеней в маятнике курантов замёрзли: 2^15... 3^9... 5^8..." },
            { sender: "ЛЕДЯНОЙ ХРАНИТЕЛЬ", type: "antagonist", text: "Укротите степени чисел и найдите фальшивую формулу, которую я спрятал среди снежинок. Ошибётесь — и праздник останется в прошлом году!" },
            { sender: "ДИСПЕТЧЕР «ОРИОН»", type: "lore", text: "🎄 ЗАДАНИЕ НА УРОК АЛГЕБРЫ: Получите у учителя Пакет Улик №2. Упростите выражения со степенями и введите 4-значный код стабилизации!" }
        ],
        successMessages: [
            { sender: "СИСТЕМА БЕЗОПАСНОСТИ", type: "system", glitch: "rgb", text: "КОД 8155 ПОДТВЕРЖДЁН! МАЯТНИК КУРАНТОВ ОТТАЯЛ! ВТОРАЯ ПЕЧАТЬ РАЗРУШЕНА!" },
            { sender: "ДНЕВНИК ХРАНИТЕЛЯ [ЗАПИСЬ №2]", type: "lore", text: "Восстановлен второй фрагмент: «Числа покорны им. Но истинный хранитель праздника должен видеть гармонию форм. Последний замок скрыт в треугольниках и углах...»" },
            { sender: "ЛЕДЯНОЙ ХРАНИТЕЛЬ", type: "antagonist", glitch: "crash", alert: "❄️ ВНИМАНИЕ! АКТИВИРОВАН ПРОТОКОЛ «СЕВЕРНОЕ СИЯНИЕ»!", text: "Остался последний рубеж — Цитадель Геометрии. Там ваша логика подвергнется финальной проверке!" }
        ]
    },
    {
        id: 3,
        subject: "ГЕОМЕТРИЯ",
        code: "6598ВРМ",
        hint: "УРОК 3 (Геометрия): Решите геометрические задачи на карточках (Пакет Улик №3) и введите финальный мастер-ключ (4 цифры + 3 русские буквы).",
        introMessages: [
            { sender: "ДИСПЕТЧЕР «ОРИОН»", type: "system", text: "Финальный этап! Перед нами ядро новогоднего архива, запечатанное Геометрической Матрицей." },
            { sender: "ЛЕДЯНОЙ ХРАНИТЕЛЬ", type: "antagonist", glitch: "invert", text: "Здесь нет места догадкам — только точный расчёт углов, сторон и признаков равенства треугольников." },
            { sender: "ДИСПЕТЧЕР «ОРИОН»", type: "lore", text: "🎄 ФИНАЛЬНОЕ ЗАДАНИЕ (УРОК ГЕОМЕТРИИ): Получите у учителя Пакет Улик №3. Найдите 4 числа и 3 русские буквы, соедините их без пробелов и введите Мастер-ключ 2026 года!" }
        ],
        successMessages: [
            { sender: "СИСТЕМА БЕЗОПАСНОСТИ", type: "system", glitch: "crash", alert: "🎄 ВСЕ ТРИ ПЕЧАТИ РАСТОПЛЕНЫ! ЗАПУСК НОВОГОДНИХ КУРАНТОВ...", text: "МАСТЕР-КЛЮЧ 6598ВРМ ПРИНЯТ! БЛОКИРОВКА СНЯТА НА 100%!" },
            { sender: "ЛЕДЯНОЙ ХРАНИТЕЛЬ", type: "antagonist", text: "Стужа отступает... Огни зажигаются! Вы прошли испытание, 7 класс. С наступающим Новым годом!" }
        ]
    }
];

let currentStageIndex = 0;
let startTime = null;
let isAnimating = false;
let typewriterTimer = null;

const bodyEl = document.getElementById('main-body');
const noiseOverlay = document.getElementById('noise-overlay');
const glitchAlert = document.getElementById('glitch-alert');
const alertText = document.getElementById('alert-text');
const statusGroup = document.querySelector('.status-group');
const statusDot = document.getElementById('status-dot');
const statusText = document.getElementById('status-text');

const splashScreen = document.getElementById('splash-screen');
const legendScreen = document.getElementById('legend-screen');
const gameScreen = document.getElementById('game-screen');
const finalScreen = document.getElementById('final-screen');

const heroCommPanel = document.getElementById('hero-comm-panel');
const heroAvatar = document.getElementById('hero-avatar');
const heroStatusLabel = document.getElementById('hero-status-label');
const heroSpeech = document.getElementById('hero-speech');
const startMissionsBtn = document.getElementById('start-missions-btn');
const chatWindow = document.getElementById('chat-window');
const typingIndicator = document.getElementById('typing-indicator');
const typingWho = document.getElementById('typing-who');
const stageHint = document.getElementById('stage-hint');
const codeForm = document.getElementById('code-form');
const codeInput = document.getElementById('code-input');
const errorMsg = document.getElementById('error-msg');
const muteBtn = document.getElementById('mute-btn');
const muteIntroBtn = document.getElementById('mute-intro-btn');

function triggerScreenBug(type, alertMessage, duration) {
    const bugType = type || 'rgb';
    const bugDuration = duration || 950;
    sound.playGlitchSound();
    noiseOverlay.classList.add('active');
    if (statusGroup) {
        statusGroup.classList.add('danger');
        statusDot.classList.add('danger');
        statusText.textContent = 'СБОЙ СИСТЕМЫ // СНЕЖНАЯ АТАКА!';
    }

    if (bugType === 'invert') {
        bodyEl.classList.add('bug-invert', 'bug-rgb');
    } else if (bugType === 'crash') {
        bodyEl.classList.add('bug-crash');
    } else {
        bodyEl.classList.add('bug-rgb');
    }

    if (alertMessage) {
        alertText.textContent = alertMessage;
        glitchAlert.classList.remove('hidden');
    }

    setTimeout(function() {
        bodyEl.classList.remove('bug-invert', 'bug-rgb', 'bug-crash');
        noiseOverlay.classList.remove('active');
        glitchAlert.classList.add('hidden');
        if (statusGroup) {
            statusGroup.classList.remove('danger');
            statusDot.classList.remove('danger');
            statusText.textContent = 'КАНАЛ СВЯЗИ: НОВОГОДНИЙ ПЕРЕХВАТ';
        }
    }, bugDuration);
}

function typeHeroReply(fullText) {
    if (typewriterTimer) {
        clearInterval(typewriterTimer);
    }
    heroSpeech.textContent = '';
    let charIndex = 0;
    typewriterTimer = setInterval(function() {
        heroSpeech.textContent += fullText.charAt(charIndex);
        charIndex++;
        if (charIndex >= fullText.length) {
            clearInterval(typewriterTimer);
            typewriterTimer = null;
        }
    }, 18);
}

setInterval(function() {
    if ((gameScreen.classList.contains('active') || legendScreen.classList.contains('active')) && !isAnimating && Math.random() < 0.35) {
        bodyEl.classList.add('bug-rgb');
        setTimeout(function() {
            bodyEl.classList.remove('bug-rgb');
        }, 200);
    }
}, 8500);

document.getElementById('to-legend-btn').addEventListener('click', function() {
    sound.init();
    sound.playEpicStartSound();
    triggerScreenBug('rgb', null, 550);

    const savedStage = localStorage.getItem('quest_stage');
    const savedChoice = localStorage.getItem('quest_choice');
    if (savedChoice !== null) {
        selectedChoiceIndex = parseInt(savedChoice, 10) || 0;
    }

    if (savedStage !== null && parseInt(savedStage, 10) > 0) {
        currentStageIndex = parseInt(savedStage, 10);
        const savedStart = localStorage.getItem('quest_start_time');
        startTime = savedStart ? parseInt(savedStart, 10) : Date.now();
        splashScreen.classList.remove('active');
        gameScreen.classList.add('active');
        updateProgressUI();
        loadStage(currentStageIndex);
        return;
    }

    splashScreen.classList.remove('active');
    legendScreen.classList.add('active');
});

document.querySelectorAll('.choice-btn').forEach(function(btn, idx) {
    btn.addEventListener('click', function() {
        selectedChoiceIndex = idx;
        localStorage.setItem('quest_choice', idx);

        document.querySelectorAll('.choice-btn').forEach(function(b) {
            b.classList.remove('selected');
        });
        btn.classList.add('selected');

        const reaction = HERO_REACTIONS[idx];

        heroCommPanel.classList.remove('react-warm', 'react-storm', 'react-mystery');
        heroCommPanel.classList.add(reaction.cssClass);
        heroAvatar.textContent = reaction.avatar;
        heroStatusLabel.textContent = reaction.status;

        triggerScreenBug(reaction.glitchType, null, 500);
        sound.playMessageSound();
        typeHeroReply(reaction.reply);

        startMissionsBtn.classList.remove('hidden');
    });
});

startMissionsBtn.addEventListener('click', function() {
    sound.playSuccessSound();
    triggerScreenBug('crash', 'ВХОД В ПЕРВЫЙ СЕКТОР ЗАЩИТЫ: ИНФОРМАТИКА', 950);
    legendScreen.classList.remove('active');
    gameScreen.classList.add('active');

    currentStageIndex = 0;
    startTime = Date.now();
    localStorage.setItem('quest_start_time', startTime);
    updateProgressUI();
    setTimeout(function() {
        loadStage(0);
    }, 1000);
});

function syncMuteButtons(muted) {
    const label = muted ? '🔇 Звук: ВЫКЛ' : '🔊 Звук: ВКЛ';
    muteBtn.textContent = label;
    muteIntroBtn.textContent = label;
}

muteBtn.addEventListener('click', function() {
    syncMuteButtons(sound.toggleMute());
});
muteIntroBtn.addEventListener('click', function() {
    syncMuteButtons(sound.toggleMute());
});

document.getElementById('glitch-test-btn').addEventListener('click', function() {
    triggerScreenBug('crash', '❄️ ОБНАРУЖЕН ЛЕДЯНОЙ ХРАНИТЕЛЬ В СЕТИ!', 1100);
});

function resetGame() {
    sound.stopVictoryMusic();
    if (typewriterTimer) {
        clearInterval(typewriterTimer);
    }
    localStorage.removeItem('quest_stage');
    localStorage.removeItem('quest_start_time');
    localStorage.removeItem('quest_choice');
    currentStageIndex = 0;
    selectedChoiceIndex = 0;
    startTime = Date.now();
    snowColor = 'rgba(0, 243, 255, 0.72)';
    chatWindow.innerHTML = '';
    errorMsg.textContent = '';
    codeInput.value = '';
    finalScreen.classList.remove('active');
    gameScreen.classList.remove('active');
    legendScreen.classList.remove('active');
    splashScreen.classList.add('active');
    startMissionsBtn.classList.add('hidden');
    document.querySelectorAll('.choice-btn').forEach(function(b) {
        b.classList.remove('selected');
    });
    heroCommPanel.classList.remove('react-warm', 'react-storm', 'react-mystery');
    heroAvatar.textContent = '❄️';
    heroStatusLabel.textContent = 'ЛЕДЯНОЙ ХРАНИТЕЛЬ [ПРЯМОЙ ЭФИР]';
    heroSpeech.textContent = '«Я вижу вас по ту сторону экрана, 7 класс... Прежде чем я открою ледяные врата к первому испытанию, скажите: зачем вы пришли разморозить мой архив?»';
    sound.startAmbient();
}

document.getElementById('reset-btn').addEventListener('click', function() {
    if (confirm('Сбросить прогресс и вернуться на начальную заставку?')) {
        resetGame();
    }
});

document.getElementById('restart-final-btn').addEventListener('click', resetGame);

async function postMessages(messages) {
    isAnimating = true;
    codeInput.disabled = true;

    for (let i = 0; i < messages.length; i++) {
        const msg = messages[i];
        typingWho.textContent = msg.sender + ' передаёт сигнал';
        typingIndicator.classList.remove('hidden');
        chatWindow.scrollTop = chatWindow.scrollHeight;
        await new Promise(function(r) { setTimeout(r, 1200); });

        typingIndicator.classList.add('hidden');

        if (msg.glitch) {
            triggerScreenBug(msg.glitch, msg.alert || null, msg.alert ? 1300 : 650);
            if (msg.alert) {
                await new Promise(function(r) { setTimeout(r, 1350); });
            }
        } else {
            sound.playMessageSound();
        }

        let messageText = msg.text;
        if (msg.dynamicChoice && HERO_REACTIONS[selectedChoiceIndex]) {
            messageText = HERO_REACTIONS[selectedChoiceIndex].stage1CustomMsg;
        }

        appendMessage(msg.sender, msg.type, messageText);
        await new Promise(function(r) { setTimeout(r, 450); });
    }

    isAnimating = false;
    codeInput.disabled = false;
    codeInput.focus();
}

function appendMessage(sender, type, text) {
    const div = document.createElement('div');
    div.className = 'message ' + type;
    div.innerHTML = '<div class="msg-sender">' + sender + '</div><div>' + text + '</div>';
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function loadStage(index) {
    if (index >= STAGES.length) {
        finishGame();
        return;
    }
    const stage = STAGES[index];
    stageHint.textContent = stage.hint;
    postMessages(stage.introMessages);
}

function updateProgressUI() {
    STAGES.forEach(function(st, idx) {
        const el = document.getElementById('step-' + st.id);
        el.classList.remove('active', 'done');
        if (idx < currentStageIndex) {
            el.classList.add('done');
        } else if (idx === currentStageIndex) {
            el.classList.add('active');
        }
    });
}

codeForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    if (isAnimating) return;

    const userCode = codeInput.value.trim().toUpperCase();
    const currentStage = STAGES[currentStageIndex];

    if (!userCode) return;

    appendMessage('АГЕНТЫ 7 КЛАССА', 'user', userCode);
    codeInput.value = '';
    errorMsg.textContent = '';

    if (userCode === currentStage.code.toUpperCase()) {
        sound.playSuccessSound();
        await postMessages(currentStage.successMessages);

        currentStageIndex++;
        localStorage.setItem('quest_stage', currentStageIndex);
        updateProgressUI();

        if (currentStageIndex < STAGES.length) {
            loadStage(currentStageIndex);
        } else {
            setTimeout(finishGame, 1500);
        }
    } else {
        sound.playErrorSound();
        triggerScreenBug('invert', '❄️ НЕВЕРНЫЙ КЛЮЧ! ЛЕДЯНОЙ БАРЬЕР БЛОКИРУЕТ ДОСТУП!', 850);
        errorMsg.textContent = 'ОШИБКА ДОСТУПА: Неверный шифр. Проверьте вычисления на карточке!';
        codeInput.classList.add('shake');
        setTimeout(function() {
            codeInput.classList.remove('shake');
        }, 400);
    }
});

function finishGame() {
    sound.init();
    sound.playVictoryFanfare();
    snowColor = '#ffd166';
    gameScreen.classList.remove('active');
    finalScreen.classList.add('active');

    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const secs = String(elapsed % 60).padStart(2, '0');
    document.getElementById('final-time').textContent = mins + ':' + secs;
}
