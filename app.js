/* Revise landing page. Reads the newest row of app_release (public, read-only) and
   points every Download button at its apk_url. Only the public anon key is used here.
   Never put the service_role key in this file. */
const SUPABASE_URL = 'https://ccwzmmahbncqvjiyijqi.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNjd3ptbWFoYm5jcXZqaXlpanFpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQwNjQ0NTcsImV4cCI6MjA5OTY0MDQ1N30.DSuVA8uyJOb7gvgABwAYrlGes8Dy3HFxIFrqT-y4dew';

const $ = (id) => document.getElementById(id);

/* nav shadow + scroll reveal */
const nav = $('nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 8), { passive: true });
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
} else document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));

/* desktop hint */
if (!/android/i.test(navigator.userAgent)) $('deskNote').hidden = false;

const fmtSize = (b) => (b > 0 ? (b / 1048576).toFixed(1) + ' MB' : '–');

async function loadRelease() {
  try {
    const r = await fetch(
      SUPABASE_URL + '/rest/v1/app_release?select=*&order=version_code.desc&limit=1',
      { headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY } }
    );
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const rows = await r.json();
    if (!rows.length || !rows[0].apk_url) throw new Error('no release');
    const x = rows[0];

    const size = fmtSize(Number(x.size_bytes));
    const date = x.created_at
      ? new Date(x.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
      : '–';

    $('verName').textContent = 'Revise ' + x.version_name;
    $('verMeta').textContent = 'Android app (APK)';
    $('fVersion').textContent = x.version_name;
    $('fSize').textContent = size;
    $('fDate').textContent = date;
    $('latestTag').hidden = false;
    $('releaseMeta').textContent = 'Latest: version ' + x.version_name + (size !== '–' ? '  •  ' + size : '') + '  •  Android 9+';

    document.querySelectorAll('.js-download').forEach((a) => {
      a.href = x.apk_url;
      a.setAttribute('download', '');
      a.removeAttribute('aria-disabled');
    });
    $('mainDownload').textContent = 'Download Revise ' + x.version_name + (size !== '–' ? ' (' + size + ')' : '');
    document.querySelectorAll('.js-dl-label').forEach((el) => (el.textContent = 'Download v' + x.version_name));

    if (x.notes && x.notes.trim()) {
      const ul = $('verNotes');
      x.notes.split(/\r?\n/).map((l) => l.replace(/^[\s\-•*]+/, '').trim()).filter(Boolean)
        .forEach((l) => { const li = document.createElement('li'); li.textContent = l; ul.appendChild(li); });
      $('notesBox').hidden = false;
    }
    if (x.sha256) {
      $('shaVal').textContent = x.sha256;
      $('shaBox').hidden = false;
      $('copySha').onclick = () => navigator.clipboard && navigator.clipboard.writeText(x.sha256)
        .then(() => { $('copySha').textContent = 'Copied'; setTimeout(() => ($('copySha').textContent = 'Copy'), 1500); });
    }
  } catch (e) {
    $('errBox').hidden = false;
    $('releaseMeta').textContent = 'Latest version could not be loaded.';
    $('verMeta').textContent = 'Unavailable';
  }
}
loadRelease();
