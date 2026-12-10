export const INITIAL_FORM = {
  sleepTime: '23:40',
  wakeTime: '07:10',
  classes: 4,
  coffee: 2,
  hasWork: false,
};

export const STUDENT_MODES = ['normal', 'session', 'deadline', 'discordNight'];
export const COUNT_LIMITS = { classes: 9, coffee: 10 };

const STORAGE_KEY = 'sleep-student:session:v1';
const DEFAULT_SESSION = {
  language: 'ru',
  form: INITIAL_FORM,
  studentMode: 'normal',
  calculation: { form: INITIAL_FORM, mode: 'normal' },
};

function readForm(form, allowEmpty = false) {
  if (!form) return null;
  const { sleepTime, wakeTime, classes, coffee, hasWork } = form;
  const validTime = (time) => typeof time === 'string'
    && ((allowEmpty && time === '') || /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time));
  const validCount = (value, limit) => Number.isInteger(value) && value >= 0 && value <= limit;
  if (!validTime(sleepTime) || !validTime(wakeTime) || !validCount(classes, COUNT_LIMITS.classes)
    || !validCount(coffee, COUNT_LIMITS.coffee) || typeof hasWork !== 'boolean') return null;
  return { sleepTime, wakeTime, classes, coffee, hasWork };
}

export function readSession() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    if (!saved) return DEFAULT_SESSION;

    const calculationForm = readForm(saved.calculation?.form);
    return {
      language: saved.language === 'en' ? 'en' : 'ru',
      studentMode: STUDENT_MODES.includes(saved.studentMode) ? saved.studentMode : 'normal',
      form: readForm(saved.form, true) ?? INITIAL_FORM,
      calculation: calculationForm && STUDENT_MODES.includes(saved.calculation?.mode)
        ? { form: calculationForm, mode: saved.calculation.mode }
        : DEFAULT_SESSION.calculation,
    };
  } catch {
    return DEFAULT_SESSION;
  }
}

export function saveSession(session) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // The calculator can still run when browser storage is unavailable.
  }
}
