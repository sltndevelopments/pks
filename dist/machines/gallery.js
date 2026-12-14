(() => {
  const photos = [...document.querySelectorAll(".photo")];
  const angles = document.querySelector(".angles");
  const views = [...angles.querySelectorAll("button")];
  const sets = [
    { model: "F2 Plus", images: ["f2-3", "f2-2", "f2-5"] },
    { model: "M12 Plus", images: ["m12-5", "m12-3", "m12-7"] },
  ];
  const zoom = document.querySelector(".enlarged");
  const zoomImage = zoom.querySelector("img");
  let position = 0;
  let current = 0;

  function changeView(index) {
    position = (index + views.length) % views.length;
    views.forEach((button, i) => button.setAttribute("aria-pressed", i === position));
    photos.forEach((photo, i) => {
      const img = photo.querySelector("img");
      const src = "/machines/" + sets[i].images[position] + ".jpg";
      const label = sets[i].model + " · " + views[position].textContent;
      img.src = photo.href = src;
      img.alt = "Dr.Coffee PROXIMA " + label;
      if (i === current) {
        zoomImage.src = src;
        zoomImage.alt = img.alt;
        zoom.querySelector("p").textContent = label;
      }
    });
  }

  angles.hidden = false;
  views.forEach((button, index) => button.addEventListener("click", () => changeView(index)));
  photos.forEach((link, index) => link.addEventListener("click", event => {
    if (!zoom.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    current = index;
    changeView(position);
    zoom.showModal();
  }));
  zoom.querySelector(".close").addEventListener("click", () => zoom.close());
  const [previous, next] = zoom.querySelectorAll("div button");
  previous.addEventListener("click", () => changeView(position - 1));
  next.addEventListener("click", () => changeView(position + 1));
  zoom.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") changeView(position - 1);
    if (event.key === "ArrowRight") changeView(position + 1);
  });
  zoom.addEventListener("click", event => {
    if (event.target !== zoom) return;
    const box = zoom.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) zoom.close();
  });

  const differences = document.querySelector("#differences");
  const rows = document.querySelectorAll(".specifications tbody tr");
  function filterRows() {
    rows.forEach(row => {
      row.hidden = differences.checked && row.cells[1].textContent === row.cells[2].textContent;
    });
  }
  differences.parentElement.hidden = false;
  differences.addEventListener("change", filterRows);
  filterRows();
})();
