const API_KEY = '1c768e4f';
const API_URL = 'https://www.omdbapi.com/';

// Top rated movies IMDb IDs
const topRatedIds = [
  'tt0111161','tt0068646','tt0468569','tt0071562','tt0050083',
  'tt0108052','tt0167260','tt0110912','tt0120737','tt0060196',
  'tt0109830','tt0137523'
];

// Random keywords
const randomKeywords = [
  'adventure','mystery','thriller','fantasy','superhero',
  'space','war','love','detective','magic','dragon',
  'zombie','vampire','robot','alien'
];

async function searchByTitle() {
  const title = document.getElementById('titleSearch').value.trim();
  if (!title) return showNotification('Please enter a movie title');
  showLoader();
  try {
    const res = await fetch(`${API_URL}?apikey=${API_KEY}&t=${encodeURIComponent(title)}`);
    const data = await res.json();
    data.Response === 'True' ? displaySingleMovie(data) : showNotification('Movie not found.');
  } catch { showNotification('Error fetching movie data'); }
  hideLoader();
}

async function searchByKeyword(keyword = null) {
  const searchTerm = keyword || document.getElementById('keywordSearch').value.trim();
  if (!searchTerm) return showNotification('Please enter a keyword');
  if (keyword) document.getElementById('keywordSearch').value = keyword;
  showLoader();
  try {
    const res = await fetch(`${API_URL}?apikey=${API_KEY}&s=${encodeURIComponent(searchTerm)}`);
    const data = await res.json();
    data.Response === 'True' ? displayMovieList(data.Search) : showNotification('No movies found.');
  } catch { showNotification('Error fetching movie data'); }
  hideLoader();
}

async function searchByImdbId() {
  const imdbId = document.getElementById('imdbSearch').value.trim();
  if (!imdbId) return showNotification('Please enter an IMDb ID');
  showLoader();
  try {
    const res = await fetch(`${API_URL}?apikey=${API_KEY}&i=${imdbId}`);
    const data = await res.json();
    data.Response === 'True' ? displaySingleMovie(data) : showNotification('Invalid IMDb ID');
  } catch { showNotification('Error fetching movie data'); }
  hideLoader();
}

async function discoverRandom() {
  const randomKeyword = randomKeywords[Math.floor(Math.random() * randomKeywords.length)];
  showLoader();
  try {
    const res = await fetch(`${API_URL}?apikey=${API_KEY}&s=${randomKeyword}`);
    const data = await res.json();
    if (data.Response === 'True' && data.Search.length > 0) {
      const randomMovie = data.Search[Math.floor(Math.random() * data.Search.length)];
      const detailRes = await fetch(`${API_URL}?apikey=${API_KEY}&i=${randomMovie.imdbID}`);
      showMovieDetails(await detailRes.json());
    }
  } catch { showNotification('Error discovering movie'); }
  hideLoader();
}

function displaySingleMovie(movie) {
  hideAllSections();
  document.getElementById('resultsSection').classList.remove('hidden');
  document.getElementById('movieResults').innerHTML = createMovieCard(movie);
}

function displayMovieList(movies) {
  hideAllSections();
  document.getElementById('resultsSection').classList.remove('hidden');
  document.getElementById('movieResults').innerHTML = movies.map(m => createMovieCard(m)).join('');
}

function createMovieCard(movie) {
  const poster = movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450/064e3b/34d399?text=No+Poster';
  return `
    <div class="movie-card glass-effect rounded-xl overflow-hidden cursor-pointer slide-in" onclick="fetchMovieDetails('${movie.imdbID}')">
      <img src="${poster}" alt="${movie.Title}" class="w-full h-96 object-cover">
      <div class="p-4">
        <h3 class="font-bold text-lg mb-2 text-green-300">${movie.Title}</h3>
        <p class="text-sm opacity-80"><i class="fas fa-calendar mr-2"></i>${movie.Year}</p>
        ${movie.imdbRating ? `<p class="text-sm mt-2"><i class="fas fa-star text-yellow-400 mr-2"></i>${movie.imdbRating}/10</p>` : ''}
      </div>
    </div>`;
}

async function fetchMovieDetails(imdbId) {
  showLoader();
  try {
    const res = await fetch(`${API_URL}?apikey=${API_KEY}&i=${imdbId}`);
    const data = await res.json();
    if (data.Response === 'True') showMovieDetails(data);
  } catch { showNotification('Error fetching movie details'); }
  hideLoader();
}

function showMovieDetails(movie) {
  const poster = movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450/064e3b/34d399?text=No+Poster';
  document.getElementById('modalContent').innerHTML = `
    <div class="grid md:grid-cols-3 gap-8">
      <div><img src="${poster}" alt="${movie.Title}" class="w-full rounded-xl shadow-2xl"></div>
      <div class="space-y-4 md:col-span-2">
        <h2 class="brand-font text-4xl text-green-300">${movie.Title}</h2>
        <div class="flex flex-wrap gap-3">
          <span class="px-3 py-1 bg-green-800 text-green-200 rounded-full"><i class="fas fa-calendar mr-2"></i>${movie.Year}</span>
          <span class="px-3 py-1 bg-green-800 text-green-200 rounded-full"><i class="fas fa-star mr-2"></i>${movie.imdbRating || 'N/A'}</span>
          <span class="px-3 py-1 bg-green-800 text-green-200 rounded-full"><i class="fas fa-film mr-2"></i>${movie.Genre}</span>
        </div>
        <p class="opacity-90">${movie.Plot}</p>
        <p><b>Director:</b> ${movie.Director}</p>
        <p><b>Actors:</b> ${movie.Actors}</p>
        <p><b>Runtime:</b> ${movie.Runtime}</p>
        <p><b>Language:</b> ${movie.Language}</p>
      </div>
    </div>
  `;
  document.getElementById('movieModal').classList.remove('hidden');
}

// Helpers
function hideAllSections() {
  document.querySelectorAll('.section').forEach(sec => sec.classList.add('hidden'));
}

function showLoader() {
  document.getElementById('loader').classList.remove('hidden');
}
function hideLoader() {
  document.getElementById('loader').classList.add('hidden');
}

function showNotification(message) {
  const notif = document.getElementById('notification');
  notif.textContent = message;
  notif.classList.remove('hidden');
  setTimeout(() => notif.classList.add('hidden'), 3000);
}

function closeModal() {
  document.getElementById('movieModal').classList.add('hidden');
}
