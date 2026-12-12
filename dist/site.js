const dialog = document.querySelector(".request");
const form = dialog.querySelector("form");
const projectFields = form.querySelector(".project-fields");
const serviceFields = form.querySelector(".service-fields");
const result = form.querySelector(".form-result");

const requests = {
  project: { title: "Обсудить проект", team: "менеджеру по проектам" },
  equipment: { title: "Подобрать кофемашину", team: "специалисту по оборудованию" },
  coffee: { title: "Кофе под вашей маркой", team: "менеджеру направления СТМ" },
  pilot: { title: "Обсудить пилот для сети", team: "менеджеру сетевых проектов" },
  service: { title: "Вызвать инженера", team: "диспетчеру сервиса" },
  maintenance: { title: "Обсудить обслуживание парка", team: "менеджеру по сервисным договорам" },
};

let request;

function showFields(container, visible) {
  container.hidden = !visible;
  for (const field of container.querySelectorAll("input, textarea")) {
    field.disabled = !visible;
    field.setCustomValidity("");
  }
}

if (typeof dialog.showModal === "function") {
  for (const link of document.querySelectorAll("[data-request]")) {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const selectedRequest = requests[link.dataset.request];
      if (!selectedRequest) return;
      event.preventDefault();
      request = selectedRequest;
      form.reset();
      result.textContent = "";
      const service = link.dataset.request === "service";
      showFields(projectFields, !service);
      showFields(serviceFields, service);
      dialog.querySelector("h2").textContent = request.title;
      dialog.showModal();
      (service ? serviceFields : projectFields).querySelector("input").focus();
    });
  }

  form.querySelector(".close").addEventListener("click", () => dialog.close());

  form.addEventListener("input", (event) => {
    event.target.setCustomValidity("");
    result.textContent = "";
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const contact = form.querySelector("input:not([disabled])[type='tel']")
      ?? projectFields.querySelector("input");
    const value = contact.value.trim();
    const phone = /^[+\d][\d\s()-]+$/.test(value) && /^(?:7|8)?\d{10}$/.test(value.replace(/\D/g, ""));
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    if (!phone && (contact.type === "tel" || !email)) {
      contact.setCustomValidity(contact.type === "tel"
        ? "Укажите российский номер телефона."
        : "Укажите телефон или рабочую почту.");
      contact.reportValidity();
      return;
    }
    result.textContent = `Проверка пройдена. В рабочей версии обращение поступит ${request.team}.`;
  });
}
