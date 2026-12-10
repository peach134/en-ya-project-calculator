const advice = {
  ru: {
    short: 'После такой короткой ночи оставь на день только то, что нельзя перенести.',
    limited: 'Начни с задачи, где нужна концентрация, а рутину оставь на потом.',
    rested: 'Используй запас энергии для дела, которое обычно откладываешь.',
    restedBusy: 'По расчёту запас сил будет уходить быстрее обычного. Выбери одно главное дело на день.',
    fatigue: 'Если днём начнёт клонить в сон, пересмотри планы на вечер и оставь время на отдых.',
    light: 'Если расписание позволяет, оставь один свободный промежуток на случай, если дела затянутся.',
    busy: 'Между парами выбери один перерыв, в который ничего не будешь доделывать.',
    work: 'Перед сменой закрой одно срочное дело. Остальной список можно пересмотреть после работы.',
    coffeeHeavy: 'Не закладывай ещё одну чашку как условие, чтобы доделать план. Лучше сократи сам план.',
    coffeeSome: 'Если после кофе всё равно тяжело сосредоточиться, разбей большое дело на короткие шаги.',
    coffeeNone: 'Если заметишь, что перечитываешь одно и то же, прервись на короткую паузу.',
    session: 'На сессии выбери одну тему и проверь себя на коротком наборе вопросов.',
    deadline: 'Перед дедлайном отдели то, без чего работу не примут, от того, что просто хочется отполировать.',
    discordNight: 'Поставь напоминание закончить вечерний созвон, пока «ещё пять минут» не стали ещё одним часом.',
    normal: [
      'Назначь себе время закончить дела вечером и придержись его.',
      'В конце дня запиши первый шаг на завтра, чтобы не прокручивать весь список перед сном.',
    ],
  },
  en: {
    short: 'After a night this short, keep today’s list to things that genuinely cannot wait.',
    limited: 'Start with the task that needs the most focus and leave routine work for later.',
    rested: 'Use the energy you have for something you normally put off.',
    restedBusy: 'The estimate suggests your energy could run down faster than usual. Pick one priority for the day.',
    fatigue: 'If you start nodding off during the day, trim your evening plans and leave time to rest.',
    light: 'Your schedule has some room. Keep a little of it free in case the day runs long.',
    busy: 'Pick one break between classes and keep it free from catch-up work.',
    work: 'Before your shift, finish one urgent task. Revisit the rest of the list after work.',
    coffeeHeavy: 'If the plan depends on another coffee, make the plan smaller instead.',
    coffeeSome: 'If it is still hard to focus after coffee, break a big task into smaller steps.',
    coffeeNone: 'If you catch yourself rereading the same thing, take a short break.',
    session: 'For exam prep, pick one topic and test yourself with a small set of questions.',
    deadline: 'Separate what you need to submit from what you would merely like to polish.',
    discordNight: 'Set a reminder to leave the evening call before “five more minutes” turns into another hour.',
    normal: [
      'Set a time to finish working this evening and stick to it.',
      'Write down the first step for tomorrow so you can stop running through the whole list at bedtime.',
    ],
  },
};

export function getAdvice(result, language) {
  const copy = advice[language];
  const { sleepMinutes, classes, coffeeCount, hasWork, mode, fatigue, sleepChance } = result;
  const highFatigue = sleepChance >= 65 || fatigue >= 70;
  const sleep = sleepMinutes < 300 ? copy.short : sleepMinutes < 420 ? copy.limited : highFatigue ? copy.restedBusy : copy.rested;
  const workload = hasWork ? copy.work : classes >= 4 ? copy.busy : copy.light;
  const coffee = coffeeCount >= 3 ? copy.coffeeHeavy : coffeeCount > 0 ? copy.coffeeSome : copy.coffeeNone;
  const plan = mode === 'normal' ? copy.normal[(sleepMinutes + classes + coffeeCount) % 2] : copy[mode];
  const schedule = [workload, ...(highFatigue ? [copy.fatigue] : [])];

  return { sleep, schedule, coffee, plan };
}
