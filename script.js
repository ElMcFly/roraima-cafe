// Número tomado de roraimacafe.com: código de país + número, sin "+", espacios ni guiones.
const WHATSAPP = '573003716946';

const waLink = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

// Links fijos (footer y botón flotante)
document.querySelectorAll('a[data-msg]').forEach((a) => {
  a.href = waLink(a.dataset.msg);
  a.target = '_blank';
  a.rel = 'noopener';
});

// Precio (COP) y fotos por tamaño; el mismo para molido y grano
const SIZES = {
  // Tercer valor = cómo encaja la foto: 'full' llena el recuadro, 'fit' la muestra entera
  '250 g': { price: 25000, photos: [['img/250g-plateada.webp', 'Bolsa plateada de 250 g', 'full'], ['img/250g-negra.webp', 'Bolsa negra de 250 g', 'full']] },
  '500 g': { price: 45000, photos: [['img/500g-plateada.webp', 'Bolsa plateada de 500 g', 'fit'], ['img/500g-negra.webp', 'Bolsa negra de 500 g', 'fit']] },
};
const cop = (n) => '$' + n.toLocaleString('es-CO');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll('.card').forEach((card) => {
  // Todas las fotos quedan apiladas; solo la activa es visible y el cambio es por opacidad (fundido)
  const slides = card.querySelector('.slides');
  const dots = card.querySelector('.dots');
  for (const [size, { photos }] of Object.entries(SIZES)) {
    for (const [src, alt, fit] of photos) {
      slides.insertAdjacentHTML('beforeend',
        `<figure class="slide ${fit}" data-size="${size}"><img class="bg" src="${src}" alt=""><img class="fg" src="${src}" alt="${alt}"></figure>`);
    }
  }
  let current = [];
  let index = 0;
  const show = (i) => {
    index = (i + current.length) % current.length;
    slides.querySelectorAll('.slide').forEach((el) => el.classList.toggle('active', el === current[index]));
    dots.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', j === index));
  };

  const read = () => {
    const size = card.querySelector('input[type=radio]:checked').value;
    const qty = Math.max(1, Math.min(50, parseInt(card.querySelector('input[type=number]').value, 10) || 1));
    return { size, qty, ...SIZES[size] };
  };
  let lastSize;
  const render = () => {
    const { size, qty, price } = read();
    card.querySelector('.unit').textContent = cop(price);
    card.querySelector('.total').textContent = cop(price * qty);
    card.querySelector('.b-size').textContent = size;
    card.querySelector('.b-price').textContent = cop(price);
    if (size === lastSize) return;
    lastSize = size;
    current = [...slides.querySelectorAll(`.slide[data-size="${size}"]`)];
    dots.innerHTML = current.map((_, j) => `<button type="button" aria-label="Foto ${j + 1}"></button>`).join('');
    dots.querySelectorAll('button').forEach((b, j) => b.addEventListener('click', () => show(j)));
    show(0);
  };
  card.addEventListener('input', render);
  render();
  if (!reduceMotion) setInterval(() => { if (!card.matches(':hover')) show(index + 1); }, 4000);

  card.querySelector('button.wa').addEventListener('click', () => {
    const { size, qty, price } = read();
    const msg = `Hola Roraima Café, quiero pedir ${qty} x ${card.dataset.product} de ${size} (${cop(price)} c/u). Total: ${cop(price * qty)} COP.`;
    window.open(waLink(msg), '_blank', 'noopener');
  });
});

document.getElementById('year').textContent = new Date().getFullYear();
