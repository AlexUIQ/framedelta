import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {translate,numericLocale} from '../src/i18n.js';
import {analyze,report} from '../src/core.js';
import {trialReport} from '../src/experiments.js';

test('Russian messages support parameters; English and unknown keys have a fallback',()=>{
  assert.equal(translate('ru','P99 frame'),'P99 времени кадра');
  assert.equal(translate('ru','Imported {n} experiment(s). Existing data was kept.',{n:2}),'Импортировано экспериментов: 2. Прежние данные сохранены.');
  assert.equal(translate('en','Average FPS'),'Average FPS');
  assert.equal(translate('ru','frametime_ms'),'frametime_ms');
  assert.equal(numericLocale('ru'),'ru-RU');
});

test('Russian markdown contains localized headings without rewriting capture names',()=>{
  const tr=k=>translate('ru',k);
  const a=analyze([10,14]);
  const md=report({a,names:['Original settings.csv'],cap:20,trim:0,tr});
  assert.match(md,/# Сравнение замеров FrameDelta/);
  assert.match(md,/Original settings.csv/);
  assert.match(md,/Порог времени кадра: 20.00 мс/);
  const trials=trialReport({name:'Проверка',protocol:'no-edit',cap:20,trim:0,runs:[{group:'a',label:'sample.csv',demo:false,stats:a}]},{tr});
  assert.match(trials,/Условия замера: no-edit/);
  assert.match(trials,/Средний FPS/);
});
