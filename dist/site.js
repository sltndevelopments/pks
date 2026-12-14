// Set only after the mailbox can receive requests. Opens the visitor's mail app.
const requestEmail = "";
const toggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");

function setMenu(open) {
  navigation.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
}
toggle.addEventListener("click", () => {
  const open = !navigation.classList.contains("open");
  setMenu(open);
  if (open) navigation.querySelector("a").focus({ preventScroll: true });
});
document.addEventListener("focusin", event => {
  if (!navigation.contains(event.target) && event.target !== toggle) setMenu(false);
});
document.addEventListener("click", event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && navigation.classList.contains("open")) {
    setMenu(false);
    toggle.focus();
  }
});
matchMedia("(max-width: 950px)").addEventListener("change", () => setMenu(false));

const dialog = document.querySelector(".request");
const form = dialog.querySelector("form");
const topic = form.elements.topic;
const fields = form.querySelector("#request-fields");
const draft = form.querySelector(".draft");
const output = draft.querySelector("textarea");
const submit = form.querySelector("[type=submit]");
const result = form.querySelector(".form-result");
const titleNode = form.querySelector("h2");
const edit = document.createElement("button");
edit.type = "button";
edit.className = "edit-draft";
edit.textContent = "Изменить заявку";
draft.append(edit);
edit.addEventListener("click", () => {
  hideDraft();
  topic.focus();
});
const jobs = {
  equipment: {
    options: ["Помогите выбрать", "Покупка", "Аренда", "При закупке кофе"],
    label: "Точка и нагрузка",
    hint: "Тип заведения, меню и примерное число заказов в час пик",
  },
  service: {
    label: "Неисправность или задача",
    hint: "Опишите неисправность или условия установки",
    extra: "Модель или код ошибки",
  },
  maintenance: {
    label: "Оборудование и адреса",
    hint: "Количество точек, парк машин, частые неисправности",
  },
  coffee: {
    label: "Пожелания к кофе",
    hint: "Желаемый вкус, фасовка и объём партии или число точек",
    extra: "Макет упаковки",
  },
  telemetry: {
    options: ["Уточню модель", "F2 Plus", "M12 Plus", "Несколько моделей", "Другая модель"],
    optionLabel: "Модель кофемашины",
    label: "Парк машин и задача",
    hint: "Сколько автоматов, какие модели и что хотите отслеживать",
    extra: "Версия ПО и платёжный терминал",
  },
  pilot: {
    label: "Площадки и цель пилота",
    hint: "Число станций, модели машин, что хотите проверить",
  },
  project: { label: "Коротко о задаче", hint: "Что уже есть и что хотите изменить?" },
};

if (requestEmail) {
  form.querySelector("#request-note").textContent =
    "Проверьте текст и отправьте его через почтовое приложение на " + requestEmail + ".";
  const mail = document.createElement("a");
  mail.className = "button button-dark mail";
  mail.textContent = "Открыть почту";
  draft.querySelector(".contact-actions").prepend(mail);
}

const requestNote = form.querySelector("#request-note");
const initialNote = requestNote.textContent;

function addField(name, label, field, required = true) {
  field.name = name;
  field.required = required;
  field.dataset.label = label;
  const wrapper = document.createElement("label");
  wrapper.append(label + (required ? "" : " (необязательно)"), field);
  fields.append(wrapper);
}

function hideDraft() {
  draft.hidden = true;
  titleNode.textContent = "Подготовить заявку";
  requestNote.textContent = initialNote;
  submit.hidden = false;
  result.textContent = "";
  output.value = "";
  for (const link of draft.querySelectorAll("a")) link.removeAttribute("href");
}

function showJob() {
  const job = jobs[topic.value];
  const city = fields.querySelector('[name="city"]')?.value;
  fields.replaceChildren();
  hideDraft();
  const place = document.createElement("input");
  place.maxLength = 100;
  place.value = city || "";
  place.placeholder = "Например, Казань";
  addField("city", "Город или регион", place);
  if (topic.value === "equipment") {
    const model = document.createElement("select");
    model.add(new Option("Помогите выбрать", ""));
    for (const name of ["F2 Plus", "M12 Plus"]) {
      model.add(new Option("Dr.Coffee PROXIMA " + name, name));
    }
    addField("model", "Модель кофемашины", model, false);
  }
  if (job.options) {
    const select = document.createElement("select");
    job.options.forEach(text => select.add(new Option(text)));
    addField("terms", job.optionLabel || "Условия", select);
  }
  const description = document.createElement("textarea");
  description.rows = 3;
  description.maxLength = 800;
  description.placeholder = job.hint;
  addField("description", job.label, description);
  if (job.extra) {
    const extra = document.createElement("input");
    extra.maxLength = 120;
    addField("extra", job.extra, extra, false);
  }
}

for (const link of document.querySelectorAll("[data-request]")) {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (!jobs[link.dataset.request] || !dialog.showModal) return;
    event.preventDefault();
    topic.value = link.dataset.request;
    showJob();
    if (link.dataset.model) {
      const selection = form.elements.model || form.elements.terms;
      selection.value = link.dataset.model;
    }
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}

topic.addEventListener("change", showJob);
form.querySelector(".close").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => {
  fields.replaceChildren();
  hideDraft();
});
form.addEventListener("input", event => {
  event.target.setCustomValidity("");
  hideDraft();
});
form.addEventListener("submit", event => {
  event.preventDefault();
  const title = topic.selectedOptions[0].text;
  const lines = ["Заявка в ПКС — " + title];
  for (const field of fields.querySelectorAll("[data-label]")) {
    const value = field.value.trim();
    if (field.required && !value) {
      field.setCustomValidity("Заполните поле.");
      field.reportValidity();
      return;
    }
    if (value) lines.push(field.dataset.label + ": " + (field.name === "model" ? "Dr.Coffee PROXIMA " : "") + value);
  }
  output.value = lines.join("\n");
  const body = encodeURIComponent(output.value);
  draft.querySelector(".download").href = "data:text/plain;charset=utf-8," + body;
  if (requestEmail) {
    draft.querySelector(".mail").href = "mailto:" + requestEmail + "?subject=" + encodeURIComponent(title) + "&body=" + body;
  }
  submit.hidden = true;
  draft.hidden = false;
  titleNode.textContent = "Текст готов";
  if (!requestEmail) requestNote.textContent = "Скопируйте или скачайте заявку. Отправка в ПКС пока недоступна.";
  output.focus({preventScroll: true});
  dialog.scrollTop = 0;
});
draft.querySelector(".copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(output.value);
    result.textContent = "Текст скопирован.";
  } catch {
    output.select();
    result.textContent = "Скопируйте выделенный текст вручную.";
  }
  dialog.scrollTop = dialog.scrollHeight;
});
