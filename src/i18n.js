const russian = {
  'FrameDelta | Benchmark workbench':'FrameDelta | Лаборатория замеров',
  'Compare two PC gaming frame-time captures, entirely in your browser.':'Сравнивайте время кадра в играх прямо в браузере.',
  'Interface language':'Язык интерфейса',
  'Skip to analysis':'Перейти к анализу',
  'LOCAL ANALYSIS':'ЛОКАЛЬНЫЙ АНАЛИЗ',
  '01 / BENCHMARK WORKBENCH':'01 / ЛАБОРАТОРИЯ ЗАМЕРОВ',
  'Beyond average FPS':'Не только средний FPS',
  'Compare two gaming captures and see if a settings change actually reduced stutter. Your CSVs stay in this browser.':'Сравните два замера и проверьте, стало ли меньше фризов после смены настроек. CSV не отправляются из браузера.',
  'Load example captures':'Загрузить примеры',
  'Experiment lab ↓':'Серии замеров ↓',
  'Benchmark captures':'Файлы замеров',
  'Baseline':'Исходный вариант',
  'Candidate':'Новый вариант',
  'Original settings':'Исходные настройки',
  'Changed settings':'Изменённые настройки',
  'Baseline CSV':'CSV исходного замера',
  'Candidate CSV':'CSV нового замера',
  'Clear baseline':'Убрать исходный замер',
  'Clear candidate':'Убрать новый замер',
  'Analysis settings':'Настройки анализа',
  'Frame budget':'Порог времени кадра',
  '16.67 ms · 60 FPS':'16,67 мс · 60 FPS',
  '33.33 ms · 30 FPS':'33,33 мс · 30 FPS',
  '50 ms · long hitches':'50 мс · сильные фризы',
  '8.33 ms · 120 FPS':'8,33 мс · 120 FPS',
  'Trim warm-up (s)':'Пропуск начала (с)',
  'Setup notes':'Заметки о настройках',
  '(optional)':'(необязательно)',
  'Map, resolution, settings…':'Карта, разрешение, настройки…',
  '02 / ANALYSIS':'02 / АНАЛИЗ',
  'Capture comparison':'Сравнение замеров',
  'Download report ↓':'Скачать отчёт ↓',
  'Load a CSV in either slot or try the synthetic example.':'Загрузите CSV в любое поле или попробуйте пример с тестовыми данными.',
  'Performance summary. Delta compares candidate against baseline.':'Сводка. Изменение рассчитано для нового варианта относительно исходного.',
  'Metric':'Показатель',
  'B vs A':'B к A',
  'Frame-time timeline':'Время кадра по ходу замера',
  'Frame time against elapsed seconds':'Время кадра в зависимости от прошедших секунд',
  'Lower is better. Each bucket shows its slowest frame, so isolated spikes stay visible. The dashed line marks the selected budget.':'Чем ниже, тем лучше. Показан самый длинный кадр в каждой группе, поэтому отдельные скачки видны. Пунктиром отмечен порог.',
  'Frame-time distribution':'Распределение времени кадра',
  'Share of frames in fixed time bands. Lower bands indicate smoother rendering.':'Доля кадров в каждом диапазоне. Короткие кадры чаще соответствуют более плавной игре.',
  '03 / EXPERIMENT LAB':'03 / СЕРИИ ЗАМЕРОВ',
  'Repeat, then compare':'Сравнивайте серии прогонов',
  'Load sample experiment':'Открыть пример эксперимента',
  'Save runs under a fixed frame budget and warm-up trim. Compare the median and spread across runs, not just individual frames.':'Сохраняйте прогоны с одинаковым порогом и пропуском начала. Сравнивайте медиану и разброс между прогонами.',
  'Experiment name':'Название эксперимента',
  'CS2 · low vs. medium':'CS2 · низкие и средние',
  'Capture protocol':'Условия замера',
  'Same replay, resolution, capture duration, hardware; only graphics preset changes.':'Одинаковые демка, разрешение, длительность и ПК. Меняются только настройки графики.',
  'Create experiment':'Создать эксперимент',
  'Uses the budget and trim selected above.':'Использует порог и пропуск начала из настроек выше.',
  'Saved experiment':'Сохранённый эксперимент',
  'No experiments yet':'Экспериментов пока нет',
  'Back up JSON ↓':'Скачать копию JSON ↓',
  'Import backup':'Импортировать копию',
  'Trial report ↓':'Скачать отчёт по серии ↓',
  'Save current A':'Сохранить текущий A',
  'Save current B':'Сохранить текущий B',
  'Trial-level medians and interquartile ranges for each group':'Медианы и межквартильные размахи по прогонам для каждой группы',
  'A · median [IQR]':'A · медиана [IQR]',
  'B · median [IQR]':'B · медиана [IQR]',
  'Saved trials':'Сохранённые прогоны',
  'Manage this experiment':'Управление экспериментом',
  'Back up results before deleting. Raw captures are not stored.':'Перед удалением скачайте копию. Исходные CSV не сохраняются.',
  'Delete experiment':'Удалить эксперимент',
  '04 / FIELD GUIDE':'04 / КАК ПРОВОДИТЬ ЗАМЕРЫ',
  'Make the comparison fair':'Как сравнивать корректно',
  '01. Capture the same scene':'01. Используйте одну и ту же сцену',
  'Capture the same route, map or replay for both runs. Keep the hardware, resolution and game version fixed except for the setting being tested. Repeat each setup.':'Запишите один и тот же маршрут, карту или отрезок демки. Не меняйте ПК, разрешение и версию игры. Меняйте только проверяемую настройку и повторяйте прогоны.',
  '02. Export per-frame data':'02. Выгрузите время каждого кадра',
  'Import PresentMon-style':'Импортируйте столбец PresentMon',
  'or a plain':'или обычный столбец',
  'column. Use one process and swap chain per file. Max 16 MiB and 500,000 rows per capture.':'из CSV. В каждом файле должен быть один процесс и одна цепочка кадров. Лимит: 16 МиБ и 500 000 строк на замер.',
  '03. Read the slow tail':'03. Посмотрите на самые длинные кадры',
  '1% low is FPS derived from the mean of the slowest 1% of frames. P99 and the share beyond your budget show hitching even if average FPS barely changes.':'1% low — это FPS, рассчитанный по среднему времени 1% самых длинных кадров. P99 и доля кадров выше порога помогают увидеть фризы, даже если средний FPS почти не меняется.',
  'No upload · No account · No telemetry':'Без отправки файлов · Без аккаунта · Без телеметрии',
  'Average FPS':'Средний FPS',
  'Median frame':'Медиана времени кадра',
  'P95 frame':'P95 времени кадра',
  'P99 frame':'P99 времени кадра',
  'Frames over budget':'Кадры выше порога',
  'Frame time (ms)':'Время кадра (мс)',
  'ms':'мс', 's':'с', 'fps':'FPS', 'frames':'кадров', 'pp':'п. п.',
  'better':'лучше', 'worse':'хуже',
  'Example A · original':'Пример A · исходный',
  'Example B · fewer hitches':'Пример B · меньше фризов',
  'Reading CSV…':'Чтение CSV…',
  'Use a CSV of 16 MiB or less.':'Загрузите CSV размером не больше 16 МиБ.',
  'Previous capture kept.':'Предыдущий замер сохранён.',
  'Enter a trim between 0 and 600 seconds in 0.5-second steps.':'Укажите пропуск от 0 до 600 секунд с шагом 0,5 секунды.',
  'synthetic sample':'тестовые данные',
  '{n} invalid row(s) skipped':'пропущено строк с ошибками: {n}',
  '{n} warm-up frames excluded':'исключено кадров в начале: {n}',
  'Durations differ by over 20%; compare matched scenes.':'Длительность отличается более чем на 20%. Сравните одинаковые сцены.',
  'Fewer than 100 frames in a capture; tail metrics are unstable.':'В одном из замеров меньше 100 кадров: показатели длинных кадров могут быть нестабильны.',
  'Empty CSV. Start with a header row.':'CSV пуст. Первая строка должна содержать названия столбцов.',
  'Missing frame-time column. Use MsBetweenPresents or frametime_ms.':'Нет столбца с временем кадра. Используйте MsBetweenPresents или frametime_ms.',
  'CSV exceeds 500,000 input rows.':'В CSV больше 500 000 строк.',
  'Malformed quoted CSV field.':'В поле CSV некорректно расставлены кавычки.',
  'CSV has an unclosed quoted field.':'В CSV есть поле с незакрытой кавычкой.',
  'Several applications or swap chains detected. Filter to a single game process and swap chain before import.':'В CSV несколько приложений или цепочек кадров. Перед импортом оставьте один процесс игры и одну цепочку.',
  'No valid frame times. Values must be positive milliseconds.':'Нет корректного времени кадра. Нужны положительные значения в миллисекундах.',
  'Invalid settings.':'Некорректные настройки.',
  'Warm-up trim removes all data. Reduce the trim.':'После пропуска начала не осталось данных. Уменьшите пропуск.',
  'This file is not a valid FrameDelta workspace.':'Файл не является корректной копией FrameDelta.',
  'Experiment is missing or has reached the 60-run limit.':'Эксперимент не найден или уже содержит 60 прогонов.',
  'Could not load browser storage. Import a JSON backup to recover saved experiments.':'Не удалось прочитать хранилище браузера. Импортируйте копию JSON, чтобы восстановить эксперименты.',
  'Browser storage unavailable; download a JSON backup before closing.':'Хранилище браузера недоступно. Перед закрытием скачайте копию JSON.',
  'No capture protocol recorded.':'Условия замера не указаны.',
  'Budget {cap} ms · trim {trim} s · {count}/{max} trials':'Порог {cap} мс · пропуск {trim} с · прогонов: {count}/{max}',
  'A: {a} trial(s); B: {b}.':'Прогонов в A: {a}; в B: {b}.',
  'Aim for at least 3 comparable trials per variant.':'Желательно не менее трёх сопоставимых прогонов на вариант.',
  'Contains synthetic data. Keep real experiments separate.':'Здесь есть тестовые данные. Храните реальные замеры отдельно.',
  'IQR is between-run spread, not a confidence interval.':'IQR показывает разброс между прогонами, а не доверительный интервал.',
  '(synthetic)':'(тестовые данные)',
  'Remove':'Убрать',
  'Trial removed.':'Прогон удалён.',
  'Confirm delete experiment':'Подтвердить удаление эксперимента',
  'Limit reached: {n} experiments. Back up or delete an old one.':'Достигнут лимит экспериментов: {n}. Скачайте копию или удалите старый.',
  'Experiment created.':'Эксперимент создан.',
  'Enter an experiment name.':'Введите название эксперимента.',
  'Set a valid warm-up trim above.':'Укажите корректный пропуск начала в настройках выше.',
  'Sample · graphics preset':'Пример · настройки графики',
  'Synthetic trial':'Тестовый прогон',
  'Synthetic sample data. Demonstrates group medians and IQR. Not measured on any hardware.':'Вымышленные данные для примера медианы и IQR. Не результат замера на реальном ПК.',
  'Opened the saved sample experiment.':'Открыт сохранённый пример эксперимента.',
  'Keep synthetic and real runs in separate experiments.':'Храните тестовые и реальные прогоны в разных экспериментах.',
  'Capture':'Замер',
  'That capture appears to be saved already. Import another run.':'Похоже, замер уже сохранён. Импортируйте другой прогон.',
  'Saved trial {group} using this experiment’s settings.':'Прогон {group} сохранён с настройками этого эксперимента.',
  'Use a backup no larger than 2 MB.':'Размер копии не должен превышать 2 МБ.',
  'Import would exceed the 12-experiment limit.':'После импорта будет больше 12 экспериментов.',
  'No experiments in that backup.':'В этой копии нет экспериментов.',
  'Imported {n} experiment(s). Existing data was kept.':'Импортировано экспериментов: {n}. Прежние данные сохранены.',
  'Experiment deleted.':'Эксперимент удалён.',
  'FrameDelta benchmark':'Сравнение замеров FrameDelta',
  'Setup':'Настройки',
  'Trim':'Пропуск начала',
  'seconds from the start':'с от начала',
  'Frame count':'Число кадров', 'Duration':'Длительность',
  'Frames over budget (count)':'Число кадров выше порога',
  '1% low = 1000 ÷ mean of the slowest ceil(1% × frame count) frame times. Percentiles use linear interpolation.':'1% low = 1000 ÷ среднее время самых длинных кадров. Берётся 1% кадров с округлением вверх. Перцентили рассчитаны линейной интерполяцией.',
  'Compare equivalent scenes and repeat runs. One pair is not proof of a performance change.':'Сравнивайте одинаковые сцены и повторяйте прогоны. Одной пары замеров недостаточно для уверенного вывода.',
  'Setup / protocol':'Условия замера',
  'Not recorded':'Не указаны',
  'trim':'пропуск', 'Trials':'Прогоны',
  'Contains synthetic examples. Do not treat as measured data.':'Есть вымышленные примеры. Не считайте их результатами замеров.',
  'Median across runs [P25–P75]. Each run has equal weight; IQR is not a confidence interval.':'Медиана по прогонам [P25–P75]. У всех прогонов одинаковый вес. IQR — не доверительный интервал.',
  'Baseline A':'Исходный A', 'Candidate B':'Новый B',
  'Trial':'Прогон', 'Group':'Группа', 'P99 ms':'P99, мс', 'Over budget':'Выше порога',
  'Match scenes and durations, split runs by setup, and repeat before drawing conclusions.':'Сравнивайте одинаковые сцены и длительности, разделяйте прогоны по настройкам и повторяйте замеры перед выводами.'
};

export const translate = (language,key,values={}) => {
  const pattern=language==='ru'&&Object.hasOwn(russian,key)?russian[key]:key;
  return pattern.replace(/\{(\w+)\}/g,(token,name)=>Object.hasOwn(values,name)?String(values[name]):token);
};
export const numericLocale=language=>language==='ru'?'ru-RU':'en-US';

// Record DOM source strings once: subsequent switches never translate file names or user input.
export function bindLanguage(doc,storage,navigatorLanguage,onChange) {
  const nodes=[], attrs=[];
  const walk=doc.createTreeWalker(doc.documentElement,4);
  for(let n=walk.nextNode();n;n=walk.nextNode()){
    const src=n.nodeValue.trim();
    if(Object.hasOwn(russian,src)){
      const raw=n.nodeValue;
      nodes.push([n,src,raw.slice(0,raw.indexOf(src)),raw.slice(raw.indexOf(src)+src.length)]);
    }
  }
  for(const node of doc.querySelectorAll('[aria-label], [placeholder], meta[name="description"]')){
    for(const attr of ['aria-label','placeholder','content']){
      const value=node.getAttribute(attr);if(value && Object.hasOwn(russian,value))attrs.push([node,attr,value]);
    }
  }
  const key='framedelta-language';
  const fallback=/^ru(?:-|$)/i.test(navigatorLanguage??'')?'ru':'en';
  let initial=fallback;
  try {const saved=storage()?.getItem(key);if(saved==='en'||saved==='ru')initial=saved;}catch{}
  const select=doc.getElementById('language');
  function apply(lang){
    select.value=lang;doc.documentElement.lang=lang;
    for(const [node,src,before,after] of nodes)node.nodeValue=before+translate(lang,src)+after;
    for(const [node,attr,value] of attrs)node.setAttribute(attr,translate(lang,value));
  }
  apply(initial);
  select.addEventListener('change',()=>{
    const lang=select.value==='ru'?'ru':'en';
    apply(lang);
    try{storage()?.setItem(key,lang);}catch{}
    onChange(lang);
  });
  return initial;
}
