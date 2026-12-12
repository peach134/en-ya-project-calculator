import { Moon } from './Moon';
import { Share } from './Share';
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AmbientLights, LanguageSwitch } from './interaction.jsx';
import { getAdvice } from './advice.js';
import { COUNT_LIMITS, STUDENT_MODES, readSession, saveSession } from './session.js';

const translations = {
  ru: {
    meta: {
      title: 'Калькулятор сна студента',
      titleLead: 'Калькулятор',
      titleDetail: 'сна студента',
      subtitle: 'Как сон, пары и кофе повлияют на твой день?',
      language: 'Язык',
    },
    form: {
      eyebrow: 'сон и расписание',
      title: 'Как прошла ночь?',
      sleepTime: 'Лёг спать',
      wakeTime: 'Подъём',
      classes: 'Пар сегодня',
      coffee: 'Чашки кофе',
      workTitle: 'Сегодня есть работа',
      workHint: 'Смена увеличит нагрузку.',
      submit: 'Рассчитать состояние',
      recalculate: 'Пересчитать состояние',
      submitLoading: 'Считаем…',
    },
    modes: {
      eyebrow: 'режим дня',
      normal: {
        label: 'Обычный',
        description: 'Обычный учебный день без авралов.',
      },
      session: {
        label: 'Сессия',
        description: 'Пары утомляют сильнее обычного.',
      },
      deadline: {
        label: 'Дедлайн',
        description: 'Больше дел, сильнее эффект кофе.',
      },
      discordNight: {
        label: 'Ночь в Discord',
        description: 'Ночной созвон добавляет усталости.',
      },
    },
    results: {
      eyebrow: 'результат',
      sleep: 'Сон',
      scale: 'Запас сил',
      pending: 'Обнови расчёт',
      metrics: {
        energy: {
          label: 'Энергия',
          hint: 'примерный запас сил',
        },
        fatigue: {
          label: 'Усталость',
          hint: 'с учётом сна и нагрузки',
        },
        sleepChance: {
          label: 'Сонливость',
          hint: 'насколько может клонить в сон',
        },
      },
    },
    status: {
      alive: 'Сил на день должно хватить',
      coffee: 'Лучше сбавить темп',
      noCoffee: 'День потребует усилий',
      resignation: 'Запас сил на исходе',
      experiment: 'Время беречь силы',
    },
    microcopy: {
      alive: 'По расчёту у тебя есть запас на обычные дела.',
      coffee: 'Даже с учётом кофе лучше оставить в расписании паузу.',
      noCoffee: 'Оставь время на перерыв, особенно если день затянется.',
      resignation: 'По расчёту нагрузка высокая даже с учётом кофе.',
      resignationNoCoffee: 'По расчёту нагрузка высокая. Начни с самого необходимого.',
      experiment: 'Оставь обязательное, а остальное по возможности перенеси.',
    },
    ai: {
      title: 'Советы на сегодня',
      subtitle: 'Подобраны по твоим ответам',
      analyzing: 'Обдумываю…',
      writing: 'Пишу советы…',
      ready: 'Советы готовы',
    },
    loading: {
      title: 'Считаем результат',
      subtitle: 'Учитываем сон и нагрузку на сегодня.',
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
      title: 'Student Sleep Calculator',
      titleLead: 'Student Sleep',
      titleDetail: 'Calculator',
      subtitle: 'How will sleep, classes and coffee affect your day?',
      language: 'Language',
    },
    form: {
      eyebrow: 'sleep and schedule',
      title: 'How did you sleep?',
      sleepTime: 'Bedtime',
      wakeTime: 'Wake-up time',
      classes: 'Classes today',
      coffee: 'Cups of coffee',
      workTitle: 'Work shift today',
      workHint: 'A shift adds to your workload.',
      submit: 'Calculate',
      recalculate: 'Recalculate',
      submitLoading: 'Calculating…',
    },
    modes: {
      eyebrow: 'day mode',
      normal: {
        label: 'Normal',
        description: 'A regular day of classes.',
      },
      session: {
        label: 'Exam season',
        description: 'Classes count more toward fatigue.',
      },
      deadline: {
        label: 'Deadline',
        description: 'More pressure, stronger coffee boost.',
      },
      discordNight: {
        label: 'Discord night',
        description: 'Late calls add to your fatigue.',
      },
    },
    results: {
      eyebrow: 'result',
      sleep: 'Sleep',
      scale: 'Stamina',
      pending: 'Recalculate',
      metrics: {
        energy: {
          label: 'Energy',
          hint: 'estimated energy reserve',
        },
        fatigue: {
          label: 'Fatigue',
          hint: 'based on sleep and workload',
        },
        sleepChance: {
          label: 'Sleepiness',
          hint: 'how likely you are to feel drowsy',
        },
      },
    },
    status: {
      alive: 'Energy to get through the day',
      coffee: 'Ease up where you can',
      noCoffee: 'Today may take some effort',
      resignation: 'Running low on energy',
      experiment: 'Time for low-power mode',
    },
    microcopy: {
      alive: 'The estimate leaves room for your usual plans.',
      coffee: 'Even with coffee factored in, leave room for a break.',
      noCoffee: 'Leave time for a break, especially if the day runs long.',
      resignation: 'The estimated workload is high even with coffee factored in.',
      resignationNoCoffee: 'The estimated workload is high. Start with what cannot wait.',
      experiment: 'Keep the essentials and move anything that can wait.',
    },
    ai: {
      title: 'Today’s advice',
      subtitle: 'Based on your inputs',
      analyzing: 'Thinking…',
      writing: 'Writing advice…',
      ready: 'Advice ready',
    },
    loading: {
      title: 'Calculating your result',
      subtitle: 'Taking your sleep and today’s plans into account.',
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
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (!hours) return `${minutes} ${units.minute}`;
  if (!minutes) return `${hours} ${units.hour}`;
  return `${hours} ${units.hour} ${minutes} ${units.minute}`;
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
      border: 'border-emerald-300/[0.07]',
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
      border: 'border-yellow-200/[0.07]',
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
      border: 'border-orange-300/[0.07]',
      gradient: 'from-orange-300 via-amber-400 to-red-300',
      shadow: 'shadow-[0_0_30px_rgba(251,146,60,0.22)]',
    };
  }

  return {
    name: 'red',
    text: 'text-red-200',
    bg: 'bg-red-400',
    soft: 'bg-red-400/[0.12]',
    border: 'border-red-300/[0.07]',
    gradient: 'from-red-300 via-rose-400 to-orange-400',
    shadow: 'shadow-[0_0_30px_rgba(248,113,113,0.25)]',
  };
};

const getResultKeys = (survival, coffeeCount) => {
  if (survival < 28) {
    return {
      statusKey: 'experiment',
      microcopyKey: 'experiment',
    };
  }

  if (survival < 45) {
    return {
      statusKey: 'resignation',
      microcopyKey: coffeeCount > 0 ? 'resignation' : 'resignationNoCoffee',
    };
  }

  if (survival < 68) {
    return {
      statusKey: coffeeCount > 0 ? 'coffee' : 'noCoffee',
      microcopyKey: coffeeCount > 0 ? 'coffee' : 'noCoffee',
    };
  }

  return {
    statusKey: 'alive',
    microcopyKey: 'alive',
  };
};

const calculateSleep = ({ sleepTime, wakeTime, classes, coffee, hasWork }, studentMode = 'normal') => {
  const modifier = modeModifiers[studentMode] ?? modeModifiers.normal;
  const sleepStart = timeToMinutes(sleepTime);
  let wake = timeToMinutes(wakeTime);

  if (wake < sleepStart) {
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
    classes: Number(classes),
    coffeeCount,
    hasWork,
    sleepMinutes,
    sleepHours,
    energy: Math.round(energy),
    fatigue: Math.round(fatigue),
    sleepChance: Math.round(sleepChance),
    survival: roundedSurvival,
    ...getResultKeys(roundedSurvival, coffeeCount),
  };
};

function ModeIcon({mode}) {
  const paths = {
    normal: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>,
    session: <path d="M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6m4-2v7"/>,
    deadline: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/></>,
    discordNight: <path d="M3 16v-4a9 9 0 0 1 18 0v4M3 14q0-2 2-2h2v8H5q-2 0-2-2zm18 0q0-2-2-2h-2v8h2q2 0 2-2z"/>,
  };
  return <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[mode]}</svg>;
}

function ModeSelector({ mode, onChange, labels }) {
  return (
    <section className="glass-panel mode-panel mb-5 p-4 sm:p-5" data-locale-position>
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="eyebrow" data-locale-copy>{labels.eyebrow}</p>
      </div>
      <div className="student-mode-grid grid gap-2 sm:gap-3" role="group" aria-label={labels.eyebrow}>
        {STUDENT_MODES.map((item) => {
          const isActive = mode === item;
          const modeText = labels[item];

          return (
            <button
              key={item}
              type="button"
              onClick={() => onChange(item)}
              aria-pressed={isActive}
              className={`mode-choice group min-w-0 rounded-2xl border p-3 text-left transition-colors sm:p-4 ${
                isActive
                  ? 'border-cyan-200/[0.11] bg-cyan-300/[0.14] shadow-glow'
                  : 'border-white/[0.045] bg-white/[0.055] hover:border-cyan-200/[0.10] hover:bg-white/[0.08]'
              }`}
            >
              <ModeIcon mode={item} />
              <span data-locale-copy>{modeText.label}</span>
            </button>
          );
        })}
      </div>
      <p className="mode-description" aria-live="polite" data-locale-copy>{labels[mode].description}</p>
    </section>
  );
}

function SleepForm({ form, onChange, onSubmit, isLoading, isDirty, text }) {
  const update = (field, value) => onChange({ ...form, [field]: value });

  return (
    <form onSubmit={onSubmit} className="glass-panel sleep-form p-5 sm:p-6 lg:p-7" data-locale-position>
      <div className="mb-7" data-locale-copy>
        <p className="eyebrow">{text.eyebrow}</p>
        <h2 className="mt-2 text-2xl font-semibold text-white">{text.title}</h2>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label={text.sleepTime} inputId="sleep-time">
          <input
            id="sleep-time"
            type="time"
            name="sleepTime"
            autoComplete="off"
            value={form.sleepTime}
            onChange={(event) => update('sleepTime', event.target.value)}
            className="input-control"
            required
          />
        </Field>

        <Field label={text.wakeTime} inputId="wake-time">
          <input
            id="wake-time"
            type="time"
            name="wakeTime"
            autoComplete="off"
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
            max={COUNT_LIMITS.classes}
            onChange={(value) => update('classes', value)}
            label={text.classes}
            labels={text.controls}
          />
        </Field>

        <Field label={text.coffee}>
          <Stepper
            value={form.coffee}
            min={0}
            max={COUNT_LIMITS.coffee}
            onChange={(value) => update('coffee', value)}
            label={text.coffee}
            labels={text.controls}
          />
        </Field>
      </div>

      <label className="mt-5 flex cursor-pointer items-center justify-between gap-5 rounded-2xl border border-white/[0.045] bg-white/[0.06] p-4 transition-colors">
        <span data-locale-copy>
          <span className="block font-medium text-white">{text.workTitle}</span>
          <span className="mt-1 block text-sm text-slate-400">{text.workHint}</span>
        </span>
        <input
          type="checkbox"
          name="hasWork"
          checked={form.hasWork}
          onChange={(event) => update('hasWork', event.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={`relative h-8 w-14 shrink-0 rounded-full transition duration-300 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-cyan-200 ${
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
        aria-disabled={isLoading}
        className="calculate-button mt-7 w-full rounded-2xl px-4 py-4 font-semibold"
      >
        <span data-locale-copy>{isLoading ? text.submitLoading : isDirty ? text.recalculate : text.submit}</span>
      </button>
    </form>
  );
}

function Field({ label, inputId, children }) {
  const Label = inputId ? 'label' : 'span';

  return (
    <div className="min-w-0">
      <Label data-locale-copy htmlFor={inputId} className="mb-2 block text-sm font-medium text-slate-300">{label}</Label>
      {children}
    </div>
  );
}

function Stepper({ value, min, max, onChange, label, labels }) {
  const decrement = () => onChange(Math.max(min, Number(value) - 1));
  const increment = () => onChange(Math.min(max, Number(value) + 1));

  return (
    <div
      className="flex h-14 items-center justify-between overflow-hidden rounded-2xl border border-white/[0.045] bg-slate-950/[0.45] transition duration-300 hover:border-cyan-200/[0.10] hover:bg-slate-950/[0.58]"
      role="group"
      aria-label={label}
    >
      <button type="button" onClick={decrement} disabled={value <= min} className="step-button" aria-label={labels.decrease}>
        −
      </button>
      <output className="px-1 text-center text-xl font-semibold text-white" aria-label={label}>{value}</output>
      <button type="button" onClick={increment} disabled={value >= max} className="step-button" aria-label={labels.increase}>
        +
      </button>
    </div>
  );
}

function ResultDashboard({ result, text, units, modeText, language, isDirty }) {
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
  ];

  return (
    <section className="results-panel" id="results" tabIndex={-1}>
      <div className="glass-panel report" data-locale-position>
        <div className="result-meta-top" data-locale-copy>
          <p className="eyebrow">{text.eyebrow}</p>
          <span className="result-pending" data-visible={isDirty} aria-hidden={!isDirty}>
            <span className="result-pending-dot" />{text.pending}
          </span>
        </div>
        <div className="summary">
          <div className={`dial ${survivalTone.text}`}>
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="53" stroke="#ffffff10" />
              <circle cx="60" cy="60" r="53" pathLength="100" stroke="currentColor"
                strokeLinecap="round" strokeDasharray="100" strokeDashoffset={100-result.survival} />
            </svg>
            <strong><Percent value={result.survival}/></strong>
            <span data-locale-copy>{text.scale}</span>
          </div>
          <h2 data-locale-copy>{text.status[result.statusKey]}</h2>
          <p data-locale-copy>{text.microcopy[result.microcopyKey]}</p>
        </div>
        <div className="report-details">
          <span><span data-locale-copy>{text.sleep}</span><strong data-locale-copy>{formatDuration(result.sleepMinutes, units)}</strong></span>
          <span><span data-locale-copy>{language==='ru'?'Режим':'Mode'}</span><strong data-locale-copy>{modeText.label}</strong></span>
        </div>
        <div className="result-metrics">
          {metrics.map(({label,value,tone,hint},index) => (
            <article key={index} title={hint} style={{'--delay':index*90+'ms'}}>
              <h3 data-locale-copy>{label}</h3>
              <div className="progress-track">
                <div className={`progress-fill bg-gradient-to-r ${tone.gradient}`} style={{width:value+'%'}}/>
              </div>
              <strong className={tone.text}><Percent value={value} delay={index*90}/></strong>
            </article>
          ))}
        </div>
        <div className="report-actions">
          <Share result={result} duration={formatDuration(result.sleepMinutes,units)} mode={modeText.label} language={language}/>
          <button className="edit-input" onClick={()=>jumpTo('inputs')}><span data-locale-copy>{language==='ru'?'Изменить':'Edit'}</span></button>
        </div>
      </div>
      <AiVerdict result={result} text={text.ai} language={language} />
    </section>
  );
}

function jumpTo(id) {
  const element=document.getElementById(id);
  element.focus({preventScroll:true});
  element.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}

function Percent({value,delay=0}) {
  const [shown,setShown]=useState(value);
  const current=useRef(value);
  useEffect(()=>{
    const from=current.current;
    if (from===value) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      current.current=value;
      setShown(value);
      return;
    }
    const start=performance.now()+delay;
    let frame;
    function tick(time) {
      const t=Math.max(0,Math.min(1,(time-start)/700));
      current.current=Math.round(value+(from-value)*(1-t)**3);
      setShown(current.current);
      if(t<1) frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[value,delay]);
  return <span aria-label={value+'%'}>{shown}%</span>;
}

function AiVerdict({ result, text, language }) {
  const tone = getTone(result.survival);
  const advice = getAdvice(result, language);
  const first = `${advice.sleep} ${advice.schedule.join(' ')}`;
  const second = `${advice.coffee} ${advice.plan}`;
  const initialId = useRef(result.id);
  const [reveal, setReveal] = useState({ id: result.id, progress: 1 });
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    const id = result.id;
    if (id === initialId.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setReveal({ id, progress: 1 });
      return undefined;
    }

    const started = performance.now();
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - started - 420;
      if (elapsed < 0) return;
      const progress = Math.min(1, elapsed / 2100);
      setReveal({ id, progress });
      if (progress === 1) window.clearInterval(timer);
    }, 36);
    return () => window.clearInterval(timer);
  }, [result.id]);

  const progress = reveal.id === result.id ? reveal.progress : -1;
  const isReady = progress === 1;
  const visibleLength = Math.floor(Math.max(0, progress) * (first.length + second.length));
  const writingFirst = progress >= 0 && !isReady && visibleLength < first.length;

  return (
    <aside className="ai-panel glass-panel relative overflow-hidden p-5 sm:p-6" data-locale-position>
      <div className="relative flex items-center gap-3">
        <div className="advice-avatar" data-writing={!isReady} aria-hidden="true">
          AI
          {!avatarFailed && <img src="/advisor.webp" width="44" height="44" alt="" onError={() => setAvatarFailed(true)} />}
        </div>
        <div data-locale-copy>
          <h3 className="text-lg font-semibold text-white">{text.title}</h3>
          <p className="mt-1 text-sm text-slate-400">{text.subtitle}</p>
        </div>
      </div>

      <div className="advice-content relative mt-5 rounded-2xl p-4">
        <div className="mb-4 flex min-h-5 items-center gap-3 text-sm text-slate-300" role="status">
          <span className={`h-2 w-2 shrink-0 rounded-full ${isReady ? tone.bg : 'bg-cyan-300'}`} />
          <span data-locale-copy>{progress < 0 ? text.analyzing : isReady ? text.ready : text.writing}</span>
          {progress < 0 && <span className="advice-thinking" aria-hidden="true"><i /><i /><i /></span>}
        </div>
        <div data-locale-copy className="relative leading-7 text-slate-200">
          <div className={`space-y-3 ${isReady ? '' : 'invisible'}`}>
            <p>{first}</p>
            <p>{second}</p>
          </div>
          {!isReady && progress >= 0 && (
            <div className="absolute inset-0 space-y-3" aria-hidden="true">
              <p>{first.slice(0, visibleLength)}{writingFirst && <span className="advice-caret" />}</p>
              {!writingFirst && <p>{second.slice(0, Math.max(0, visibleLength - first.length))}<span className="advice-caret" /></p>}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

function LoadingOverlay({ text, visible }) {
  return (
    <div className="calculation-overlay" data-visible={visible} aria-hidden={!visible} role="status">
      <div className="calculation-dialog w-full max-w-sm rounded-3xl p-6 text-center">
        <div className="mx-auto h-12 w-12 rounded-full border-[3px] border-cyan-300/15 border-t-cyan-200 animate-spin" />
        <h2 className="mt-5 text-xl font-semibold text-white">{text.title}</h2>
        <p className="mt-2 text-sm text-slate-300">{text.subtitle}</p>
      </div>
    </div>
  );
}

export default function App() {
  const [initialSession] = useState(readSession);
  const [language, setLanguage] = useState(initialSession.language);
  const [selectedLanguage, setSelectedLanguage] = useState(initialSession.language);
  const [studentMode, setStudentMode] = useState(initialSession.studentMode);
  const [form, setForm] = useState(initialSession.form);
  const [calculation, setCalculation] = useState(initialSession.calculation);
  const [isLoading, setIsLoading] = useState(false);
  const calculationTimerRef = useRef();
  const page = useRef(null);
  const previousPositions = useRef(null);
  const localeAnimations = useRef([]);
  const t = translations[language];

  const result = useMemo(() => calculateSleep(calculation.form, calculation.mode), [calculation]);
  const currentInputSignature = useMemo(() => getInputSignature(form, studentMode), [form, studentMode]);
  const isDirty = currentInputSignature !== result.inputSignature;
  const ambientTone = useMemo(() => getTone(result.survival).name, [result.survival]);

  // Move the switch immediately. Swap the copy only after the outgoing text fades.
  useLayoutEffect(() => {
    if (selectedLanguage === language) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLanguage(selectedLanguage);
      return;
    }
    const timer = setTimeout(() => {
      previousPositions.current = [...page.current.querySelectorAll('[data-locale-position]')]
        .map(element => [element, element.getBoundingClientRect().top]);
      setLanguage(selectedLanguage);
    }, 140);
    return () => clearTimeout(timer);
  }, [selectedLanguage, language]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isLoading) return;
    window.clearTimeout(calculationTimerRef.current);
    setIsLoading(true);

    calculationTimerRef.current = window.setTimeout(() => {
      setCalculation({ form, mode: studentMode });
      setIsLoading(false);
      if (matchMedia('(max-width: 1023px)').matches) requestAnimationFrame(()=>jumpTo('results'));
    }, 820);
  };

  useEffect(() => () => {
    window.clearTimeout(calculationTimerRef.current);
    localeAnimations.current.forEach((animation) => animation.cancel());
  }, []);

  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.title = t.meta.title;
    localeAnimations.current.forEach((animation) => animation.cancel());
    localeAnimations.current = [];

    const positions = previousPositions.current;
    previousPositions.current = null;
    if (!positions) return;

    const timing = { duration: 255, easing: 'cubic-bezier(0.2, 0.75, 0.25, 1)' };
    const offsets = positions.map(([element, top]) => [element, top - element.getBoundingClientRect().top]);
    offsets.forEach(([element, offset]) => {
      if (Math.abs(offset) < 1) return;
      localeAnimations.current.push(element.animate([
        { transform: `translateY(${offset}px)` },
        { transform: 'translateY(0)' },
      ], timing));
    });

  }, [language, t.meta.title]);

  useLayoutEffect(() => {
    saveSession({ language: selectedLanguage, studentMode, form, calculation });
  }, [selectedLanguage, studentMode, form, calculation]);

  return (
    <main ref={page} data-translating={selectedLanguage !== language} className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <AmbientLights tone={ambientTone} />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="mb-8 sm:mb-10">
          <div className="mb-6 flex items-center justify-between gap-4 sm:mb-8">
            <div className="sleep-wordmark">
              <span className="sleep-wordmark-icon" aria-hidden="true" />
              Sleep Student
            </div>
            <LanguageSwitch language={selectedLanguage} onChange={setSelectedLanguage} labels={t.meta} />
          </div>
          <div className="hero">
            <Moon hours={result.sleepHours} language={language}/>
            <h1 data-locale-copy className="sleep-heading">
              <span>{t.meta.titleLead}</span>{' '}
              <span className="sleep-heading-accent">{t.meta.titleDetail}</span>
            </h1>
            <p data-locale-copy className="mt-3 max-w-2xl text-pretty leading-7 text-slate-300 sm:text-lg">{t.meta.subtitle}</p>
          </div>
        </header>

        <div className="grid flex-1 gap-5 lg:grid-cols-[0.86fr_1.14fr] lg:items-start">
          <div id="inputs" tabIndex={-1}>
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
            text={{ ...t.results, status: t.status, microcopy: t.microcopy, ai: t.ai }}
            language={language}
            units={t.units}
            modeText={t.modes[result.mode]}
            isDirty={isDirty}
          />
        </div>
      </div>

      <LoadingOverlay text={t.loading} visible={isLoading} />
    </main>
  );
}
