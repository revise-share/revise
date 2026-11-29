/* Revise landing page: reads the newest row of app_release (public, read-only)
   and points every Download button at its apk_url. Only the public anon key is
   used here. Never put the service_role key in this file. */
const SUPABASE_URL = 'https://ccwzmmahbncqvjiyijqi.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNjd3ptbWFoYm5jcXZqaXlpanFpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQwNjQ0NTcsImV4cCI6MjA5OTY0MDQ1N30.DSuVA8uyJOb7gvgABwAYrlGes8Dy3HFxIFrqT-y4dew';

const $ = (id) => document.getElementById(id);

function fmtSize(b) {
  return b > 0 ? (b / 1048576).toFixed(1) + ' MB' : '';
}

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
    const date = x.created_at ? new Date(x.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
    const meta = ['Version ' + x.version_name, size, date].filter(Boolean).join('  •  ');

    $('verName').textContent = 'Revise ' + x.version_name;
    $('verMeta').textContent = [size, date && 'Released ' + date, 'Android 9+'].filter(Boolean).join('  •  ');
    $('releaseMeta').textContent = meta + '  •  Android 9 or newer';
    $('verNotes').textContent = x.notes || '';
    document.querySelectorAll('.js-download').forEach((a) => {
      a.href = x.apk_url;
      a.setAttribute('download', '');
      a.removeAttribute('aria-disabled');
    });
    const main = $('mainDownload');
    main.textContent = 'Download Revise ' + x.version_name + (size ? ' (' + size + ')' : '');
  } catch (e) {
    $('errBox').hidden = false;
    $('releaseMeta').textContent = 'Latest version could not be loaded.';
  }
}
loadRelease();
