const numberFormat = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
const currency = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB" });

function readNumber(input, min = 0, whole = false) {
  const value = input.value.trim().replace(/[ \u00a0\u202f]/g, "").replace(",", ".");
  const number = Number(value);
  const valid = /^\d+(\.\d{1,2})?$/.test(value) && number >= min && (!whole || Number.isInteger(number));
  input.setAttribute("aria-invalid", String(Boolean(value) && !valid));
  return valid ? number : null;
}

const espresso = document.querySelector("#espresso");
if (espresso) {
  espresso.addEventListener("submit", event => event.preventDefault());
  espresso.addEventListener("input", () => {
    const {price, grams, fixed, cups} = espresso.elements;
    const beans = readNumber(price, 0.01);
    const portion = readNumber(grams, 0.01);
    const monthly = readNumber(fixed);
    const sales = readNumber(cups, 1, true);
    espresso.querySelector("small").textContent = espresso.querySelector('[aria-invalid=true]')
      ? "Укажите положительные числа. Число чашек должно быть целым. Расходы на оборудование могут быть нулевыми." : "";
    espresso.querySelector("output").value = [beans, portion, monthly, sales].includes(null)
      ? "—" : currency.format(beans * portion / 1000 + monthly / sales);
  });
}

const report = document.querySelector(".azs-report-table");
if (report) {
  report.addEventListener("input", event => {
    const row = event.target.closest("tr");
    const [before, during] = Array.from(row.querySelectorAll("input"), input => readNumber(input));
    const difference = Math.round(during * 100) - Math.round(before * 100);
    row.querySelector("output").value = before === null || during === null
      ? "—" : (difference > 0 ? "+" : "") + numberFormat.format(difference / 100);
    report.nextElementSibling.textContent = report.querySelector('[aria-invalid=true]')
      ? "Введите число от нуля с точностью до двух знаков после запятой." : "";
  });
}
