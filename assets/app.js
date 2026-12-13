/* 11-1 — одна страница: разделы и документы в них.

   Сборки нет: страница читает data/index.json прямо в браузере. Индекс,
   PDF и миниатюры пишет скрипт выкладки в knowledge
   (.claude/meta/push-eleven-one.py) — руками здесь правится только код. */
(function () {
  "use strict";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function plural(n, one, few, many) {
    var d = n % 10, h = n % 100;
    if (d === 1 && h !== 11) return one;
    if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return few;
    return many;
  }

  /* Даты — числами, как на «Лучезарности» (владелец, 10.10.2026):
     «2026-10-09» → «09.10», в подсказке и подвале — с годом. */
  function shortDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
    return m ? m[3] + "." + m[2] : "";
  }

  function longDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
    return m ? m[3] + "." + m[2] + "." + m[1] : "";
  }

  function files(n) {
    return n + " " + plural(n, "файл", "файла", "файлов");
  }

  /* Миниатюра — иллюстрация с обложки или, у таблицы результатов,
     значок «Σ». Нет её — точка на том же месте. */
  function thumbOf(item) {
    /* У сайта на этом месте — его собственный значок, как в «Сайтах»
       на «Лучезарности»: свой цвет и своя форма, это его лицо. Без рамки —
       у значков она своя. */
    if (item.logo) {
      var logo = el("img", "row-logo");
      logo.src = item.logo;
      logo.alt = "";
      logo.width = logo.height = 46;
      return logo;
    }
    if (!item.thumb) return el("span", "nothumb");
    var img = el("img", "thumb");
    img.src = item.thumb;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    return img;
  }

  /* Строка ведёт прямо в PDF, в новой вкладке: промежуточная страница
     «о файле» стоила бы лишнего нажатия каждый раз. Под названием —
     категория, одно-два слова, как на «Лучезарности»: «Контрольная»,
     «Ответы». В группе название уже стоит в её шапке, и строка
     подписана одной категорией.

     Строка сайта (раздел «Сайты») ведёт прямо на сайт, под названием —
     его репозиторий, даты нет: так же, как на «Лучезарности». */
  function row(item, inSet) {
    var a = el("a", "row");
    a.href = item.href;
    a.target = "_blank";
    a.rel = "noopener";

    a.appendChild(thumbOf(item));

    var label = el("span", "row-label");
    if (inSet) {
      label.appendChild(el("span", "row-title", item.kind || item.title));
    } else {
      label.appendChild(el("span", "row-title", item.title));
      if (item.kind) label.appendChild(el("span", "row-sub", item.kind));
    }
    /* Исправление в уже выложенном — пилюлей и словами, что именно:
       скачавший файл раньше должен узнать, что в его копии ошибка.
       Висит, пока владелец не уберёт её из списка выкладки. */
    if (item.fix) {
      var fix = el("span", "row-fix");
      fix.appendChild(el("span", "fix-pill", "исправлено"));
      fix.appendChild(el("span", "fix-text", item.fix));
      label.appendChild(fix);
    }
    /* Без подписи под названием строка однострочная — дата встаёт
       вровень с названием, а не к верху. */
    if (label.childNodes.length === 1) a.classList.add("row-one");
    a.appendChild(label);

    var day = shortDate(item.date);
    if (day) {
      var aside = el("span", "row-aside", day);
      aside.title = "обновлено " + longDate(item.date);
      a.appendChild(aside);
    }
    return a;
  }

  /* ── таблица результатов ─────────────────────────────────

     Не файл, а сама таблица: фамилия, баллы за задачи, сумма, оценка.
     Источник — markdown в knowledge, скрипт выкладки кладёт её в индекс
     полем table. Ячейки — тот же словарь, что у задач на «Бумаге»:
     полный балл залит светлым розово-лиловым, как решённое, — цвет
     сделанного со шкалы продвижения; частичный — белая клетка в чёрной
     обводке; ноль — серый край, как у нерешённой; прочерк («не начинал»)
     без клетки вовсе. Оценка — пилюля в обводке, пятёрка — жёлтая
     (владелец, 11.10.2026: золото на чёрном было слишком сильным).

     Свёрнута, пока не нажмут (владелец, 11.10.2026): в закрытом виде —
     строка как у файла, с миниатюрой и шевроном. Миниатюра — значок
     «Σ», один на все таблицы, её кладёт скрипт выкладки. Что
     раскрыто, не запоминается — при каждом открытии сайта таблица
     снова свёрнута. */
  function results(item, inSet) {
    var t = item.table;
    var sec = el("details", "res");

    var head = el("summary", "row res-head");
    head.appendChild(thumbOf(item));
    var label = el("span", "row-label");
    label.appendChild(el("span", "row-title", inSet ? (item.kind || item.title) : item.title));
    var who = t.rows.length + " " + plural(t.rows.length, "человек", "человека", "человек");
    label.appendChild(el("span", "row-sub", !inSet && item.kind ? item.kind + " · " + who : who));
    head.appendChild(label);
    var day = shortDate(item.date);
    if (day) {
      var aside = el("span", "row-aside", day);
      aside.title = "обновлено " + longDate(item.date);
      head.appendChild(aside);
    }
    head.appendChild(el("span", "chev"));
    sec.appendChild(head);

    var marks = t.rows.some(function (r) { return r.mark; });

    var table = el("table", "res-table");
    var thead = el("thead");
    var hr = el("tr");
    var corner = el("th", "res-name");
    corner.scope = "col";
    corner.appendChild(el("span", "sr-only", "Фамилия"));
    hr.appendChild(corner);
    t.tasks.forEach(function (n) {
      var th = el("th", "res-task", n);
      th.scope = "col";
      th.title = "задача " + n + (t.max ? ", до " + t.max : "");
      hr.appendChild(th);
    });
    var sumHead = el("th", "res-sum", "Σ");
    sumHead.scope = "col";
    sumHead.title = "сумма";
    hr.appendChild(sumHead);
    if (marks) {
      var markHead = el("th", "res-mark", "Оценка");
      markHead.scope = "col";
      hr.appendChild(markHead);
    }
    thead.appendChild(hr);
    table.appendChild(thead);

    var tbody = el("tbody");
    t.rows.forEach(function (r) {
      var tr = el("tr");
      var name = el("th", "res-name", r.name);
      name.scope = "row";
      tr.appendChild(name);
      r.scores.forEach(function (s) {
        var td = el("td", "res-task");
        if (s == null) {
          var dash = el("span", "sc sc-none", "–");
          dash.setAttribute("aria-hidden", "true");
          td.appendChild(dash);
          td.appendChild(el("span", "sr-only", "не начинал"));
        } else {
          var cls = s === 0 ? " sc-zero" : (t.max && s >= t.max ? " sc-full" : "");
          td.appendChild(el("span", "sc" + cls, String(s)));
        }
        tr.appendChild(td);
      });
      tr.appendChild(el("td", "res-sum", String(r.sum)));
      if (marks) {
        var mark = el("td", "res-mark");
        if (r.mark) {
          mark.appendChild(el("span", "mark" + (/^5/.test(r.mark) ? " mark-top" : ""), r.mark));
        }
        tr.appendChild(mark);
      }
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);

    var body = el("div", "res-body");
    body.appendChild(table);
    (t.note || []).forEach(function (p) { body.appendChild(el("p", "res-note", p)); });
    sec.appendChild(body);
    return sec;
  }

  // файлов в записи — таблица не файл и в счёт не идёт
  function fileCount(items) {
    return items.filter(function (item) { return !item.table; }).length;
  }

  /* ── группа: работа и то, что к ней ──────────────────────

     Как на «Лучезарности» уроки с разборами: родной <details>,
     раскрывается без скрипта, клавиатурой и читалкой экрана. В закрытом
     виде — карточка с названием работы, числом файлов и шевроном;
     внутри строки на том же листе, без своей рамки: лист на листе
     выглядел бы коробкой в коробке. Какие группы открыты, помнит браузер
     читателя: это его удобство, а не данные, и в приватном окне всё
     просто закрыто. */
  function isOpen(id) {
    try { return localStorage.getItem("open:" + id) === "1"; } catch (e) { return false; }
  }

  function remember(id, on) {
    try {
      if (on) localStorage.setItem("open:" + id, "1");
      else localStorage.removeItem("open:" + id);
    } catch (e) { /* хранилище недоступно — помнить просто нечем */ }
  }

  function set(entry) {
    var box = el("details", "set");
    box.open = isOpen(entry.id);
    var head = el("summary", "set-head");
    /* Пометка об исправлении видна и у закрытой группы — под названием,
       а не справа: на телефоне справа места нет. Что исправлено —
       в строке внутри. */
    var name = el("span", "set-label");
    name.appendChild(el("span", "set-title", entry.title));
    if (entry.items.some(function (item) { return item.fix; })) {
      name.appendChild(el("span", "fix-pill", "исправлено"));
    }
    head.appendChild(name);
    var meta = [files(fileCount(entry.items))];
    if (entry.date) meta.push(shortDate(entry.date));
    head.appendChild(el("span", "set-meta", meta.join(" · ")));
    head.appendChild(el("span", "chev"));
    box.appendChild(head);
    var body = el("div", "set-body");
    entry.items.forEach(function (item) {
      body.appendChild(item.table ? results(item, true) : row(item, true));
    });
    box.appendChild(body);
    box.addEventListener("toggle", function () { remember(entry.id, box.open); });
    return box;
  }

  /* Раздел — плашка и под ней по порядку: одиночные строки подряд
     собираются на один лист, каждая группа — своей карточкой. Число
     на плашке — файлы, а не строки: группа из двух — это два документа. */
  function block(group) {
    var sec = el("section", "block");
    var head = el("div", "block-head");
    head.appendChild(el("h2", null, group.title));
    var count = group.items.reduce(function (n, e) {
      return n + (e.items ? fileCount(e.items) : (e.table ? 0 : 1));
    }, 0);
    head.appendChild(el("span", "block-count", String(count)));
    sec.appendChild(head);
    var stack = el("div", "stack");
    var panel = null;
    group.items.forEach(function (entry) {
      if (entry.items) {
        panel = null;
        stack.appendChild(set(entry));
        return;
      }
      // таблица без своей работы — отдельным листом, а не строкой
      if (entry.table) {
        panel = null;
        var sheet = el("div", "panel");
        sheet.appendChild(results(entry, false));
        stack.appendChild(sheet);
        return;
      }
      if (!panel) {
        panel = el("div", "panel");
        stack.appendChild(panel);
      }
      panel.appendChild(row(entry));
    });
    sec.appendChild(stack);
    return sec;
  }

  function render(data) {
    var main = document.getElementById("main");
    main.textContent = "";
    var groups = (data.groups || []).filter(function (g) { return g.items && g.items.length; });
    if (!groups.length) {
      main.appendChild(el("p", "empty", "Пока здесь ничего нет."));
    }
    groups.forEach(function (g) { main.appendChild(block(g)); });
  }

  function fail() {
    var main = document.getElementById("main");
    main.textContent = "";
    main.appendChild(el("p", "empty", "Список не загрузился. Обновите страницу."));
  }

  /* Логотипы в шапке — кнопки: нажатие запускает анимацию, знак ещё
     и меняет тему (ниже).
     Класс снимается и ставится заново, чтобы она повторялась и при
     нажатии подряд; click ловит и палец, и Enter с пробелом. */
  document.querySelectorAll(".logo").forEach(function (btn) {
    btn.addEventListener("click", function () {
      btn.classList.remove("tap");
      void btn.offsetWidth;
      btn.classList.add("tap");
    });
    /* У знака анимации одной длины: первая кончилась — кончились все.
       У «Ритма» прорези кончают в разное время: ждём последнюю. */
    btn.addEventListener("animationend", function (e) {
      var end = btn.querySelector("[data-tap-end]");
      if (end && e.target !== end) return;
      btn.classList.remove("tap");
    });
  });

  /* Смена темы — нажатием на знак «Лучезарности», как на ней самой.
     Тему до отрисовки уже поставил скрипт в <head>; здесь её только
     меняют. Нажатие запоминает выбор, и дальше он важнее системы; пока
     выбора нет, тема идёт за системой и на лету. Ключ общий для сайтов
     владельца: localStorage на conduit-admin.github.io у них один. */
  var THEME_KEY = "conduit-admin:theme";

  /* site-theme:start */
  function enableThemeSwitch(selector) {
    var btn = document.querySelector(selector);
    if (!btn) return;
    var root = document.documentElement;
    var meta = document.querySelector('meta[name="theme-color"]');
    var media = window.matchMedia("(prefers-color-scheme: dark)");

    function saved() {
      try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; }
    }

    function show(theme) {
      root.setAttribute("data-theme", theme);
      if (meta) meta.content = theme === "dark" ? "#000000" : "#FFFFFF";
      btn.setAttribute("aria-pressed", String(theme === "dark"));
    }

    show(root.getAttribute("data-theme") === "dark" ? "dark" : "light");

    function reduced() {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    /* Новая тема раскрывается кругом из центра знака: браузер снимает кадр
       «до», ставит тему, и новый кадр открывается окружностью, пока не
       накроет экран. Где такого перехода нет или движение выключено
       в системе, тема меняется сразу.

       Центр и радиус считаются в координатах кадра, а не окна: на телефоне
       кадр больше окна — захватывает место под строкой адреса. Поэтому знак
       на время перехода снимается отдельным слоем: его место в кадре —
       точный центр круга, размер кадра даёт радиус. */
    var CIRCLE_MS = 550;
    var active = null;
    var wanted = root.getAttribute("data-theme");

    function switchTo(theme) {
      wanted = theme;
      // При повторном нажатии завершаем начатый круг. Даже если
      // снимок ещё не готов, его обработчик применит последний выбор.
      if (active) {
        active.skipTransition();
        show(wanted);
        return;
      }
      if (!document.startViewTransition || reduced()) { show(theme); return; }
      btn.style.viewTransitionName = "theme-origin";
      var vt = active = document.startViewTransition(function () {
        root.setAttribute("data-theme-changing", "");
        show(wanted);
      });
      vt.ready.then(function () {
        var c = circleFrom();
        var at = "px at " + c.x + "px " + c.y + "px)";
        root.animate(
          { clipPath: ["circle(0" + at, "circle(" + c.r + at] },
          { duration: CIRCLE_MS, easing: "cubic-bezier(.4, 0, .2, 1)",
            pseudoElement: "::view-transition-new(root)" });
      }).catch(function () { /* переход прерван — тема уже стоит */ });
      vt.finished.then(finish, finish);
    }

    function finish() {
      active = null;
      btn.style.viewTransitionName = "";
      root.removeAttribute("data-theme-changing");
    }

    function circleFrom() {
      var mark = getComputedStyle(root, "::view-transition-group(theme-origin)");
      var frame = getComputedStyle(root, "::view-transition-group(root)");
      var m = /matrix\(([^)]+)\)/.exec(mark.transform);
      var w = parseFloat(mark.width), h = parseFloat(mark.height);
      var W = parseFloat(frame.width), H = parseFloat(frame.height);
      var x, y;
      if (m && w && h) {
        var p = m[1].split(",");
        x = parseFloat(p[4]) + w / 2;
        y = parseFloat(p[5]) + h / 2;
      } else {
        var b = btn.getBoundingClientRect();
        x = b.left + b.width / 2;
        y = b.top + b.height / 2;
      }
      if (!W || !H) {
        W = window.innerWidth;
        H = Math.max(window.innerHeight, screen.height || 0);
      }
      var r = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
      return { x: x, y: y, r: Math.ceil(r) + 2 };
    }

    btn.addEventListener("click", function () {
      var next = wanted === "dark" ? "light" : "dark";
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      switchTo(next);
    });

    function follow(e) {
      var s = saved();
      if (s === "light" || s === "dark") return;
      wanted = e.matches ? "dark" : "light";
      show(wanted);
    }
    if (media.addEventListener) media.addEventListener("change", follow);
    else if (media.addListener) media.addListener(follow);
  }
  /* site-theme:end */
  enableThemeSwitch(".znak-btn");

  /* no-cache — сверяться с сервером при каждом открытии: список меняется,
     а Pages держит файлы в кэше по десять минут. */
  fetch("data/index.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(render)
    .catch(fail);
})();
