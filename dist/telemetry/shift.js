(() => {
  const comparison = document.querySelector("#comparison");
  function openComparison() {
    if (location.hash === "#comparison") comparison.open = true;
  }
  window.addEventListener("hashchange", openComparison);
  openComparison();

  const shift = document.querySelector("#shift");
  const inputs = [...shift.querySelectorAll("input")];
  const result = shift.querySelector("output");
  const note = shift.querySelector("#explanation");
  const hint = note.textContent;

  function update() {
    result.value = "—";
    note.textContent = hint;
    const values = inputs.map(input => input.value.trim());
    const invalid = values.map(value => value !== "" && !/^\d+$/.test(value));
    inputs.forEach((input, i) => input.setAttribute("aria-invalid", String(invalid[i])));
    if (invalid.includes(true)) {
      note.textContent = "Введите целое число порций от нуля.";
      return;
    }
    if (values.includes("")) return;
    const [made, sold, other] = values.map(Number);
    if (other > made) {
      inputs[2].setAttribute("aria-invalid", "true");
      note.textContent = "Тестовых и бесплатных порций не может быть больше, чем всего приготовлено.";
      return;
    }
    const delta = made - sold - other;
    result.value = (delta > 0 ? "+" : "") + delta.toLocaleString("ru-RU");
    note.textContent = delta === 0 ? "Выдача и продажи совпадают с учётом тестовых и бесплатных порций."
      : delta > 0 ? "Автомат выдал больше порций. Проверьте повторные приготовления, списания и границы смены."
      : "В кассе больше напитков. Проверьте, все ли машины учтены и поступили ли данные за всю смену.";
  }

  shift.addEventListener("input", update);
  shift.querySelector("#clear").addEventListener("click", () => {
    inputs.forEach(input => { input.value = ""; });
    update();
    inputs[0].focus();
  });
  update();
})();
