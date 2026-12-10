import { employees, onboardingTasks, vacations } from "./data.js";
import {
  el, renderEmployeeCard, renderOnboardingCard, renderVacationCard,
  renderEmployeeTable, renderModal
} from "./renderer.js";


   //СОСТОЯНИЕ
const state = {
  view: "employees",
  viewMode: "cards",
  search: "",
  department: "",
  statuses: [],
  sortKey: null,
  sortDir: "asc",
  page: 1,
  perPage: 6
};

const contentArea = document.getElementById("contentArea");
const tabPanel = document.getElementById("tabPanel");
const tableArea = document.getElementById("tableArea");
const viewTitle = document.getElementById("viewTitle");
const viewSubtitle = document.getElementById("viewSubtitle");
const modal = document.getElementById("modal");
const formModal = document.getElementById("formModal");
const pagination = document.getElementById("pagination");
const prevPageBtn = document.getElementById("prevPage");
const nextPageBtn = document.getElementById("nextPage");
const pageInfo = document.getElementById("pageInfo");

   //ТЕМА / АКЦЕНТ

const themeSelect = document.getElementById("themeSelect");
const accentPicker = document.getElementById("accentPicker");

themeSelect.value = document.documentElement.getAttribute("data-theme");
themeSelect.addEventListener("change", () => {
  document.documentElement.setAttribute("data-theme", themeSelect.value);
  localStorage.setItem("theme", themeSelect.value);
});

const savedAccent = localStorage.getItem("accent");
if (savedAccent) accentPicker.value = savedAccent;
accentPicker.addEventListener("input", (e) => {
  applyAccent(e.target.value);
  localStorage.setItem("accent", e.target.value);
});
function applyAccent(hex) {
  const r = parseInt(hex.substring(1, 3), 16);
  const g = parseInt(hex.substring(3, 5), 16);
  const b = parseInt(hex.substring(5, 7), 16);
  document.documentElement.style.setProperty("--accent", hex);
  document.documentElement.style.setProperty("--accent-rgb", `${r},${g},${b}`);
}
if (savedAccent) applyAccent(savedAccent);

const media = window.matchMedia("(prefers-color-scheme: dark)");
media.addEventListener("change", () => {
  if (!localStorage.getItem("theme")) {
    const next = media.matches ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    themeSelect.value = next;
  }
});

   //МОБИЛЬНОЕ МЕНЮ
const hamburger = document.getElementById("hamburger");
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");

function openMenu() {
  sidebar.classList.add("is-open");
  hamburger.classList.add("is-active");
  hamburger.setAttribute("aria-expanded", "true");
  overlay.hidden = false;
  requestAnimationFrame(() => overlay.classList.add("is-active"));
}
function closeMenu() {
  sidebar.classList.remove("is-open");
  hamburger.classList.remove("is-active");
  hamburger.setAttribute("aria-expanded", "false");
  overlay.classList.remove("is-active");
  setTimeout(() => { overlay.hidden = true; }, 200);
}
hamburger.addEventListener("click", () => {
  sidebar.classList.contains("is-open") ? closeMenu() : openMenu();
});
overlay.addEventListener("click", closeMenu);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && sidebar.classList.contains("is-open")) closeMenu();
});

//TOAST-УВЕДОМЛЕНИЯ
   
const toastContainer = document.getElementById("toastContainer");
function showToast(message, type = "info", timeout = 3500) {
  const toast = el("div", { class: `toast toast--${type}`, role: "status" }, [
    el("span", { text: message }),
    el("button", {
      class: "toast__close", type: "button", "aria-label": "Закрыть уведомление", text: "✕"
    })
  ]);
  toastContainer.appendChild(toast);
  const remove = () => {
    toast.classList.add("is-leaving");
    setTimeout(() => toast.remove(), 220);
  };
  toast.querySelector(".toast__close").addEventListener("click", remove);
  setTimeout(remove, timeout);
  return toast;
}


// ТАБЫ 
const tabsList = document.querySelectorAll(".tabs__tab");

function activateTab(view) {
  state.view = view;
  state.page = 1;

  tabsList.forEach((tab) => {
    const isActive = tab.dataset.view === view;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
    tab.tabIndex = isActive ? 0 : -1;
  });

  // Связываем общую панель с активным табом для скринридеров
  tabPanel.setAttribute("aria-labelledby", `tab-${view}`);

  // Синхронизируем сайдбар
  document.querySelectorAll(".nav__link").forEach((l) =>
    l.classList.toggle("is-active", l.dataset.view === view)
  );

  render();
}

tabsList.forEach((tab, i) => {
  tab.addEventListener("click", () => activateTab(tab.dataset.view));
  tab.addEventListener("keydown", (e) => {
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % tabsList.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + tabsList.length) % tabsList.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabsList.length - 1;
    if (next >= 0) {
      e.preventDefault();
      tabsList[next].focus();
      activateTab(tabsList[next].dataset.view);
    }
  });
});

/* Сайдбар-навигация тоже переключает табы */
document.querySelectorAll(".nav__link").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    activateTab(link.dataset.view);
    if (window.innerWidth < 768) closeMenu();
  });
});

document.querySelectorAll(".accordion__trigger").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const expanded = trigger.getAttribute("aria-expanded") === "true";
    const panel = document.getElementById(trigger.getAttribute("aria-controls"));
    trigger.setAttribute("aria-expanded", String(!expanded));
    panel.hidden = expanded;
  });
});

/* ============================================================
   DROPDOWN
   ============================================================ */
const profileDropdown = document.getElementById("profileDropdown");
const profileTrigger = document.getElementById("profileTrigger");
const profileMenu = document.getElementById("profileMenu");

function openDropdown() {
  profileMenu.hidden = false;
  profileTrigger.setAttribute("aria-expanded", "true");
  const first = profileMenu.querySelector(".dropdown__item");
  first?.focus();
}
function closeDropdown() {
  profileMenu.hidden = true;
  profileTrigger.setAttribute("aria-expanded", "false");
}
profileTrigger.addEventListener("click", () => {
  profileMenu.hidden ? openDropdown() : closeDropdown();
});
document.addEventListener("click", (e) => {
  if (!profileDropdown.contains(e.target)) closeDropdown();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !profileMenu.hidden) {
    closeDropdown();
    profileTrigger.focus();
  }
});
profileMenu.addEventListener("keydown", (e) => {
  const items = [...profileMenu.querySelectorAll(".dropdown__item")];
  const idx = items.indexOf(document.activeElement);
  if (e.key === "ArrowDown") {
    e.preventDefault();
    items[(idx + 1) % items.length].focus();
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    items[(idx - 1 + items.length) % items.length].focus();
  } else if (e.key === "Home") {
    e.preventDefault(); items[0].focus();
  } else if (e.key === "End") {
    e.preventDefault(); items[items.length - 1].focus();
  } else if (e.key === "Tab") {
    closeDropdown();
  }
});

/* ============================================================
   ФИЛЬТРЫ
   ============================================================ */
const filtersForm = document.getElementById("filtersForm");
let searchTimer = null;
filtersForm.addEventListener("input", (e) => {
  if (e.target.name === "search") {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(collectFilters, 250);
  } else {
    collectFilters();
  }
});
function collectFilters() {
  const fd = new FormData(filtersForm);
  state.search = (fd.get("search") || "").toString().toLowerCase();
  state.department = (fd.get("department") || "").toString();
  state.statuses = fd.getAll("status").map(String);
  state.viewMode = (fd.get("viewMode") || "cards").toString();
  state.page = 1;
  render();
}
document.getElementById("resetFilters").addEventListener("click", () => {
  setTimeout(() => {
    state.search = ""; state.department = ""; state.statuses = [];
    state.viewMode = "cards"; state.page = 1;
    render();
  }, 0);
});

/* ============================================================
   ФИЛЬТРАЦИЯ
   ============================================================ */
function filterEmployees(list) {
  return list.filter((e) => {
    if (state.search && !`${e.id} ${e.firstName} ${e.lastName} ${e.title} ${e.department}`.toLowerCase().includes(state.search)) return false;
    if (state.department && e.department !== state.department) return false;
    if (state.statuses.length && !state.statuses.includes(e.status)) return false;
    return true;
  });
}
function filterTasks(list) {
  return list.filter((t) => {
    if (state.search && !`${t.id} ${t.title} ${t.employeeName} ${t.description}`.toLowerCase().includes(state.search)) return false;
    return true;
  });
}
function filterVacations(list) {
  return list.filter((v) => {
    if (state.search && !`${v.id} ${v.employeeName} ${v.title}`.toLowerCase().includes(state.search)) return false;
    if (state.statuses.length && !state.statuses.includes(v.status)) return false;
    return true;
  });
}

/* ============================================================
   ПАГИНАЦИЯ
   ============================================================ */
function paginate(list) {
  const total = Math.max(1, Math.ceil(list.length / state.perPage));
  if (state.page > total) state.page = total;
  const start = (state.page - 1) * state.perPage;
  return { items: list.slice(start, start + state.perPage), total };
}

prevPageBtn.addEventListener("click", () => {
  if (state.page > 1) { state.page--; render(); }
});
nextPageBtn.addEventListener("click", () => {
  state.page++; render();
});

/* ============================================================
   SKELETON-ЗАГРУЗКА
   ============================================================ */
function renderSkeleton(count = 6) {
  contentArea.textContent = "";
  contentArea.setAttribute("aria-busy", "true");
  for (let i = 0; i < count; i++) {
    contentArea.appendChild(
      el("div", { class: "skeleton-card", "aria-hidden": "true" }, [
        el("div", { class: "skeleton-card__head" }, [
          el("div", { class: "skeleton skeleton-card__avatar" }),
          el("div", { style: "flex:1; display:flex; flex-direction:column; gap:8px" }, [
            el("div", { class: "skeleton skeleton-card__line skeleton-card__line--md" }),
            el("div", { class: "skeleton skeleton-card__line skeleton-card__line--sm" })
          ])
        ]),
        el("div", { class: "skeleton skeleton-card__line" }),
        el("div", { class: "skeleton skeleton-card__line skeleton-card__line--sm" })
      ])
    );
  }
}

/* ============================================================
   ПУСТОЕ СОСТОЯНИЕ
   ============================================================ */
function emptyState(title, text) {
  return el("div", { class: "empty-state" }, [
    el("div", { class: "empty-state__icon", "aria-hidden": "true", text: "🔍" }),
    el("p", { class: "empty-state__title", text: title }),
    el("p", { class: "empty-state__text", text })
  ]);
}

/* ============================================================
   РЕНДЕР (всегда в один #contentArea внутри #tabPanel)
   ============================================================ */
function render() {
  renderSkeleton(6);

  setTimeout(() => {
    contentArea.textContent = "";
    contentArea.setAttribute("aria-busy", "false");
    tableArea.textContent = "";

    if (state.view === "employees") {
      viewTitle.textContent = "Сотрудники";
      viewSubtitle.textContent = "База сотрудников компании";
      const list = filterEmployees(employees);
      const { items, total } = paginate(list);

      if (!items.length) {
        contentArea.appendChild(emptyState("Сотрудники не найдены", "Попробуйте изменить фильтры или сбросить поиск."));
      } else {
        items.forEach((emp) => contentArea.appendChild(renderEmployeeCard(emp)));
      }

      const sorted = sortList(employees, state.sortKey, state.sortDir);
      const table = renderEmployeeTable(sorted);
      attachSort(table);
      tableArea.appendChild(table);

      updatePagination(total);

    } else if (state.view === "onboarding") {
      viewTitle.textContent = "Онбординг";
      viewSubtitle.textContent = "Задачи адаптации новых сотрудников";
      const list = filterTasks(onboardingTasks);
      const { items, total } = paginate(list);
      if (!items.length) contentArea.appendChild(emptyState("Задач нет", "Все задачи онбординга выполнены или не соответствуют фильтрам."));
      else items.forEach((t) => contentArea.appendChild(renderOnboardingCard(t)));
      updatePagination(total);

    } else if (state.view === "vacations") {
      viewTitle.textContent = "Отпуска";
      viewSubtitle.textContent = "Заявки на отпуск и больничные";
      const list = filterVacations(vacations);
      const { items, total } = paginate(list);
      if (!items.length) contentArea.appendChild(emptyState("Заявок нет", "Нет заявок, соответствующих фильтрам."));
      else items.forEach((v) => contentArea.appendChild(renderVacationCard(v)));
      updatePagination(total);

    } else if (state.view === "structure") {
      viewTitle.textContent = "Структура компании";
      viewSubtitle.textContent = "Отделы и руководители";
      renderStructure();
      updatePagination(1);
    }
  }, 300);
}

function updatePagination(totalPages) {
  if (totalPages <= 1) {
    pagination.hidden = true;
    return;
  }
  pagination.hidden = false;
  pageInfo.textContent = `${state.page} / ${totalPages}`;
  prevPageBtn.disabled = state.page <= 1;
  nextPageBtn.disabled = state.page >= totalPages;
}

function renderStructure() {
  const departments = {};
  employees.forEach((e) => {
    (departments[e.department] ||= []).push(e);
  });
  Object.entries(departments).forEach(([dep, list]) => {
    const section = el("section", { class: "card" }, [
      el("h2", { text: dep }),
      el("p", { text: `Сотрудников: ${list.length}` })
    ]);
    const ul = el("ul", { class: "card__fields" });
    list.forEach((e) => ul.appendChild(el("li", { text: `${e.firstName} ${e.lastName} — ${e.title}` })));
    section.appendChild(ul);
    contentArea.appendChild(section);
  });
}

/* ============================================================
   ДЕЛЕГИРОВАНИЕ СОБЫТИЙ
   ============================================================ */
contentArea.addEventListener("click", (e) => {
  const card = e.target.closest("[data-id]");
  if (card) openModal(card.dataset.id);
});
contentArea.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const card = e.target.closest("[data-id]");
  if (card) { e.preventDefault(); openModal(card.dataset.id); }
});
tableArea.addEventListener("click", (e) => {
  const row = e.target.closest("tr[data-id]");
  if (row) openModal(row.dataset.id);
});

/* ============================================================
   СОРТИРОВКА ТАБЛИЦЫ
   ============================================================ */
function sortList(list, key, dir) {
  if (!key) return list;
  return [...list].sort((a, b) => {
    const va = String(a[key] ?? "").toLowerCase();
    const vb = String(b[key] ?? "").toLowerCase();
    return dir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
  });
}
function attachSort(table) {
  const ths = table.querySelectorAll("th");
  const keys = ["id", "lastName", "title", "department", "status", "hiredAt"];
  ths.forEach((th, i) => {
    th.tabIndex = 0;
    th.addEventListener("click", () => toggleSort(keys[i]));
    th.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleSort(keys[i]); }
    });
  });
}
function toggleSort(key) {
  if (state.sortKey === key) state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
  else { state.sortKey = key; state.sortDir = "asc"; }
  render();
}

/* ============================================================
   МОДАЛКА ПРОСМОТРА + FOCUS TRAP
   ============================================================ */
let lastFocused = null;
let modalFocusables = [];

function openModal(id) {
  let entity, type;
  if (state.view === "employees") { entity = employees.find((e) => e.id === id); type = "employee"; }
  else if (state.view === "onboarding") { entity = onboardingTasks.find((t) => t.id === id); type = "onboarding"; }
  else if (state.view === "vacations") { entity = vacations.find((v) => v.id === id); type = "vacation"; }
  if (!entity) return;

  lastFocused = document.activeElement;
  modal.textContent = "";
  modal.appendChild(renderModal(entity, type));
  modal.hidden = false;
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  modalFocusables = [...modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')];
  modalFocusables[0]?.focus();

  modal.addEventListener("click", onModalClick);
  modal.addEventListener("keydown", onModalKeydown);
}
function closeModal() {
  modal.hidden = true;
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  modal.removeEventListener("click", onModalClick);
  modal.removeEventListener("keydown", onModalKeydown);
  lastFocused?.focus();
}
function onModalClick(e) {
  if (e.target === modal || e.target.closest("[data-close]")) closeModal();
}
function onModalKeydown(e) {
  if (e.key === "Escape") { closeModal(); return; }
  if (e.key !== "Tab") return;
  modalFocusables = [...modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')];
  if (!modalFocusables.length) return;
  const first = modalFocusables[0];
  const last = modalFocusables[modalFocusables.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
  //ФОРМА ДОБАВЛЕНИЯ СОТРУДНИКА + ВАЛИДАЦИЯ

const addEmployeeBtn = document.getElementById("addEmployeeBtn");
const employeeForm = document.getElementById("employeeForm");
const formModalClose = document.getElementById("formModalClose");
const formCancel = document.getElementById("formCancel");
const formModalTitle = document.getElementById("formModalTitle");

const validators = {
  firstName: (v) => {
    if (!v.trim()) return "Введите имя";
    if (v.trim().length < 2) return "Минимум 2 символа";
    return "";
  },
  lastName: (v) => {
    if (!v.trim()) return "Введите фамилию";
    if (v.trim().length < 2) return "Минимум 2 символа";
    return "";
  },
  email: (v) => {
    if (!v.trim()) return "Введите email";
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!re.test(v.trim())) return "Некорректный email";
    return "";
  },
  title: (v) => {
    if (!v.trim()) return "Введите должность";
    if (v.trim().length < 3) return "Минимум 3 символа";
    return "";
  },
  department: (v) => (!v ? "Выберите отдел" : "")
};

const fieldWrappers = {
  firstName: document.getElementById("field-firstName"),
  lastName: document.getElementById("field-lastName"),
  email: document.getElementById("field-email"),
  title: document.getElementById("field-title"),
  department: document.getElementById("field-department")
};
const errorNodes = {
  firstName: document.getElementById("err-firstName"),
  lastName: document.getElementById("err-lastName"),
  email: document.getElementById("err-email"),
  title: document.getElementById("err-title"),
  department: document.getElementById("err-department")
};

function validateField(name) {
  const input = employeeForm.elements[name];
  if (!input) return true;
  const msg = validators[name](input.value);
  const wrapper = fieldWrappers[name];
  const err = errorNodes[name];
  wrapper.classList.toggle("has-error", !!msg);
  wrapper.classList.toggle("has-success", !msg && !!input.value.trim());
  input.setAttribute("aria-invalid", msg ? "true" : "false");
  err.textContent = msg;
  return !msg;
}

function validateForm() {
  return Object.keys(validators).map(validateField).every(Boolean);
}

Object.keys(validators).forEach((name) => {
  const input = employeeForm.elements[name];
  if (!input) return;
  input.addEventListener("blur", () => validateField(name));
  input.addEventListener("input", () => {
    const wrapper = fieldWrappers[name];
    if (wrapper.classList.contains("has-error")) {
      validateField(name);
    }
  });
});

function openFormModal() {
  lastFocused = document.activeElement;
  formModalTitle.textContent = "Добавить сотрудника";
  employeeForm.reset();
  Object.values(fieldWrappers).forEach((w) => w.classList.remove("has-error", "has-success"));
  Object.values(errorNodes).forEach((e) => (e.textContent = ""));
  formModal.hidden = false;
  formModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  setTimeout(() => document.getElementById("firstName").focus(), 50);

  formModal.addEventListener("click", onFormModalClick);
  formModal.addEventListener("keydown", onFormModalKeydown);
}
function closeFormModal() {
  formModal.hidden = true;
  formModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  formModal.removeEventListener("click", onFormModalClick);
  formModal.removeEventListener("keydown", onFormModalKeydown);
  lastFocused?.focus();
}
function onFormModalClick(e) {
  if (e.target === formModal) closeFormModal();
}
function onFormModalKeydown(e) {
  if (e.key === "Escape") { closeFormModal(); return; }
  if (e.key !== "Tab") return;
  const f = [...formModal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')];
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

addEmployeeBtn.addEventListener("click", openFormModal);
formModalClose.addEventListener("click", closeFormModal);
formCancel.addEventListener("click", closeFormModal);

employeeForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validateForm()) {
    showToast("Проверьте правильность заполнения формы", "error");
    const firstError = formModal.querySelector(".has-error .input, .has-error .select");
    firstError?.focus();
    return;
  }
  const data = Object.fromEntries(new FormData(employeeForm));
  showToast(`Сотрудник «${data.firstName} ${data.lastName}» добавлен`, "success");
  closeFormModal();
});

   // ИНИЦИАЛИЗАЦИЯ
render();