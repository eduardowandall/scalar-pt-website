(() => {
  'use strict';
  document.documentElement.classList.add('js');

  const CONTACT_EMAIL = 'ola@scalar.pt'; // TODO: confirmar endereço real
  const eur = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const fmt = (n) => eur.format(n).replace(/ | /g, ' ');

  /* Header border on scroll */
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* Tabs: dia 8 vs dia 1 */
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const selectTab = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      selectTab(next);
      next.focus();
    });
  });

  /* Calculator: 14 salários + 23,75% TSU */
  const $ = (id) => document.getElementById(id);
  const calc = () => {
    const pessoas = +$('pessoas').value;
    const salario = +$('salario').value;
    const tempo = +$('tempo').value;
    $('pessoas-out').textContent = pessoas;
    $('salario-out').textContent = fmt(salario);
    $('tempo-out').textContent = tempo + '%';
    const anual = pessoas * salario * 14 * 1.2375 * (tempo / 100);
    $('custo-ano').textContent = fmt(Math.round(anual));
  };
  $('calc').addEventListener('input', calc);
  calc();

  /* Reveal on scroll */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* Contact form: no backend (GitHub Pages), opens the mail client */
  const form = $('contact-form');
  const msg = $('form-msg');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstBad = null;
    ['nome', 'empresa', 'email'].forEach((id) => {
      const el = $(id);
      const bad = !el.value.trim() || (id === 'email' && !el.checkValidity());
      el.setAttribute('aria-invalid', String(bad));
      if (bad && !firstBad) firstBad = el;
    });
    if (firstBad) {
      msg.className = 'form-msg error';
      msg.textContent = 'Preencha o nome, a empresa e um e-mail válido.';
      firstBad.focus();
      return;
    }
    if (!$('rgpd').checked) {
      msg.className = 'form-msg error';
      msg.textContent = 'Para continuar, aceite a Política de Privacidade.';
      $('rgpd').focus();
      return;
    }
    const v = (id) => $(id).value.trim();
    const body = [
      `Nome: ${v('nome')}`,
      `Empresa: ${v('empresa')}`,
      `E-mail: ${v('email')}`,
      `Telefone: ${v('telefone') || '-'}`,
      '',
      `Onde se copia mais dados hoje: ${v('mensagem') || '-'}`,
    ].join('\n');
    const subject = `Conversa de 30 min · ${v('empresa')}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    msg.className = 'form-msg ok';
    msg.textContent = 'A abrir o seu e-mail. Se não abrir, escreva-nos para ' + CONTACT_EMAIL + '.';
  });

  $('ano').textContent = new Date().getFullYear();
})();
