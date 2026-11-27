/* ============================================================
   KNITTING RECORDS — app.js
   Envio de formulários em .txt para o bucket "releases"
============================================================ */

/* 1) SUPABASE */
const SUPABASE_URL = 'https://mjqwiqjojkzobuysziyv.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1qcXdpcWpvamt6b2J1eXN6aXl2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA3Nzc4MzMsImV4cCI6MjEwNjM1MzgzMCwibmJmIjoxNzkwNzc3ODMzfQ.w4zDJdmAOmZBnvfXHZ3YDu2qfiUs_gSOnccY0S2ahG8';
const BUCKET = 'releases';

// Deixe a navegação e os players funcionarem mesmo se o SDK externo falhar.
const sb = window.supabase?.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const ARTISTS = [
  { id: 'ricardo', nome: 'Ricardo', genero: 'Funk', imagem: 'covers/ricardo/sol.jpeg', spotify: 'https://open.spotify.com/intl-pt/artist/7ES8xIBdUgDCDSzGRNAUfk?si=f2fxazB2QaeTGlLk3kKcvw' },
  { id: 'knitting-cat', nome: 'Knitting Cat', genero: 'Brazilian Phonk / Montagem', imagem: 'covers/knitting_cat/knitting_cat.png', spotify: 'https://open.spotify.com/intl-pt/artist/358ZWEMsgWuPS1TAhsmoTy?si=4XjnXwMjSyu0c6jhJkXMQA' },
  { id: 'davi-luiz', nome: 'Davi Luiz', genero: 'Em definição', imagem: 'icons/knitting.png', spotify: 'https://open.spotify.com/' }
];

const RELEASES = [
  {
    id: 'nao-peido-mais-molhado', titulo: 'Não Peido Mais Molhado', artistaId: 'ricardo',
    capa: 'covers/ricardo/peido/peido.jpeg', spotify: 'https://open.spotify.com/album/3lIf9GUK5ql9aJAb5Ij5Eb',
    tracks: [{ nome: 'Não Peido Mais Molhado', src: '' }]
  },
  {
    id: 'montagem-nobody', titulo: 'MONTAGEM NOBODY', artistaId: 'knitting-cat',
    capa: 'covers/knitting_cat/nobody/nobody.png', spotify: 'https://open.spotify.com/intl-pt/album/7iabqPw3Zh7491B7iZxsXd',
    tracks: [
      { nome: 'MONTAGEM NOBODY', src: 'audio/knitting_cat/nobody/nobody.mp3' },
      { nome: 'Faixa 2', src: 'audio/knitting_cat/nobody/slowed.mp3' },
      { nome: 'Faixa 3', src: 'audio/knitting_cat/nobody/super_slowed.mp3' },
      { nome: 'Faixa 4', src: 'audio/knitting_cat/nobody/spedup.mp3' }
    ]
  }
];

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const artistById = id => ARTISTS.find(artist => artist.id === id);

/* 2) NAVEGAÇÃO */
const hamburger = $('#hamburger');
const overlay = $('#menuOverlay');
const closeBtn = $('#closeMenu');

function closeMenu() {
  overlay?.classList.remove('open');
  hamburger?.setAttribute('aria-expanded', 'false');
}
function openMenu() {
  overlay?.classList.add('open');
  hamburger?.setAttribute('aria-expanded', 'true');
}
hamburger?.addEventListener('click', () => overlay?.classList.contains('open') ? closeMenu() : openMenu());
closeBtn?.addEventListener('click', closeMenu);
overlay?.addEventListener('click', event => { if (event.target === overlay) closeMenu(); });

function showSection(id) {
  $$('.section').forEach(section => section.classList.toggle('active', section.id === id));
  if (id === 'contato') setContactTab('contact');
  closeMenu();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
$$('[data-section]').forEach(element => element.addEventListener('click', event => {
  event.preventDefault();
  showSection(element.dataset.section);
}));

/* 3) ABAS DE CONTATO */
function setContactTab(tab) {
  const contactSelected = tab === 'contact';
  $('#formContato')?.classList.toggle('hide', !contactSelected);
  $('#formDemo')?.classList.toggle('hide', contactSelected);
  $('#btnContato')?.classList.toggle('active', contactSelected);
  $('#btnDemo')?.classList.toggle('active', !contactSelected);
  $('#btnContato')?.setAttribute('aria-selected', String(contactSelected));
  $('#btnDemo')?.setAttribute('aria-selected', String(!contactSelected));
}
$('#btnContato')?.addEventListener('click', () => setContactTab('contact'));
$('#btnDemo')?.addEventListener('click', () => setContactTab('demo'));

/* 4) ARTISTAS */
function renderArtists() {
  const grid = $('#artistGrid');
  if (!grid) return;
  grid.innerHTML = ARTISTS.map(artist => `
    <button class="artist-card" type="button" data-artist="${artist.id}" aria-label="Ver catálogo de ${artist.nome}">
      <img src="${artist.imagem}" alt="${artist.nome}" loading="lazy" />
      <h3>${artist.nome}</h3><p class="muted">${artist.genero}</p>
    </button>`).join('');
  $$('.artist-card', grid).forEach(card => card.addEventListener('click', () => openArtistModal(card.dataset.artist)));
}

/* 5) LANÇAMENTOS E PLAYER */
const audioEl = new Audio();
audioEl.preload = 'none';
let currentTrackId = null;
function renderReleases() {
  const grid = $('#releaseGrid');
  if (!grid) return;
  grid.innerHTML = RELEASES.map(release => {
    const artist = artistById(release.artistaId);
    const tracks = release.tracks.map((track, index) => `
      <div class="track"><span class="track-index">${index + 1}</span>
        <button class="track-play" type="button" data-src="${track.src}" data-track="${release.id}-${index}" aria-label="Tocar ${track.nome}" ${track.src ? '' : 'disabled'}>
          <i class="fa-solid fa-play"></i></button><span class="track-name">${track.nome}</span></div>`).join('');
    return `<article class="release-card"><div class="release-head"><img src="${release.capa}" alt="Capa de ${release.titulo}" loading="lazy" />
      <div><div class="release-title">${release.titulo}</div><div class="release-artist">${artist?.nome || '—'}</div></div></div>
      <div class="tracklist">${tracks}</div><a class="btn btn-spotify" href="${release.spotify}" target="_blank" rel="noopener noreferrer"><i class="fa-brands fa-spotify"></i> Spotify</a></article>`;
  }).join('');
  $$('.track-play:not(:disabled)', grid).forEach(button => button.addEventListener('click', () => toggleTrack(button)));
}
function toggleTrack(button) {
  const id = button.dataset.track;
  const icon = $('i', button);
  if (currentTrackId === id && !audioEl.paused) {
    audioEl.pause();
    if (icon) icon.className = 'fa-solid fa-play';
    return;
  }
  if (currentTrackId) {
    const previousIcon = $(`.track-play[data-track="${currentTrackId}"] i`);
    if (previousIcon) previousIcon.className = 'fa-solid fa-play';
  }
  currentTrackId = id;
  audioEl.src = button.dataset.src;
  audioEl.play().then(() => { if (icon) icon.className = 'fa-solid fa-pause'; }).catch(() => {
    currentTrackId = null;
    if (icon) icon.className = 'fa-solid fa-play';
    setStatus($('#newsStatus'), 'Não foi possível tocar esta faixa. Tente novamente.', 'error');
  });
  audioEl.onended = () => { if (icon) icon.className = 'fa-solid fa-play'; currentTrackId = null; };
}

/* 6) MODAL DO ARTISTA */
const artistModal = $('#artistModal');
function openArtistModal(artistId) {
  const artist = artistById(artistId);
  if (!artist || !artistModal) return;
  $('#artistModalImg').src = artist.imagem;
  $('#artistModalImg').alt = artist.nome;
  $('#artistModalTitle').textContent = artist.nome;
  $('#artistModalGenre').textContent = artist.genero;
  $('#artistModalSpotify').href = artist.spotify;
  const releases = RELEASES.filter(release => release.artistaId === artistId);
  $('#artistModalReleases').innerHTML = releases.length ? releases.map(release => `
    <div class="catalog-item"><img src="${release.capa}" alt="Capa de ${release.titulo}" loading="lazy" />
      <div class="catalog-item-info"><h4>${release.titulo}</h4><p>${release.tracks.length} faixa${release.tracks.length === 1 ? '' : 's'}</p></div>
      <a href="${release.spotify}" target="_blank" rel="noopener noreferrer">Spotify ↗</a></div>`).join('') : '<p class="muted">Nenhum lançamento cadastrado ainda.</p>';
  artistModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeArtistModal() {
  artistModal?.classList.remove('open');
  document.body.style.overflow = '';
}
$('#artistModalClose')?.addEventListener('click', closeArtistModal);
artistModal?.addEventListener('click', event => { if (event.target === artistModal) closeArtistModal(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') { closeMenu(); closeArtistModal(); } });

/* 7) FORMULÁRIOS */
function toTxt(data) {
  return Object.entries(data).map(([key, value]) => `${key}: ${value ?? ''}`).join('\n') + '\n';
}
function txtPath(prefix) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const random = Math.random().toString(36).slice(2, 7);
  return `${prefix}/${timestamp}-${random}.txt`;
}
async function uploadTxt(path, content) {
  if (!sb) throw new Error('Serviço de envio indisponível. Recarregue a página e tente novamente.');
  const { error } = await sb.storage.from(BUCKET).upload(path, new Blob([content], { type: 'text/plain;charset=utf-8' }), { contentType: 'text/plain', upsert: false });
  if (error) throw error;
}
function setStatus(element, message, type = 'success') {
  if (!element) return;
  element.textContent = message;
  element.className = `status ${type}`;
}
async function submitForm(form, status, prefix, data, successMessage) {
  setStatus(status, 'Enviando…');
  try {
    await uploadTxt(txtPath(prefix), toTxt(data));
    setStatus(status, successMessage);
    form.reset();
  } catch (error) {
    console.error(error);
    setStatus(status, `Erro ao enviar: ${error.message || 'tente novamente'}`, 'error');
  }
}
$('#contactForm')?.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  submitForm(form, $('#contactStatus'), 'contatos', {
    tipo: 'contato', quando: new Date().toLocaleString('pt-BR'), email: $('#contactEmail').value.trim(),
    assunto: $('#contactSubject').value.trim(), mensagem: $('#contactMessage').value.trim()
  }, '✅ Mensagem enviada! Responderemos em breve.');
});
$('#demoForm')?.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  submitForm(form, $('#demoStatus'), 'demos', {
    tipo: 'demo', quando: new Date().toLocaleString('pt-BR'), nome_musica: $('#demoNomeMusica').value.trim(),
    nome_artistico: $('#demoArtistico').value.trim(), genero: $('#demoGenero').value,
    nome_completo: $('#demoNomeCompleto').value.trim(), objetivo: $('#demoObjetivo').value,
    pretende: $('#demoPretende').value.trim(), email: $('#demoEmail').value.trim(), link: $('#demoLink').value.trim()
  }, '🎉 Obrigado! Nosso A&R irá analisar e responder em até 72h.');
});
$('#newsletterForm')?.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  submitForm(form, $('#newsStatus'), 'newsletter', {
    tipo: 'newsletter', quando: new Date().toLocaleString('pt-BR'), email: $('#newsEmail').value.trim()
  }, '📬 Obrigado! Você receberá nossas novidades.');
});

/* 8) INICIALIZAÇÃO E PWA */
function init() { renderArtists(); renderReleases(); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(error => console.warn('[PWA] Falha ao registrar service worker:', error)));
}
