import React, { useEffect, useMemo, useRef, useState } from 'react';

const INITIAL_FORM = {
  sleepTime: '23:40',
  wakeTime: '07:10',
  classes: 4,
  coffee: 2,
  hasWork: false,
};

const LANGUAGES = ['ru', 'en'];
const STUDENT_MODES = ['normal', 'session', 'deadline', 'discordNight'];

const translations = {
  ru: {
    meta: {
      product: 'digital-артефакт · student sleep culture',
      title: 'Калькулятор сна студента',
      subtitle: 'Интерактивный фрагмент проекта про пары, дедлайны, усталость и цифровые ночи студентов.',
      live: 'sleep culture analytics',
      language: 'Язык',
    },
    form: {
      eyebrow: 'входные данные',
      title: 'Как прошла ночь?',
      version: 'v1.1',
      sleepTime: 'Лёг спать',
      wakeTime: 'Подъём',
      classes: 'Количество пар',
      coffee: 'Кофе',
      classesSuffix: 'пар',
      coffeeSuffix: 'шт',
      workTitle: 'Сегодня есть работа',
      workHint: 'Подработка добавляет режим “держимся красиво”.',
      submit: 'Рассчитать состояние',
      recalculate: 'Пересчитать состояние',
      submitLoading: 'Считаем шансы на выживание',
    },
    modes: {
      eyebrow: 'режим студента',
      normal: {
        label: 'Обычный',
        short: 'Баланс',
        description: 'Базовая формула без драматизации.',
      },
      session: {
        label: 'Сессия',
        short: 'Экзамены',
        description: 'Пары давят сильнее, усталость копится быстрее.',
      },
      deadline: {
        label: 'Дедлайн',
        short: 'Кофе-буст',
        description: 'Кофе помогает ярче, но нервная система помнит всё.',
      },
      discordNight: {
        label: 'После ночи в Discord',
        short: 'Минус сон',
        description: 'Базовая усталость выше, индекс выживания проседает.',
      },
    },
    results: {
      eyebrow: 'результат',
      sleep: 'Сон',
      stateColor: 'Цвет состояния',
      index: 'Индекс',
      animatedScale: 'Анимированная шкала состояния',
      activeMode: 'Активный режим',
      pending: 'есть несчитанные изменения',
      energyBattery: 'Батарея энергии',
      metrics: {
        energy: {
          label: 'Энергия',
          hint: 'готовность говорить на паре человеческими словами',
        },
        fatigue: {
          label: 'Усталость',
          hint: 'чем выше, тем ближе режим автопилота',
        },
        sleepChance: {
          label: 'Шанс уснуть',
          hint: 'вероятность кивнуть конспекту',
        },
        survival: {
          label: 'Выживание',
          hint: 'общий индекс студенческой устойчивости',
        },
      },
      tones: {
        green: 'зелёный',
        yellow: 'жёлтый',
        orange: 'оранжевый',
        red: 'красный',
      },
    },
    status: {
      alive: 'Ты ещё жив',
      coffee: 'Держишься на кофе',
      noCoffee: 'На чистой силе воли',
      resignation: 'Организм подал заявление на увольнение',
      experiment: 'Ты не студент, ты эксперимент',
    },
    microcopy: {
      alive: 'Есть шанс закрыть день без драматичного взгляда в потолок.',
      coffee: 'Работает режим экономии энергии. Не делай резких планов после третьей пары.',
      noCoffee: 'Кофе не подключался, так что сегодня выживание держится на сне, характере и расписании.',
      resignation: 'Кофе держит фасад, но фундамент просит академический отпуск.',
      resignationNoCoffee: 'Фундамент просит академический отпуск, а кофе даже не вышел на смену.',
      experiment: 'Система фиксирует героизм, но рекомендует лечь раньше, чем начнётся следующая серия жизни.',
    },
    verdicts: {
      positive: 'AI считает день контролируемым: сон почти победил расписание, кофе выполняет роль ассистента, а не костыля.',
      positiveNoCoffee: 'AI считает день контролируемым: сон почти победил расписание, а организм справляется без кофейной поддержки.',
      medium: 'AI видит средний риск: пары переживаемы, но мозг может уйти в автономный режим ближе к вечеру.',
      mediumNoCoffee: 'AI видит средний риск: пары переживаемы, но без кофе мозг может раньше попросить режим тишины.',
      critical: 'AI зафиксировал критичный сценарий: организм делает вид, что всё нормально, но внутренние графики уже красные.',
    },
    ai: {
      eyebrow: 'ai-вердикт',
      title: 'Панель AI-ассистента',
      subtitle: 'Диагноз без медицинской ответственности',
      analyzing: 'Анализируем паттерны сна...',
      survival: 'Рассчитываем индекс выживания студента...',
      ready: 'Вердикт готов',
      sleep: 'Сон',
      coffee: 'Кофе',
      classes: 'Пары',
      helped: 'помог',
      trying: 'старается',
      noCoffee: 'не пил',
      risky: 'опасно',
      tolerable: 'терпимо',
    },
    loading: {
      title: 'AI считает недосып',
      subtitle: 'Сверяем кофе, пары и волю к жизни.',
    },
    units: {
      hour: 'ч',
      minute: 'мин',
    },
    controls: {
      decrease: 'Уменьшить',
      increase: 'Увеличить',
    },
  },
  en: {
    meta: {
      product: 'digital artifact · student sleep culture',
      title: 'Student Sleep Calculator',
      subtitle: 'An interactive piece of the project about classes, deadlines, fatigue, and students’ digital nights.',
      live: 'sleep culture analytics',
      language: 'Language',
    },
    form: {
      eyebrow: 'input data',
      title: 'How was the night?',
      version: 'v1.1',
      sleepTime: 'Went to sleep',
      wakeTime: 'Wake-up time',
      classes: 'Classes today',
      coffee: 'Coffee',
      classesSuffix: 'cls',
      coffeeSuffix: 'cups',
      workTitle: 'Work shift today',
      workHint: 'A side job adds the “holding it together” mode.',
      submit: 'Calculate status',
      recalculate: 'Recalculate status',
      submitLoading: 'Calculating survival odds',
    },
    modes: {
      eyebrow: 'student mode',
      normal: {
        label: 'Normal',
        short: 'Balanced',
        description: 'Baseline formula with no extra drama.',
      },
      session: {
        label: 'Exam season',
        short: 'Exams',
        description: 'Classes hit harder and fatigue stacks faster.',
      },
      deadline: {
        label: 'Deadline',
        short: 'Coffee boost',
        description: 'Coffee helps more, but the nervous system keeps receipts.',
      },
      discordNight: {
        label: 'After a Discord night',
        short: 'Sleep debt',
        description: 'Base fatigue rises and survival takes a hit.',
      },
    },
    results: {
      eyebrow: 'result',
      sleep: 'Sleep',
      stateColor: 'State color',
      index: 'Index',
      animatedScale: 'Animated state scale',
      activeMode: 'Active mode',
      pending: 'uncalculated changes',
      energyBattery: 'Energy battery',
      metrics: {
        energy: {
          label: 'Energy',
          hint: 'readiness to speak human words in class',
        },
        fatigue: {
          label: 'Fatigue',
          hint: 'the higher it gets, the closer autopilot is',
        },
        sleepChance: {
          label: 'Sleep chance',
          hint: 'probability of nodding at your notes',
        },
        survival: {
          label: 'Survival',
          hint: 'overall student resilience index',
        },
      },
      tones: {
        green: 'green',
        yellow: 'yellow',
        orange: 'orange',
        red: 'red',
      },
    },
    status: {
      alive: 'Still alive',
      coffee: 'Powered by coffee',
      noCoffee: 'Running on pure willpower',
      resignation: 'Your body filed a resignation letter',
      experiment: 'You are not a student, you are an experiment',
    },
    microcopy: {
      alive: 'There is a real chance to close the day without staring dramatically at the ceiling.',
      coffee: 'Energy-saving mode is active. Avoid bold plans after the third class.',
      noCoffee: 'Coffee did not join the shift, so survival is running on sleep, character, and the schedule.',
      resignation: 'Coffee is holding the facade, but the foundation is asking for academic leave.',
      resignationNoCoffee: 'The foundation is asking for academic leave, and coffee did not even clock in.',
      experiment: 'The system recognizes heroism, but recommends sleeping before the next episode of life starts.',
    },
    verdicts: {
      positive: 'AI sees a controlled day: sleep almost beat the schedule, and coffee is an assistant, not a crutch.',
      positiveNoCoffee: 'AI sees a controlled day: sleep almost beat the schedule, and the body is coping without coffee support.',
      medium: 'AI detects medium risk: classes are survivable, but the brain may switch to autonomous mode by evening.',
      mediumNoCoffee: 'AI detects medium risk: classes are survivable, but without coffee the brain may ask for quiet mode earlier.',
      critical: 'AI detected a critical scenario: the body pretends everything is fine, while the internal charts are already red.',
    },
    ai: {
      eyebrow: 'AI verdict',
      title: 'AI assistant panel',
      subtitle: 'No medical responsibility attached',
      analyzing: 'Analyzing sleep patterns...',
      survival: 'Calculating student survival index...',
      ready: 'Verdict ready',
      sleep: 'Sleep',
      coffee: 'Coffee',
      classes: 'Classes',
      helped: 'helped',
      trying: 'trying',
      noCoffee: 'none',
      risky: 'risky',
      tolerable: 'tolerable',
    },
    loading: {
      title: 'AI is counting sleep debt',
      subtitle: 'Checking coffee, classes, and the will to live.',
    },
    units: {
      hour: 'h',
      minute: 'min',
    },
    controls: {
      decrease: 'Decrease',
      increase: 'Increase',
    },
  },
};

const modeModifiers = {
  normal: {
    classPenalty: 1,
    fatigueMultiplier: 1,
    coffeeBoost: 1,
    baseFatigue: 0,
    sleepChanceBonus: 0,
    energyPenalty: 0,
    survivalPenalty: 0,
  },
  session: {
    classPenalty: 1.28,
    fatigueMultiplier: 1.12,
    coffeeBoost: 0.96,
    baseFatigue: 4,
    sleepChanceBonus: 6,
    energyPenalty: 3,
    survivalPenalty: 4,
  },
  deadline: {
    classPenalty: 1.04,
    fatigueMultiplier: 1.06,
    coffeeBoost: 1.28,
    baseFatigue: 5,
    sleepChanceBonus: 1,
    energyPenalty: 0,
    survivalPenalty: 2,
  },
  discordNight: {
    classPenalty: 1.1,
    fatigueMultiplier: 1.18,
    coffeeBoost: 0.9,
    baseFatigue: 16,
    sleepChanceBonus: 13,
    energyPenalty: 10,
    survivalPenalty: 12,
  },
};

const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, value));

const timeToMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

const formatDuration = (totalMinutes, units) => {
  const whole = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${whole} ${units.hour} ${String(minutes).padStart(2, '0')} ${units.minute}`;
};

const getInputSignature = ({ sleepTime, wakeTime, classes, coffee, hasWork }, studentMode) =>
  [sleepTime, wakeTime, classes, coffee, hasWork, studentMode].join('|');

const getTone = (value, inverted = false) => {
  const score = inverted ? 100 - value : value;

  if (score >= 76) {
    return {
      name: 'green',
      text: 'text-emerald-200',
      bg: 'bg-emerald-400',
      soft: 'bg-emerald-400/[0.12]',
      border: 'border-emerald-300/25',
      gradient: 'from-emerald-300 via-lime-300 to-teal-300',
      shadow: 'shadow-[0_0_30px_rgba(52,211,153,0.22)]',
    };
  }

  if (score >= 52) {
    return {
      name: 'yellow',
      text: 'text-yellow-200',
      bg: 'bg-yellow-300',
      soft: 'bg-yellow-300/[0.12]',
      border: 'border-yellow-200/25',
      gradient: 'from-yellow-200 via-amber-300 to-lime-300',
      shadow: 'shadow-[0_0_30px_rgba(250,204,21,0.20)]',
    };
  }

  if (score >= 29) {
    return {
      name: 'orange',
      text: 'text-orange-200',
      bg: 'bg-orange-400',
      soft: 'bg-orange-400/[0.12]',
      border: 'border-orange-300/25',
      gradient: 'from-orange-300 via-amber-400 to-red-300',
      shadow: 'shadow-[0_0_30px_rgba(251,146,60,0.22)]',
    };
  }

  return {
    name: 'red',
    text: 'text-red-200',
    bg: 'bg-red-400',
    soft: 'bg-red-400/[0.12]',
    border: 'border-red-300/25',
    gradient: 'from-red-300 via-rose-400 to-orange-400',
    shadow: 'shadow-[0_0_30px_rgba(248,113,113,0.25)]',
  };
};

const getResultKeys = (survival, coffeeCount) => {
  if (survival < 28) {
    return {
      statusKey: 'experiment',
      microcopyKey: 'experiment',
      verdictKey: 'critical',
    };
  }

  if (survival < 45) {
    return {
      statusKey: 'resignation',
      microcopyKey: coffeeCount > 0 ? 'resignation' : 'resignationNoCoffee',
      verdictKey: 'critical',
    };
  }

  if (survival < 68) {
    return {
      statusKey: coffeeCount > 0 ? 'coffee' : 'noCoffee',
      microcopyKey: coffeeCount > 0 ? 'coffee' : 'noCoffee',
      verdictKey: coffeeCount > 0 ? 'medium' : 'mediumNoCoffee',
    };
  }

  return {
    statusKey: 'alive',
    microcopyKey: 'alive',
    verdictKey: coffeeCount > 0 ? 'positive' : 'positiveNoCoffee',
  };
};

const calculateSleep = ({ sleepTime, wakeTime, classes, coffee, hasWork }, studentMode = 'normal') => {
  const modifier = modeModifiers[studentMode] ?? modeModifiers.normal;
  const sleepStart = timeToMinutes(sleepTime);
  let wake = timeToMinutes(wakeTime);

  if (wake <= sleepStart) {
    wake += 24 * 60;
  }

  const sleepMinutes = wake - sleepStart;
  const sleepHours = sleepMinutes / 60;
  const sleepScore = clamp((sleepHours / 8) * 100);
  const classLoad = Number(classes) * 7.5 * modifier.classPenalty;
  const coffeeCount = Number(coffee);
  const coffeeBoost = Math.min(coffeeCount * 8 * modifier.coffeeBoost, 38);
  const workPenalty = hasWork ? 18 : 0;

  const energy = clamp(
    sleepScore * 0.72 + coffeeBoost - classLoad * 0.28 - workPenalty * 0.45 + 10 - modifier.energyPenalty,
  );
  const fatigue = clamp(
    (100 - sleepScore * 0.78 + classLoad * 0.62 + workPenalty - coffeeBoost * 0.22 + modifier.baseFatigue) *
      modifier.fatigueMultiplier,
  );
  const sleepChance = clamp(
    fatigue * 0.64 + Number(classes) * 4.5 + (hasWork ? 10 : 0) - coffeeBoost * 0.36 + modifier.sleepChanceBonus,
  );
  const survival = clamp(
    energy * 0.46 + sleepScore * 0.32 + (100 - sleepChance) * 0.22 - modifier.survivalPenalty,
  );
  const roundedSurvival = Math.round(survival);

  return {
    id: `${Date.now()}-${studentMode}-${sleepTime}-${wakeTime}-${classes}-${coffee}-${hasWork}`,
    mode: studentMode,
    inputSignature: getInputSignature({ sleepTime, wakeTime, classes, coffee, hasWork }, studentMode),
    coffeeCount,
    sleepMinutes,
    sleepHours,
    energy: Math.round(energy),
    fatigue: Math.round(fatigue),
    sleepChance: Math.round(sleepChance),
    survival: roundedSurvival,
    ...getResultKeys(roundedSurvival, coffeeCount),
  };
};

function LanguageSwitch({ language, onChange, labels }) {
  return (
    <div
      className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.08] p-1 text-sm text-slate-300 backdrop-blur-xl"
      role="group"
      aria-label={labels.language}
    >
      <span className="hidden pl-3 text-xs uppercase tracking-[0.18em] text-slate-500 sm:block">{labels.language}</span>
      {LANGUAGES.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          aria-pressed={language === item}
          className={`rounded-full px-3 py-2 font-semibold transition duration-300 hover:scale-105 active:scale-95 ${
            language === item ? 'bg-cyan-300 text-slate-950 shadow-glow' : 'text-slate-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          {item.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function ModeSelector({ mode, onChange, labels }) {
  return (
    <section className="glass-panel mb-5 p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="eyebrow">{labels.eyebrow}</p>
        <div className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_22px_rgba(103,232,249,0.85)]" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2" role="group" aria-label={labels.eyebrow}>
        {STUDENT_MODES.map((item) => {
          const isActive = mode === item;
          const modeText = labels[item];

          return (
            <button
              key={item}
              type="button"
              onClick={() => onChange(item)}
              aria-pressed={isActive}
              className={`group rounded-2xl border p-4 text-left transition duration-300 hover:-translate-y-0.5 hover:scale-[1.01] active:scale-[0.99] ${
                isActive
                  ? 'border-cyan-200/[0.45] bg-cyan-300/[0.14] shadow-glow'
                  : 'border-white/10 bg-white/[0.055] hover:border-cyan-200/25 hover:bg-white/[0.08]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold text-white">{modeText.label}</div>
                  <div className={`mt-1 text-xs uppercase tracking-[0.18em] ${isActive ? 'text-cyan-100' : 'text-slate-500'}`}>
                    {modeText.short}
                  </div>
                </div>
                <span
                  className={`mt-1 h-2.5 w-2.5 rounded-full transition ${
                    isActive ? 'bg-cyan-200 shadow-[0_0_18px_rgba(103,232,249,0.75)]' : 'bg-white/[0.15] group-hover:bg-cyan-200/60'
                  }`}
                />
              </div>
              <p className="mt-3 text-sm leading-5 text-slate-400">{modeText.description}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function SleepForm({ form, onChange, onSubmit, isLoading, isDirty, text }) {
  const update = (field, value) => onChange({ ...form, [field]: value });

  return (
    <form onSubmit={onSubmit} className="glass-panel p-5 sm:p-6 lg:p-7">
      <div className="mb-7 flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">{text.eyebrow}</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">{text.title}</h2>
        </div>
        <div className="rounded-full border border-white/10 bg-white/[0.08] px-3 py-1 text-sm text-slate-300">
          {text.version}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={text.sleepTime}>
          <input
            type="time"
            name="sleepTime"
            autoComplete="off"
            aria-label={text.sleepTime}
            value={form.sleepTime}
            onChange={(event) => update('sleepTime', event.target.value)}
            className="input-control"
            required
          />
        </Field>

        <Field label={text.wakeTime}>
          <input
            type="time"
            name="wakeTime"
            autoComplete="off"
            aria-label={text.wakeTime}
            value={form.wakeTime}
            onChange={(event) => update('wakeTime', event.target.value)}
            className="input-control"
            required
          />
        </Field>

        <Field label={text.classes}>
          <Stepper
            value={form.classes}
            min={0}
            max={9}
            onChange={(value) => update('classes', value)}
            suffix={text.classesSuffix}
            label={text.classes}
            labels={text.controls}
          />
        </Field>

        <Field label={text.coffee}>
          <Stepper
            value={form.coffee}
            min={0}
            max={10}
            onChange={(value) => update('coffee', value)}
            suffix={text.coffeeSuffix}
            label={text.coffee}
            labels={text.controls}
          />
        </Field>
      </div>

      <label className="mt-5 flex cursor-pointer items-center justify-between gap-5 rounded-2xl border border-white/10 bg-white/[0.06] p-4 transition duration-300 hover:-translate-y-0.5 hover:border-cyan-200/30 hover:bg-white/10">
        <span>
          <span className="block font-medium text-white">{text.workTitle}</span>
          <span className="mt-1 block text-sm text-slate-400">{text.workHint}</span>
        </span>
        <input
          type="checkbox"
          name="hasWork"
          checked={form.hasWork}
          onChange={(event) => update('hasWork', event.target.checked)}
          className="sr-only"
        />
        <span
          className={`relative h-8 w-14 rounded-full transition duration-300 ${
            form.hasWork ? 'bg-cyan-400 shadow-[0_0_24px_rgba(34,211,238,0.3)]' : 'bg-slate-700'
          }`}
        >
          <span
            className={`absolute left-1 top-1 h-6 w-6 rounded-full bg-white shadow-lg transition duration-300 ${
              form.hasWork ? 'translate-x-6' : 'translate-x-0'
            }`}
          />
        </span>
      </label>

      <button
        type="submit"
        disabled={isLoading}
        className="group mt-7 flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-cyan-300 px-5 py-4 font-semibold text-slate-950 shadow-glow transition duration-300 hover:-translate-y-0.5 hover:scale-[1.01] hover:bg-cyan-200 active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
      >
        <span className="text-lg transition group-hover:rotate-180" aria-hidden="true">
          ◐
        </span>
        {isLoading ? text.submitLoading : isDirty ? text.recalculate : text.submit}
        <span className="transition group-hover:translate-x-1" aria-hidden="true">
          →
        </span>
      </button>
    </form>
  );
}

function Field({ label, children }) {
  return (
    <div className="block">
      <span className="mb-2 block text-sm font-medium text-slate-300">{label}</span>
      {children}
    </div>
  );
}

function Stepper({ value, min, max, onChange, suffix, label, labels }) {
  const decrement = () => onChange(Math.max(min, Number(value) - 1));
  const increment = () => onChange(Math.min(max, Number(value) + 1));

  return (
    <div
      className="flex h-14 items-center justify-between overflow-hidden rounded-2xl border border-white/10 bg-slate-950/[0.45] transition duration-300 hover:border-cyan-200/25 hover:bg-slate-950/[0.58]"
      role="group"
      aria-label={label}
    >
      <button type="button" onClick={decrement} className="step-button" aria-label={labels.decrease}>
        −
      </button>
      <div className="text-center">
        <div className="text-xl font-semibold text-white">{value}</div>
        <div className="text-xs text-slate-500">{suffix}</div>
      </div>
      <button type="button" onClick={increment} className="step-button" aria-label={labels.increase}>
        +
      </button>
    </div>
  );
}

function ResultDashboard({ result, text, units, modeText, isDirty }) {
  const survivalTone = getTone(result.survival);
  const fatigueTone = getTone(result.fatigue, true);
  const sleepChanceTone = getTone(result.sleepChance, true);

  const metrics = [
    {
      label: text.metrics.energy.label,
      value: result.energy,
      tone: getTone(result.energy),
      hint: text.metrics.energy.hint,
    },
    {
      label: text.metrics.fatigue.label,
      value: result.fatigue,
      tone: fatigueTone,
      hint: text.metrics.fatigue.hint,
    },
    {
      label: text.metrics.sleepChance.label,
      value: result.sleepChance,
      tone: sleepChanceTone,
      hint: text.metrics.sleepChance.hint,
    },
    {
      label: text.metrics.survival.label,
      value: result.survival,
      tone: survivalTone,
      hint: text.metrics.survival.hint,
    },
  ];

  return (
    <section className="space-y-5" aria-live="polite">
      <div className={`glass-panel overflow-hidden p-5 sm:p-6 lg:p-7 ${survivalTone.shadow}`}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="eyebrow">{text.eyebrow}</p>
              <span className="rounded-full border border-cyan-200/20 bg-cyan-300/[0.08] px-3 py-1 text-xs font-medium text-cyan-100">
                {text.activeMode}: {modeText.label}
              </span>
              {isDirty && (
                <span className="rounded-full border border-amber-200/20 bg-amber-300/[0.08] px-3 py-1 text-xs font-medium text-amber-100">
                  {text.pending}
                </span>
              )}
            </div>
            <h2 className="mt-3 text-balance text-3xl font-semibold text-white sm:text-4xl">{text.status[result.statusKey]}</h2>
            <p className="mt-3 max-w-xl text-slate-300">{text.microcopy[result.microcopyKey]}</p>
          </div>
          <EnergyBattery value={result.energy} label={text.energyBattery} />
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          <Stat label={text.sleep} value={formatDuration(result.sleepMinutes, units)} />
          <Stat label={text.stateColor} value={text.tones[survivalTone.name]} accent={survivalTone.text} />
          <Stat label={text.index} value={`${result.survival}%`} accent={survivalTone.text} />
        </div>

        <div className="mt-7">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-slate-400">{text.animatedScale}</span>
            <span className={survivalTone.text}>{result.survival}%</span>
          </div>
          <div className="progress-track relative h-4 overflow-hidden rounded-full bg-slate-950/70 ring-1 ring-white/10">
            <div
              className={`progress-fill h-full rounded-full bg-gradient-to-r ${survivalTone.gradient} transition-all duration-700 ease-out`}
              style={{ width: `${result.survival}%` }}
            />
            <div className="absolute inset-y-0 left-0 w-1/2 animate-scan bg-gradient-to-r from-transparent via-white/[0.35] to-transparent" />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {metrics.map((metric) => (
          <MetricBar key={metric.label} {...metric} />
        ))}
      </div>

      <AiVerdict result={result} text={text.ai} verdicts={text.verdicts} units={units} />
    </section>
  );
}

function Stat({ label, value, accent = 'text-white' }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 transition duration-300 hover:-translate-y-0.5 hover:bg-white/[0.09]">
      <div className="text-sm text-slate-400">{label}</div>
      <div className={`mt-2 text-xl font-semibold ${accent}`}>{value}</div>
    </div>
  );
}

function MetricBar({ label, value, tone, hint }) {
  return (
    <article
      className={`rounded-3xl border ${tone.border} ${tone.soft} p-5 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:scale-[1.01] ${tone.shadow}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-white">{label}</h3>
          <p className="mt-1 text-sm leading-5 text-slate-400">{hint}</p>
        </div>
        <span className={`text-2xl font-semibold ${tone.text}`}>{value}%</span>
      </div>
      <div className="progress-track mt-5 h-3 overflow-hidden rounded-full bg-slate-950/[0.65] ring-1 ring-white/10">
        <div
          className={`progress-fill h-full rounded-full bg-gradient-to-r ${tone.gradient} transition-all duration-700 ease-out`}
          style={{ width: `${value}%` }}
        />
      </div>
    </article>
  );
}

function EnergyBattery({ value, label }) {
  const tone = getTone(value);
  const segments = [20, 40, 60, 80, 100];

  return (
    <div className="w-full max-w-xs rounded-3xl border border-white/10 bg-slate-950/[0.35] p-4 transition duration-300 hover:-translate-y-0.5 hover:bg-slate-950/[0.45]">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm text-slate-400">{label}</span>
        <span className={`font-semibold ${tone.text}`}>{value}%</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="grid flex-1 grid-cols-5 gap-1 rounded-2xl border border-white/[0.15] bg-slate-950/80 p-1">
          {segments.map((segment) => (
            <span
              key={segment}
              className={`h-8 rounded-xl transition duration-500 ${
                value >= segment ? `battery-segment bg-gradient-to-t ${tone.gradient}` : 'bg-white/[0.06]'
              }`}
            />
          ))}
        </div>
        <div className={`h-8 w-2 rounded-r-full ${value > 12 ? tone.bg : 'bg-white/[0.12]'}`} />
      </div>
    </div>
  );
}

function AiVerdict({ result, text, verdicts, units }) {
  const tone = getTone(result.survival);
  const fullText = verdicts[result.verdictKey];
  const [phase, setPhase] = useState('analyzing');
  const [typedText, setTypedText] = useState('');

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let typingInterval;
    setPhase('analyzing');
    setTypedText('');

    if (prefersReducedMotion) {
      setPhase('ready');
      setTypedText(fullText);
      return undefined;
    }

    const phaseTimer = window.setTimeout(() => setPhase('survival'), 580);
    const typingTimer = window.setTimeout(() => {
      setPhase('ready');
      const chars = Array.from(fullText);
      let index = 0;

      typingInterval = window.setInterval(() => {
        index += 2;
        setTypedText(chars.slice(0, index).join(''));

        if (index >= chars.length) {
          window.clearInterval(typingInterval);
        }
      }, 18);
    }, 1260);

    return () => {
      window.clearTimeout(phaseTimer);
      window.clearTimeout(typingTimer);
      window.clearInterval(typingInterval);
    };
  }, [fullText, result.id]);

  const isReady = phase === 'ready';
  const systemMessage = phase === 'analyzing' ? text.analyzing : phase === 'survival' ? text.survival : text.ready;

  return (
    <aside className={`ai-panel glass-panel relative overflow-hidden p-5 sm:p-6 ${tone.shadow}`}>
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className={`absolute -right-16 -top-16 h-44 w-44 rounded-full ${tone.soft} blur-3xl`} />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-200/50 to-transparent" />
        <div className="absolute inset-y-0 left-0 w-1/2 animate-scan bg-gradient-to-r from-transparent via-cyan-100/[0.08] to-transparent" />
      </div>

      <div className="relative flex items-center gap-3">
        <div className={`grid h-11 w-11 place-items-center rounded-2xl ${tone.soft} ${tone.text} ai-core`}>AI</div>
        <div>
          <p className="eyebrow">{text.eyebrow}</p>
          <h3 className="text-lg font-semibold text-white">{text.title}</h3>
          <p className="mt-1 text-sm text-slate-400">{text.subtitle}</p>
        </div>
      </div>

      <div className="relative mt-5 rounded-2xl border border-white/10 bg-slate-950/[0.42] p-4" aria-live="polite">
        <div className="mb-4 flex items-center gap-3 text-sm text-slate-300">
          <span className={`h-2.5 w-2.5 rounded-full ${isReady ? tone.bg : 'bg-cyan-300'} animate-pulseSoft`} />
          {systemMessage}
        </div>
        <p className="min-h-[5.25rem] leading-7 text-slate-200">
          {isReady ? typedText : <span className="inline-block h-3 w-44 animate-pulse rounded-full bg-white/10" aria-hidden="true" />}
          {isReady && typedText.length < fullText.length && <span className="ml-0.5 inline-block h-5 w-2 translate-y-1 bg-cyan-200" />}
        </p>
      </div>

      <div className="relative mt-5 grid gap-3 sm:grid-cols-3">
        <MiniPill label={text.sleep} value={formatDuration(result.sleepMinutes, units)} />
        <MiniPill
          label={text.coffee}
          value={result.coffeeCount === 0 ? text.noCoffee : result.energy > 70 ? text.helped : text.trying}
        />
        <MiniPill label={text.classes} value={result.sleepChance > 65 ? text.risky : text.tolerable} />
      </div>
    </aside>
  );
}

function MiniPill({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 transition duration-300 hover:-translate-y-0.5 hover:bg-white/[0.09]">
      <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</div>
      <div className="mt-1 font-medium text-slate-100">{value}</div>
    </div>
  );
}

function LoadingOverlay({ text }) {
  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-slate-950/[0.72] px-6 backdrop-blur-md" role="status" aria-live="polite">
      <div className="w-full max-w-sm rounded-3xl border border-white/[0.12] bg-white/10 p-6 text-center shadow-glow">
        <div className="mx-auto h-16 w-16 rounded-full border-4 border-cyan-300/20 border-t-cyan-200 animate-spin" />
        <h2 className="mt-5 text-xl font-semibold text-white">{text.title}</h2>
        <p className="mt-2 text-sm text-slate-400">{text.subtitle}</p>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-950/70">
          <div className="h-full w-1/2 animate-scan rounded-full bg-cyan-200" />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [language, setLanguage] = useState('ru');
  const [studentMode, setStudentMode] = useState('normal');
  const [form, setForm] = useState(INITIAL_FORM);
  const [result, setResult] = useState(() => calculateSleep(INITIAL_FORM, 'normal'));
  const [isLoading, setIsLoading] = useState(false);
  const calculationTimerRef = useRef();
  const t = translations[language];

  const currentInputSignature = useMemo(() => getInputSignature(form, studentMode), [form, studentMode]);
  const isDirty = currentInputSignature !== result.inputSignature;
  const ambientTone = useMemo(() => getTone(result.survival), [result.survival]);

  const handleSubmit = (event) => {
    event.preventDefault();
    window.clearTimeout(calculationTimerRef.current);
    setIsLoading(true);

    calculationTimerRef.current = window.setTimeout(() => {
      setResult(calculateSleep(form, studentMode));
      setIsLoading(false);
    }, 820);
  };

  useEffect(() => () => window.clearTimeout(calculationTimerRef.current), []);

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0">
        <div className="ambient-blob absolute left-[-12%] top-[-12%] h-80 w-80 rounded-full bg-cyan-400/[0.14] blur-3xl" />
        <div className="ambient-blob ambient-blob-slow absolute bottom-[-16%] right-[-10%] h-96 w-96 rounded-full bg-rose-400/[0.12] blur-3xl" />
        <div className={`ambient-blob ambient-blob-mid absolute right-[18%] top-[20%] h-64 w-64 rounded-full ${ambientTone.soft} blur-3xl`} />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">{t.meta.product}</p>
            <h1 className="mt-3 max-w-3xl text-balance text-4xl font-semibold tracking-normal text-white sm:text-5xl lg:text-6xl">
              {t.meta.title}
            </h1>
            <p className="mt-4 max-w-2xl text-pretty text-base leading-7 text-slate-300 sm:text-lg">{t.meta.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:justify-end">
            <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.08] px-4 py-3 text-sm text-slate-300 backdrop-blur-xl">
              <span className={`h-2.5 w-2.5 rounded-full ${ambientTone.bg} animate-pulseSoft`} />
              {t.meta.live}
            </div>
            <LanguageSwitch language={language} onChange={setLanguage} labels={t.meta} />
          </div>
        </header>

        <div className="grid flex-1 gap-5 lg:grid-cols-[0.86fr_1.14fr] lg:items-start">
          <div>
            <ModeSelector mode={studentMode} onChange={setStudentMode} labels={t.modes} />
            <SleepForm
              form={form}
              onChange={setForm}
              onSubmit={handleSubmit}
              isLoading={isLoading}
              isDirty={isDirty}
              text={{ ...t.form, controls: t.controls }}
            />
          </div>
          <ResultDashboard
            result={result}
            text={{ ...t.results, status: t.status, microcopy: t.microcopy, verdicts: t.verdicts, ai: t.ai }}
            units={t.units}
            modeText={t.modes[result.mode]}
            isDirty={isDirty}
          />
        </div>
      </div>

      {isLoading && <LoadingOverlay text={t.loading} />}
    </main>
  );
}
