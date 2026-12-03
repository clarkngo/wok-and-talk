// GitHub star count for the header pill. Cached for an hour per browser to
// stay under GitHub's unauthenticated API limit (60 requests/hour per IP).
// If the request fails, the pill just says "GitHub".

const REPO = 'clarkngo/wok-and-talk';
const KEY = 'wokandtalk-stars';
const MAX_AGE = 60 * 60 * 1000;

const format = (n) => (n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(n));

function show(n) {
  document.querySelectorAll('.gh-stars').forEach((a) => {
    a.querySelector('.gh-n').textContent = format(n);
    a.querySelector('.gh-count').hidden = false;
    a.setAttribute('aria-label', `Wok & Talk on GitHub, ${n} ${n === 1 ? 'star' : 'stars'}`);
  });
}

export function initGithubStars() {
  let cached = null;
  try { cached = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (cached && typeof cached.n === 'number') {
    show(cached.n);
    if (Date.now() - cached.t < MAX_AGE) return;
  }
  fetch(`https://api.github.com/repos/${REPO}`, { headers: { Accept: 'application/vnd.github+json' } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then(({ stargazers_count: n }) => {
      if (typeof n !== 'number') return;
      show(n);
      try { localStorage.setItem(KEY, JSON.stringify({ n, t: Date.now() })); } catch {}
    })
    .catch(() => {});
}
