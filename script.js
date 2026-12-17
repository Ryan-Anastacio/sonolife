// Animações de entrada: cada elemento [data-enter] desce de cima ao entrar na tela
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('[data-enter]').forEach((el) => io.observe(el));

// Formulário de inscrição
const form = document.getElementById('cadastro');
const msg = form.querySelector('.form-msg');
const btn = form.querySelector('button');
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const nome = form.nome.value.trim();
  const email = form.email.value.trim();
  form.nome.setAttribute('aria-invalid', nome.length < 2);
  form.email.setAttribute('aria-invalid', !emailOk(email));

  if (nome.length < 2) return show('Digite seu nome para continuar.', 'err', form.nome);
  if (!emailOk(email)) return show('Digite um e-mail válido, como nome@email.com.', 'err', form.email);

  btn.disabled = true; btn.textContent = 'ENVIANDO...';
  try {
    const res = await fetch('/api/inscricao', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, email })
    });
    if (res.status === 404 || res.status === 405) return demo(nome, email);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.erro || 'Não foi possível enviar. Tente novamente.');
    form.reset();
    show(`Inscrição feita, ${nome.split(' ')[0]}! Em breve entraremos em contato.`, 'ok');
  } catch (err) {
    if (err instanceof TypeError) return demo(nome, email);
    show(err.message, 'err');
  } finally {
    btn.disabled = false; btn.textContent = 'QUERO ME INSCREVER';
  }
});

function show(text, type, focusEl) {
  msg.textContent = text; msg.className = 'form-msg ' + type;
  if (focusEl) focusEl.focus();
}

// Sem servidor (ex.: página aberta direto ou publicada como demonstração):
// guarda a inscrição só neste navegador e avisa que é uma demonstração.
function demo(nome, email) {
  try {
    const k = 'sonolife-leads';
    const l = JSON.parse(localStorage.getItem(k) || '[]');
    l.push({ nome, email, data: new Date().toISOString() });
    localStorage.setItem(k, JSON.stringify(l));
  } catch {}
  form.reset();
  show(`Demonstração: inscrição de ${nome.split(' ')[0]} não foi enviada (sem servidor). Rode o server.js para salvar de verdade.`, 'ok');
}

// QR Code vetorial gerado a partir do link do WhatsApp (sempre nítido e igual ao link)
(function () {
  const a = document.getElementById('whats');
  if (!a || typeof qrcode !== 'function') return;
  const qr = qrcode(0, 'M');
  qr.addData(a.href);
  qr.make();
  a.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
})();
