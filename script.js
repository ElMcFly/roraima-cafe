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
const MIN_QTY = 1;
const MAX_QTY = 50;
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
    slides.querySelectorAll('.slide').forEach((el) => {
      const on = el === current[index];
      el.classList.toggle('active', on);
      el.inert = !on; // las fotos ocultas no se anuncian en lectores de pantalla
    });
    dots.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', j === index));
  };

  // Cantidad: siempre entre 1 y 50; lo que se ve en el campo es lo que se pide
  const qtyInput = card.querySelector('input[type=number]');
  const qtyMsg = card.querySelector('.qty-msg');
  const clampQty = (raw) => Math.max(MIN_QTY, Math.min(MAX_QTY, Math.round(Number(raw)) || MIN_QTY));
  const setQty = (n, typed) => {
    const fixed = clampQty(n);
    const t = Number(typed);
    qtyMsg.textContent = typed === undefined || String(fixed) === String(typed).trim() ? ''
      : t > MAX_QTY ? `Máximo ${MAX_QTY} bolsas por pedido. Para más, escríbenos por WhatsApp.`
      : !(t >= MIN_QTY) ? `La cantidad mínima es ${MIN_QTY} bolsa.`
      : `Solo bolsas completas: ajustamos la cantidad a ${fixed}.`;
    qtyInput.value = fixed;
    card.querySelector('[data-step="-1"]').disabled = fixed <= MIN_QTY;
    card.querySelector('[data-step="1"]').disabled = fixed >= MAX_QTY;
    render();
  };
  qtyInput.addEventListener('change', () => setQty(qtyInput.value, qtyInput.value));
  card.querySelectorAll('.step').forEach((b) => b.addEventListener('click', () => setQty(clampQty(qtyInput.value) + Number(b.dataset.step))));

  const read = () => {
    const size = card.querySelector('input[type=radio]:checked').value;
    return { size, qty: clampQty(qtyInput.value), ...SIZES[size] };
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
  setQty(qtyInput.value);

  // Paso automático: se detiene con el botón de pausa, al pasar el mouse o al enfocar con teclado (WCAG 2.2.2)
  const pauseBtn = card.querySelector('.pause');
  let paused = false;
  let holding = 0;
  const hold = (d) => { holding = Math.max(0, holding + d); };
  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.setAttribute('aria-pressed', paused);
    pauseBtn.setAttribute('aria-label', paused ? 'Reanudar fotos' : 'Pausar fotos');
  });
  card.addEventListener('mouseenter', () => hold(1));
  card.addEventListener('mouseleave', () => hold(-1));
  card.addEventListener('focusin', () => hold(1));
  card.addEventListener('focusout', () => hold(-1));
  if (reduceMotion) pauseBtn.hidden = true;
  else setInterval(() => { if (!paused && !holding) show(index + 1); }, 4000);

  card.querySelector('button.wa').addEventListener('click', () => {
    const { size, qty, price } = read();
    const msg = `Hola Roraima Café, quiero pedir ${qty} x ${card.dataset.product} de ${size} (${cop(price)} c/u). Total: ${cop(price * qty)} COP.\nCiudad de envío: `;
    window.open(waLink(msg), '_blank', 'noopener');
  });
});

// La burbuja flotante se aparta mientras se ven los productos, para no tapar el total ni el botón de pedido
const float = document.querySelector('.wa-float');
new IntersectionObserver(([e]) => {
  float.classList.toggle('away', e.isIntersecting);
  float.inert = e.isIntersecting;
}, { rootMargin: '0px 0px -15% 0px' }).observe(document.getElementById('productos'));

document.getElementById('year').textContent = new Date().getFullYear();
