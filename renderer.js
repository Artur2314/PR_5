

/**
 * Создать элемент с атрибутами и детьми.
 * @param {string} tag
 * @param {object} attrs
 * @param {Array|string|Node} children
 * @returns {HTMLElement}
 */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else if (key === "dataset") Object.assign(node.dataset, value);
    else if (key === "text") node.textContent = value;
    else if (key === "href" || key === "src" || key === "alt" || key === "type" || key === "scope" || key === "datetime" || key === "colspan" || key === "aria-label" || key === "role" || key === "tabindex" || key === "for" || key === "id" || key === "name" || key === "value" || key === "placeholder" || key === "checked" || key === "disabled" || key === "selected") {
      node.setAttribute(key, value);
    } else {
      node.setAttribute(key, value);
    }
  }
  if (typeof children === "string" || typeof children === "number") {
    node.textContent = children;
  } else if (Array.isArray(children)) {
    children.forEach((child) => {
      if (child == null) return;
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
  } else if (children instanceof Node) {
    node.appendChild(children);
  }
  return node;
}

// Форматирование даты 
export function formatDate(iso, withTime = false) {
  const d = new Date(iso);
  const opts = { day: "2-digit", month: "long", year: "numeric" };
  if (withTime) { opts.hour = "2-digit"; opts.minute = "2-digit"; }
  return d.toLocaleDateString("ru-RU", opts);
}

//Бейдж статуса
export function statusBadge(status) {
  const map = {
    active: { label: "Активен", cls: "badge--success" },
    probation: { label: "Испытательный", cls: "badge--warning" },
    onboarding: { label: "Онбординг", cls: "badge--info" },
    vacation: { label: "В отпуске", cls: "badge--muted" },
    done: { label: "Выполнено", cls: "badge--success" },
    in_progress: { label: "В работе", cls: "badge--info" },
    pending: { label: "Ожидает", cls: "badge--warning" },
    approved: { label: "Одобрено", cls: "badge--success" },
    rejected: { label: "Отклонено", cls: "badge--danger" }
  };
  const s = map[status] || { label: status, cls: "badge--muted" };
  return el("span", { class: `badge ${s.cls}`, text: s.label });
}

// Бейдж приоритета 
export function priorityBadge(priority) {
  const map = {
    high: { label: "Высокий", cls: "priority--high", icon: "▲" },
    medium: { label: "Средний", cls: "priority--medium", icon: "●" },
    low: { label: "Низкий", cls: "priority--low", icon: "▼" }
  };
  const p = map[priority] || map.low;
  return el("span", { class: `priority ${p.cls}` }, [
    el("span", { class: "priority__icon", text: p.icon, "aria-hidden": "true" }),
    el("span", { class: "priority__label", text: p.label })
  ]);
}

/** Тег */
export function tag(text) {
  return el("span", { class: "tag", text: `#${text}` });
}

//  КАРТОЧКА СОТРУДНИКА 
export function renderEmployeeCard(emp) {
  const article = el("article", { class: "card employee-card", "data-id": emp.id, tabindex: "0", role: "button", "aria-label": `Сотрудник ${emp.firstName} ${emp.lastName}` });

  // header
  const header = el("header", { class: "card__header" }, [
    el("span", { class: "card__id", text: emp.id }),
    el("h3", { class: "card__title", text: `${emp.firstName} ${emp.lastName}` }),
    statusBadge(emp.status)
  ]);

  // body
  const body = el("div", { class: "card__body" }, [
    el("figure", { class: "card__avatar" }, [
      el("img", { src: emp.avatar, alt: `Фото ${emp.firstName} ${emp.lastName}`, width: "64", height: "64", loading: "lazy" }),
      el("figcaption", { class: "visually-hidden", text: emp.title })
    ]),
    el("p", { class: "card__desc", text: emp.title }),
    el("dl", { class: "card__fields" }, [
      el("dt", { text: "Отдел" }),
      el("dd", { text: emp.department }),
      el("dt", { text: "Локация" }),
      el("dd", { text: emp.location })
    ])
  ]);

  // meta
  const meta = el("footer", { class: "card__meta" }, [
    el("time", { datetime: emp.hiredAt, text: `Нанят: ${formatDate(emp.hiredAt)}` }),
    el("address", { class: "card__manager", text: `Руководитель: ${emp.manager}` }),
    el("div", { class: "card__tags" }, emp.tags.map(tag)),
    priorityBadge(emp.priority)
  ]);

  article.append(header, body, meta);
  return article;
}

//  КАРТОЧКА ЗАДАЧИ ОНБОРДИНГА 
export function renderOnboardingCard(task) {
  const article = el("article", { class: "card onboarding-card", "data-id": task.id, tabindex: "0", role: "button" });
  const header = el("header", { class: "card__header" }, [
    el("span", { class: "card__id", text: task.id }),
    el("h3", { class: "card__title", text: task.title }),
    statusBadge(task.status)
  ]);
  const body = el("div", { class: "card__body" }, [
    el("p", { class: "card__desc", text: task.description }),
    el("dl", { class: "card__fields" }, [
      el("dt", { text: "Сотрудник" }),
      el("dd", { text: task.employeeName }),
      el("dt", { text: "Категория" }),
      el("dd", { text: task.category })
    ])
  ]);
  const meta = el("footer", { class: "card__meta" }, [
    el("time", { datetime: task.dueDate, text: `Срок: ${formatDate(task.dueDate, true)}` }),
    el("span", { class: "card__assignee", text: `Ответственный: ${task.assignedTo}` }),
    el("div", { class: "card__tags" }, task.tags.map(tag)),
    priorityBadge(task.priority)
  ]);
  article.append(header, body, meta);
  return article;
}

//  КАРТОЧКА ОТПУСКА 
export function renderVacationCard(vac) {
  const article = el("article", { class: "card vacation-card", "data-id": vac.id, tabindex: "0", role: "button" });
  const header = el("header", { class: "card__header" }, [
    el("span", { class: "card__id", text: vac.id }),
    el("h3", { class: "card__title", text: vac.title }),
    statusBadge(vac.status)
  ]);
  const body = el("div", { class: "card__body" }, [
    el("p", { class: "card__desc", text: vac.description }),
    el("dl", { class: "card__fields" }, [
      el("dt", { text: "Сотрудник" }),
      el("dd", { text: vac.employeeName }),
      el("dt", { text: "Дней" }),
      el("dd", { text: String(vac.days) })
    ])
  ]);
  const meta = el("footer", { class: "card__meta" }, [
    el("time", { datetime: vac.startDate, text: `С ${formatDate(vac.startDate)}` }),
    el("time", { datetime: vac.endDate, text: `По ${formatDate(vac.endDate)}` }),
    el("span", { text: `Согласовал: ${vac.approver}` }),
    el("div", { class: "card__tags" }, vac.tags.map(tag)),
    priorityBadge(vac.priority)
  ]);
  article.append(header, body, meta);
  return article;
}

//  ТАБЛИЦА СОТРУДНИКОВ 
export function renderEmployeeTable(list) {
  const caption = el("caption", { text: "Сотрудники компании" });

  const thead = el("thead");
  const headerRow = el("tr");
  [
    { label: "ID", scope: "col" },
    { label: "Сотрудник", scope: "col" },
    { label: "Должность", scope: "col" },
    { label: "Отдел", scope: "col" },
    { label: "Статус", scope: "col" },
    { label: "Дата найма", scope: "col" }
  ].forEach((h) => {
    headerRow.appendChild(el("th", { scope: h.scope, text: h.label }));
  });
  thead.appendChild(headerRow);

  const tbody = el("tbody");
  list.forEach((emp) => {
    const tr = el("tr", { "data-id": emp.id, tabindex: "0" });
    tr.appendChild(el("td", { "data-label": "ID", text: emp.id }));
    tr.appendChild(el("td", { "data-label": "Сотрудник", text: `${emp.firstName} ${emp.lastName}` }));
    tr.appendChild(el("td", { "data-label": "Должность", text: emp.title }));
    tr.appendChild(el("td", { "data-label": "Отдел", text: emp.department }));
    const tdStatus = el("td", { "data-label": "Статус" });
    tdStatus.appendChild(statusBadge(emp.status));
    tr.appendChild(tdStatus);
    const tdDate = el("td", { "data-label": "Дата найма" });
    tdDate.appendChild(el("time", { datetime: emp.hiredAt, text: formatDate(emp.hiredAt) }));
    tr.appendChild(tdDate);
    tbody.appendChild(tr);
  });

  return el("table", { class: "data-table" }, [caption, thead, tbody]);
}

// МОДАЛЬНОЕ ОКНО 
export function renderModal(entity, type) {
  let title = "", bodyChildren = [], footerChildren = [];
  if (type === "employee") {
    title = `${entity.firstName} ${entity.lastName}`;
    bodyChildren = [
      el("figure", { class: "modal__avatar" }, [
        el("img", { src: entity.avatar, alt: `Фото ${entity.firstName} ${entity.lastName}`, width: "96", height: "96" })
      ]),
      el("p", { text: entity.title }),
      el("dl", { class: "modal__dl" }, [
        el("dt", { text: "ID" }), el("dd", { text: entity.id }),
        el("dt", { text: "Отдел" }), el("dd", { text: entity.department }),
        el("dt", { text: "Email" }), el("dd", { text: entity.email }),
        el("dt", { text: "Телефон" }), el("dd", { text: entity.phone }),
        el("dt", { text: "Локация" }), el("dd", { text: entity.location }),
        el("dt", { text: "Руководитель" }), el("dd", { text: entity.manager }),
        el("dt", { text: "Дата найма" }), el("dd", { text: formatDate(entity.hiredAt) }),
        el("dt", { text: "Остаток отпуска" }), el("dd", { text: `${entity.vacationDaysLeft} дн.` })
      ]),
      el("h4", { text: "Навыки" }),
      el("ul", { class: "modal__skills" }, entity.skills.map((s) =>
        el("li", {}, [`${s.name} — ${"★".repeat(s.level)}${"☆".repeat(5 - s.level)}`])
      )),
      el("div", { class: "modal__tags" }, entity.tags.map(tag))
    ];
    footerChildren = [
      el("button", { class: "btn btn--secondary", type: "button", text: "Закрыть", "data-close": "true" }),
      el("button", { class: "btn btn--primary", type: "button", text: "Редактировать" })
    ];
  } else if (type === "onboarding") {
    title = entity.title;
    bodyChildren = [
      el("p", { text: entity.description }),
      el("dl", { class: "modal__dl" }, [
        el("dt", { text: "ID" }), el("dd", { text: entity.id }),
        el("dt", { text: "Сотрудник" }), el("dd", { text: entity.employeeName }),
        el("dt", { text: "Ответственный" }), el("dd", { text: entity.assignedTo }),
        el("dt", { text: "Категория" }), el("dd", { text: entity.category }),
        el("dt", { text: "Срок" }), el("dd", {}, [el("time", { datetime: entity.dueDate, text: formatDate(entity.dueDate, true) })])
      ]),
      el("h4", { text: "Чек-лист" }),
      el("ul", { class: "modal__checklist" }, entity.checklist.map((c) =>
        el("li", {}, [el("span", { text: c.done ? "✔" : "✖", "aria-hidden": "true" }), " ", c.text])
      ))
    ];
    footerChildren = [
      el("button", { class: "btn btn--secondary", type: "button", text: "Закрыть", "data-close": "true" }),
      el("button", { class: "btn btn--primary", type: "button", text: "Отметить выполненным" })
    ];
  } else if (type === "vacation") {
    title = entity.title;
    bodyChildren = [
      el("p", { text: entity.description }),
      el("dl", { class: "modal__dl" }, [
        el("dt", { text: "ID" }), el("dd", { text: entity.id }),
        el("dt", { text: "Сотрудник" }), el("dd", { text: entity.employeeName }),
        el("dt", { text: "Тип" }), el("dd", { text: entity.type }),
        el("dt", { text: "Период" }), el("dd", {}, [
          el("time", { datetime: entity.startDate, text: formatDate(entity.startDate) }),
          " — ",
          el("time", { datetime: entity.endDate, text: formatDate(entity.endDate) })
        ]),
        el("dt", { text: "Дней" }), el("dd", { text: String(entity.days) }),
        el("dt", { text: "Согласовал" }), el("dd", { text: entity.approver }),
        el("dt", { text: "Замещает" }), el("dd", { text: entity.substitution })
      ])
    ];
    footerChildren = [
      el("button", { class: "btn btn--secondary", type: "button", text: "Закрыть", "data-close": "true" }),
      el("button", { class: "btn btn--primary", type: "button", text: "Одобрить" })
    ];
  }

  return el("div", { class: "modal__content", role: "document" }, [
    el("header", { class: "modal__header" }, [
      el("h2", { class: "modal__title", text: title }),
      el("button", { class: "modal__close btn-icon", type: "button", "aria-label": "Закрыть модальное окно", "data-close": "true", text: "✕" })
    ]),
    el("div", { class: "modal__body" }, bodyChildren),
    el("footer", { class: "modal__footer" }, footerChildren)
  ]);
}