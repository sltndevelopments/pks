(() => {
  const supplier = 'https://pepperoni.tatar';
  const endpoint = 'https://api.pepperoni.tatar/api/products';
  const catalog = document.querySelector('#food-catalog');
  const status = document.querySelector('#food-status');
  const rubles = new Intl.NumberFormat('ru-RU', {
    style: 'currency', currency: 'RUB', minimumFractionDigits: 0, maximumFractionDigits: 2,
  });

  const groups = new Map([
    ['Сосиски гриль для хот-догов', []],
    ['Котлеты для бургеров', []],
    ['Топпинги', []],
    ['Выпечка', []],
    ['Другие товары', []],
  ]);

  function productPrice(offers) {
    if (offers?.priceCurrency !== 'RUB') return '';
    const options = [
      [offers.pricePerUnit, 'за шт.'],
      [offers.price, 'за упаковку'],
      [offers.pricePerBox, 'за коробку'],
    ];
    const price = options.find(([amount]) => Number.isFinite(Number(amount)) && Number(amount) > 0);
    return price ? `${rubles.format(Number(price[0]))} ${price[1]}` : '';
  }

  function productImage(product) {
    const source = product.imageMain || product.image;
    if (typeof source !== 'string' || !source.startsWith(`${supplier}/images/products/`)) return null;

    const image = document.createElement('img');
    image.src = source;
    image.alt = '';
    image.width = 54;
    image.height = 54;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.addEventListener('error', () => image.remove(), { once: true });
    return image;
  }

  function renderProduct(product) {
    const entry = document.createElement('li');
    const link = document.createElement('a');
    link.className = 'azs-food-product';
    link.href = `${supplier}/products/${product.sku.toLowerCase()}`;

    const title = document.createElement('strong');
    title.textContent = product.name;

    const weight = String(product.weight || '').trim();
    const weightLabel = /^\d+(?:[,.]\d+)?$/.test(weight) ? `${weight} кг` : weight;
    const meta = document.createElement('small');
    meta.textContent = [product.sku, weightLabel, productPrice(product.offers)].filter(Boolean).join(' · ');

    const text = document.createElement('span');
    text.append(title, meta);
    const image = productImage(product);
    if (image) link.append(image);
    link.append(text);
    entry.append(link);
    return entry;
  }

  function renderGroup(name, products) {
    const group = document.createElement('details');
    group.className = 'azs-food-group';

    const summary = document.createElement('summary');
    const count = document.createElement('span');
    count.className = 'azs-food-count';
    count.textContent = products.length;
    summary.append(name, count);

    const list = document.createElement('ul');
    list.className = 'azs-food-list';
    list.append(...products.map(renderProduct));
    group.append(summary, list);
    return group;
  }

  async function loadCatalog() {
    status.textContent = 'Загружаем каталог…';
    status.hidden = false;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    try {
      const response = await fetch(endpoint, {
        cache: 'no-cache', credentials: 'omit', signal: controller.signal,
      });
      if (!response.ok) throw new Error('Catalog request failed');
      const { products } = await response.json();
      if (!Array.isArray(products)) throw new Error('Invalid catalog response');

      const seen = new Set();
      for (const product of products) {
        if (!/^KD-\d+$/i.test(product?.sku) || typeof product.name !== 'string' || !product.name.trim()) continue;
        const sku = product.sku.toLowerCase();
        if (seen.has(sku)) continue;
        seen.add(sku);

        const category = product.section === 'Выпечка' ? 'Выпечка' : product.category;
        (groups.get(category) || groups.get('Другие товары')).push(product);
      }

      if (!seen.size) {
        status.textContent = 'В каталоге пока нет позиций.';
        return;
      }

      const terms = document.createElement('p');
      terms.className = 'azs-food-terms';
      terms.textContent = 'Цены с НДС · EXW Казань';
      catalog.append(terms);
      for (const [name, items] of groups) {
        if (items.length) catalog.append(renderGroup(name, items));
      }
      status.hidden = true;
    } catch {
      status.textContent = 'Не удалось загрузить ассортимент. Откройте каталог производителя по ссылке ниже.';
    } finally {
      clearTimeout(timeout);
    }
  }

  loadCatalog();
})();
