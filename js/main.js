'use strict';
const $ = selector => document.querySelector(selector);
const header = $('header');
const burger = $('.burger');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Контент виден и без IntersectionObserver. Каждый блок появляется один раз.
if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(target);
      if (reducedMotion.matches || target.matches(':focus-within')) continue;
      target.classList.add('enter');
      target.addEventListener('animationend', () => target.classList.remove('enter'), {once:true});
    }
  }, {rootMargin:'0px 0px -40px 0px'});
  document.querySelectorAll('.story > *, #menu h2, #panel, #booking > *, .contacts > *')
    .forEach(element => reveal.observe(element));
}

function setNavigation(open) {
  header.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Закрыть навигацию' : 'Открыть навигацию');
  if (open) $('nav a').focus();
}

burger.addEventListener('click', () => setNavigation(!header.classList.contains('open')));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    setNavigation(false);
    burger.focus();
  }
});
document.addEventListener('click', event => {
  if (!burger.contains(event.target)) setNavigation(false);
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setNavigation(false);
});
matchMedia('(max-width:920px)').addEventListener('change', () => setNavigation(false));

// Показ блюд на первом экране
const slides = [...document.querySelectorAll('.slides img')];
const captions = ['Форель на углях', 'Оленина с брусникой', 'Тарт с морошкой'];
let slide = 0;
function shiftSlide(step) {
  slide = (slide + step + slides.length) % slides.length;
  slides.forEach((image, index) => {
    image.classList.toggle('active', index === slide);
    image.setAttribute('aria-hidden', String(index !== slide));
  });
  $('.caption').textContent = captions[slide];
  if (!reducedMotion.matches) {
    $('.caption').animate([{opacity:0, transform:'translateY(8px)'}, {opacity:1, transform:'none'}],
      {duration:360, easing:'ease-out'});
  }
  $('.count span').textContent = String(slide + 1).padStart(2, '0');
  $('.track').style.setProperty('--progress', (slide + 1) / slides.length * 100 + '%');
}

$('.next').addEventListener('click', () => shiftSlide(1));
$('.prev').addEventListener('click', () => shiftSlide(-1));
let start;
$('.hero').addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
$('.hero').addEventListener('touchend', event => {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) shiftSlide(dx < 0 ? 1 : -1);
  start = null;
});

// Фотография раздела соответствует первой позиции.
const menu = {
  starters: {
    image: 'pastry',
    items: [
      ['Калитки с икрой', 'Ржаное тесто, картофель, топлёное масло, икра форели и укроп', 165, 590],
      ['Сиг слабой соли', 'Филе сига, мочёное яблоко, хрен и хрустящий бородинский хлеб', 140, 740],
      ['Солёные грузди', 'Молодой картофель, сметана, красный лук и душистое масло', 210, 510],
      ['Паштет из утки', 'Утиная печень, можжевельник, брусничное желе и тёплая бриошь', 160, 620]
    ]
  },
  soups: {
    image: 'soup',
    items: [
      ['Лохикейтто', 'Сливочная уха с форелью, картофелем, пореем и маслом укропа', 350, 690],
      ['Грибная похлёбка', 'Белые грибы, перловка, печёный лук и сметана', 320, 540],
      ['Уха из судака', 'Прозрачный рыбный бульон, судак, морковь, корень петрушки и зелень', 340, 620],
      ['Суточные щи', 'Говяжья грудинка, квашеная капуста, чеснок и ржаная гренка', 370, 580]
    ]
  },
  mains: {
    image: 'trout',
    items: [
      [captions[0], 'Филе карельской форели, сливочный соус, икра, кислица и масло укропа', 260, 1290],
      [captions[1], 'Вырезка оленя, крем из пастернака, мясной соус и свежая брусника', 280, 1590],
      ['Щучьи котлеты', 'Филе щуки, картофельное пюре, соус из раковых шеек и зелень', 310, 890],
      ['Греча с лисичками', 'Томлёная крупа, жареные лисички, лук-шалот и выдержанный сыр', 250, 720]
    ]
  },
  desserts: {
    image: 'sweet',
    items: [
      [captions[2], 'Песочная корзинка из ржаной муки, морошка и ванильное мороженое', 155, 580],
      ['Черничный пирог', 'Тонкое тесто, лесная черника и сметанный крем', 170, 440],
      ['Печёная груша', 'Груша, гречишный мёд, творожный крем и жареный фундук', 180, 470],
      ['Сорбет из клюквы', 'Клюква, яблочный сок, сахар и тимьян', 100, 320]
    ]
  },
  drinks: {
    image: 'berry',
    items: [
      ['Брусничный морс', 'Протёртая брусника, родниковая вода, сахар, лёд и розмарин', 300, 240],
      ['Иван-чай с хвоей', 'Ферментированный кипрей, молодые побеги сосны и сушёные яблоки', 600, 450],
      ['Облепиховый сбитень', 'Облепиха, мёд, имбирь, корица и гвоздика', 300, 320],
      ['Домашний квас', 'Ржаной солод, хлебная закваска и изюм', 300, 220]
    ]
  }
};

const tabs = [...document.querySelectorAll('[role=tab]')];
const panel = $('#panel');
function selectCategory(tab) {
  const changed = panel.getAttribute('aria-labelledby') !== tab.id;
  if (!changed && $('.dishes').childElementCount) return;
  tabs.forEach(item => {
    item.tabIndex = item === tab ? 0 : -1;
    item.setAttribute('aria-selected', String(item === tab));
  });
  panel.setAttribute('aria-labelledby', tab.id);
  const {image, items} = menu[tab.id];
  const unit = tab.id === 'drinks' ? 'мл' : 'г';
  $('#panel img').src = 'images/' + image + '.webp';
  $('#panel img').alt = items[0][0];
  $('.dishes').innerHTML = items.map(([name, description, weight, price]) =>
    '<li><div><h3>' + name + '</h3><span class="price">' +
    price.toString().replace(/(\d)(\d{3})$/, '$1&nbsp;$2') + ' ₽</span></div><p>' + description +
    '<span class="weight">' + weight + ' ' + unit + '</span></p></li>'
  ).join('');
  if (changed && !reducedMotion.matches) {
    $('#panel img').animate([{opacity:.25, transform:'scale(.98)'}, {opacity:1, transform:'none'}],
      {duration:480, easing:'ease-out'});
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectCategory(tab));
  tab.addEventListener('keydown', event => {
    const keys = {ArrowRight:index+1, ArrowLeft:index-1, Home:0, End:tabs.length-1};
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    const next = tabs[(keys[event.key] + tabs.length) % tabs.length];
    next.focus();
    selectCategory(next);
  });
});
selectCategory(tabs[0]);

// Демо-бронирование. В Петрозаводске московское время.
const form = $('form');
const date = $('#date');
const time = $('#time');
const dialog = $('dialog');
const phoneInput = $('#tel');
phoneInput.addEventListener('input', () => {
  const raw = phoneInput.value;
  if (raw === '+7' || raw === '+') return;
  if (raw === '8') {
    phoneInput.value = '+7 ';
    return;
  }
  // Международные номера сохраняют свой код страны.
  if (/^\+(?!7)\d/.test(raw)) return;
  const cursor = phoneInput.selectionStart ?? raw.length;
  let digits = raw.replace(/\D/g, '');
  const prefix = raw.startsWith('+7') || (/^[78]/.test(digits) && digits.length === 11);
  if (prefix) digits = digits.slice(1);
  digits = digits.slice(0, 10);
  const before = Math.max(0, raw.slice(0, cursor).replace(/\D/g, '').length - Number(prefix));
  let formatted = digits ? '+7 (' + digits.slice(0, 3) : '';
  if (digits.length > 3) formatted += ') ' + digits.slice(3, 6);
  if (digits.length > 6) formatted += '-' + digits.slice(6, 8);
  if (digits.length > 8) formatted += '-' + digits.slice(8);
  phoneInput.value = formatted;
  let position = Math.min(4, formatted.length);
  let remaining = before;
  while (remaining && position < formatted.length) {
    if (/\d/.test(formatted[position++])) remaining--;
  }
  phoneInput.setSelectionRange(position, position);
});
const clock = new Intl.DateTimeFormat('sv-SE', {
  timeZone:'Europe/Moscow', year:'numeric', month:'2-digit', day:'2-digit',
  hour:'2-digit', minute:'2-digit', hourCycle:'h23'
});
function slots(day) {
  const parts = Object.fromEntries(clock.formatToParts(new Date()).map(({type,value}) => [type,value]));
  const today = [parts.year, parts.month, parts.day].join('-');
  const now = parts.hour + ':' + parts.minute;
  date.min = today;
  if (!day || day < today) return [];
  const weekday = new Date(day + 'T12:00:00Z').getUTCDay();
  const close = weekday === 5 || weekday === 6 ? 24 : 23;
  const result = [];
  // Последняя посадка за час до закрытия.
  for (let minutes = 720; minutes <= (close - 1) * 60; minutes += 30) {
    const value = Math.floor(minutes / 60) + (minutes % 60 ? ':30' : ':00');
    if (day > today || value > now) result.push(value);
  }
  return result;
}

function updateTimes() {
  const selected = time.value;
  const available = slots(date.value);
  const emptyLabel = date.value && !available.length ? 'Нет мест' : 'Выберите';
  time.replaceChildren(new Option(emptyLabel, ''), ...available.map(t => new Option(t, t)));
  if (available.includes(selected)) time.value = selected;
}
function resetBooking() {
  form.reset();
  slots('');
  date.value = date.min;
  if (!slots(date.value).length) date.stepUp();
  updateTimes();
}
function error(field, message) {
  field.setAttribute('aria-invalid', String(Boolean(message)));
  $('#' + field.id + '-error').textContent = message;
}
resetBooking();
form.querySelector('button').disabled = false;
date.addEventListener('input', () => {
  updateTimes();
  error(time, '');
  if (date.value && !slots(date.value).length) error(time, 'Выберите другую дату');
});
[date, time, $('#name'), $('#tel')].forEach(field => field.addEventListener('input', () => error(field, '')));

form.addEventListener('submit', event => {
  event.preventDefault();
  const available = slots(date.value);
  const validDay = date.value && date.value >= date.min && date.validity.valid;
  const name = $('#name').value.trim();
  const phone = $('#tel').value.trim();
  const digits = phone.replace(/\D/g, '');
  const validPhone = /^\+?[\d ()-]+$/.test(phone) &&
    (phone.startsWith('+7') ? digits.length === 11 :
      phone.startsWith('+') ? /^\+[1-9]/.test(phone) && digits.length >= 10 && digits.length <= 15 :
      /^(?:[78])?\d{10}$/.test(digits));

  error(date, validDay ? '' : 'Укажите сегодняшнюю или будущую дату');
  error(time, !validDay || available.includes(time.value) ? '' :
    available.length ? 'Выберите доступное время' : 'На сегодня время закончилось');
  error($('#name'), /^\p{L}[\p{L}\p{M}’' -]*$/u.test(name) ? '' : 'Укажите имя буквами');
  error($('#tel'), validPhone ? '' : 'Проверьте номер и код страны');
  const invalid = form.querySelector('[aria-invalid=true]');
  if (invalid) {
    updateTimes();
    invalid.focus();
    return;
  }

  const day = date.valueAsDate.toLocaleDateString('ru-RU', {
    day:'numeric', month:'long', year:'numeric', timeZone:'UTC'
  });
  $('#summary').textContent = name + ', ' + day + ' в ' + time.value + ' · ' + $('#guests').selectedOptions[0].text;
  dialog.showModal();
  dialog.querySelector('.pill').focus();
  resetBooking();
});

dialog.querySelectorAll('button').forEach(button => button.addEventListener('click', () => dialog.close()));
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
});
dialog.addEventListener('close', () => { $('#summary').textContent = ''; });
