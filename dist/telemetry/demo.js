(() => {
  const dashboard = document.querySelector(".demo-dashboard");
  const selection = dashboard.querySelectorAll("[data-machine]");
  const detail = dashboard.querySelector(".demo-machine-detail");
  const title = detail.querySelector("h3");
  const announcement = detail.querySelector('[role="status"]');
  const drinks = detail.querySelector(".demo-drinks");
  const events = detail.querySelector(".demo-events");

  const snapshots = {
    north: {
      contact: "12:04",
      errorState: "0",
      errorNote: "Активных ошибок нет",
      connection: "На связи",
      state: "ok",
      drinks: [["Капучино", 62], ["Американо", 46], ["Латте", 28], ["Эспрессо", 12]],
      events: [
        ["12:04", "Получены показания счётчика"],
        ["11:57", "Приготовлен капучино"],
        ["08:00", "Начало смены"],
      ],
    },
    center: {
      contact: "12:04",
      errorState: "1",
      errorNote: "Проверьте подачу воды",
      connection: "На связи",
      state: "ok",
      drinks: [["Капучино", 27], ["Американо", 20], ["Латте", 14], ["Эспрессо", 7]],
      events: [
        ["12:04", "Получено состояние машины"],
        ["11:52", "Ошибка подачи воды", "error"],
        ["11:49", "Приготовлен американо"],
      ],
    },
    east: {
      contact: "11:15",
      errorState: "Нет данных",
      errorNote: "Текущие ошибки неизвестны",
      connection: "Нет связи",
      state: "offline",
      drinks: [["Капучино", 36], ["Американо", 29], ["Латте", 17], ["Эспрессо", 10]],
      events: [
        ["11:30", "Нет новых данных от машины", "offline"],
        ["11:15", "Получены последние показания"],
        ["11:12", "Приготовлен латте"],
      ],
    },
  };

  const chartMaximum = Math.max(...Object.values(snapshots).flatMap(
    snapshot => snapshot.drinks.map(([, quantity]) => quantity)
  ));

  function showMachine(button, announce) {
    const snapshot = snapshots[button.dataset.machine];
    const name = button.querySelector("strong").textContent;
    const total = snapshot.drinks.reduce((sum, [, quantity]) => sum + quantity, 0);
    const coverage = snapshot.state === "offline"
      ? "Данные до " + snapshot.contact
      : "С 08:00 до " + snapshot.contact;

    for (const option of selection) {
      option.setAttribute("aria-pressed", String(option === button));
    }
    title.textContent = name;
    const metrics = {
      model: "Dr.Coffee PROXIMA " + button.querySelector("small").textContent,
      total: total + " порций",
      coverage,
      errors: snapshot.errorState,
      errorNote: snapshot.errorNote,
      contact: snapshot.contact,
      connection: snapshot.connection,
    };
    for (const field of detail.querySelectorAll("[data-value]")) {
      field.textContent = metrics[field.dataset.value];
    }
    detail.querySelector('[data-value="connection"]').dataset.state = snapshot.state;
    detail.querySelector('[data-value="errors"]').dataset.state =
      button.querySelector(".demo-status").dataset.state;

    drinks.replaceChildren();
    for (const [drink, quantity] of snapshot.drinks) {
      const item = document.createElement("li");
      const label = document.createElement("span");
      const count = document.createElement("strong");
      const track = document.createElement("div");
      const bar = document.createElement("span");
      label.textContent = drink;
      count.textContent = quantity;
      track.className = "demo-bar";
      track.setAttribute("aria-hidden", "true");
      bar.style.width = (quantity / chartMaximum * 100) + "%";
      track.append(bar);
      item.append(label, count, track);
      drinks.append(item);
    }

    events.replaceChildren();
    for (const [timestamp, message, state] of snapshot.events) {
      const event = document.createElement("li");
      const time = document.createElement("time");
      const description = document.createElement("span");
      time.dateTime = timestamp;
      time.textContent = timestamp;
      description.textContent = message;
      if (state) event.dataset.state = state;
      event.append(time, description);
      events.append(event);
    }

    if (announce) {
      announcement.textContent = [name, metrics.total, coverage, metrics.errorNote, snapshot.connection].join(". ");
    }
  }

  for (const button of selection) {
    button.addEventListener("click", () => showMachine(button, true));
  }
  showMachine(selection[0], false);
  dashboard.hidden = false;
})();
