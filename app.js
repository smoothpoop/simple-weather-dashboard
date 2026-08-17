/**
 * Cuaca Malaysia Dashboard Engine
 * Powered by data.gov.my Realtime Weather API
 */

const API_BASE_URL = 'https://api.data.gov.my/weather';

// State-to-District mapping for MET Malaysia coverage
const STATE_DISTRICTS = {
  'Selangor': ['Petaling', 'Klang', 'Gombak', 'Hulu Langat', 'Kuala Selangor', 'Sepang', 'Kuala Langat', 'Sabak Bernam'],
  'Kuala Lumpur': ['Kuala Lumpur'],
  'Penang': ['Timur Laut', 'Barat Daya', 'Seberang Perai Utara', 'Seberang Perai Tengah', 'Seberang Perai Selatan'],
  'Johor': ['Johor Bahru', 'Batu Pahat', 'Kluang', 'Muar', 'Kota Tinggi', 'Segamat', 'Pontian', 'Kulai', 'Tangkak', 'Mersing'],
  'Perak': ['Kinta', 'Larut Matang Dan Selama', 'Manjung', 'Hilir Perak', 'Kerian', 'Batang Padang', 'Kuala Kangsar', 'Muallim', 'Perak Tengah', 'Kampar', 'Hulu Perak'],
  'Kedah': ['Kota Setar', 'Kuala Muda', 'Kubang Pasu', 'Kulim', 'Langkawi', 'Baling', 'Pendang', 'Yan', 'Sik', 'Padang Terap', 'Bandar Baharu', 'Pokok Sena'],
  'Pahang': ['Kuantan', 'Temerloh', 'Bentong', 'Maran', 'Rompin', 'Pekan', 'Bera', 'Raub', 'Jerantut', 'Lipis', 'Cameron Highlands'],
  'Kelantan': ['Kota Bharu', 'Pasir Mas', 'Tumpat', 'Bachok', 'Tanah Merah', 'Pasir Puteh', 'Kuala Krai', 'Machang', 'Jeli', 'Gua Musang'],
  'Terengganu': ['Kuala Terengganu', 'Kemaman', 'Dungun', 'Besut', 'Marang', 'Hulu Terengganu', 'Setiu', 'Kuala Nerus'],
  'Negeri Sembilan': ['Seremban', 'Jempol', 'Port Dickson', 'Tampin', 'Kuala Pilah', 'Rembau', 'Jelebu'],
  'Melaka': ['Melaka Tengah', 'Alor Gajah', 'Jasin'],
  'Sabah': ['Kota Kinabalu', 'Sandakan', 'Tawau', 'Lahad Datu', 'Keningau', 'Penampang', 'Papar', 'Kudat', 'Ranau', 'Beaufort', 'Tuaran', 'Semporna'],
  'Sarawak': ['Kuching', 'Miri', 'Sibu', 'Bintulu', 'Samarahan', 'Sri Aman', 'Betong', 'Sarikei', 'Mukah', 'Kapit', 'Limbang'],
  'Perlis': ['Perlis'],
  'Putrajaya': ['Putrajaya'],
  'Labuan': ['Labuan']
};

// DOM Elements
const stateSelect = document.getElementById('stateSelect');
const loadingIndicator = document.getElementById('loadingIndicator');
const errorBanner = document.getElementById('errorBanner');
const errorMessage = document.getElementById('errorMessage');
const dashboardContent = document.getElementById('dashboardContent');

// Marquee Elements
const marqueeContent = document.getElementById('marqueeContent');

// Current Overview Elements
const currentLocationName = document.getElementById('currentLocationName');
const currentDate = document.getElementById('currentDate');
const currentWeatherIcon = document.getElementById('currentWeatherIcon');
const currentMaxTemp = document.getElementById('currentMaxTemp');
const currentMinTemp = document.getElementById('currentMinTemp');
const currentMaxTempSub = document.getElementById('currentMaxTempSub');
const currentSummary = document.getElementById('currentSummary');
const morningForecast = document.getElementById('morningForecast');
const afternoonForecast = document.getElementById('afternoonForecast');
const nightForecast = document.getElementById('nightForecast');

// Slideshow / Carousel Elements
const carouselTrack = document.getElementById('carouselTrack');
const carouselDots = document.getElementById('carouselDots');
const prevSlideBtn = document.getElementById('prevSlideBtn');
const nextSlideBtn = document.getElementById('nextSlideBtn');

// District Elements
const districtGrid = document.getElementById('districtGrid');
const districtSubtitle = document.getElementById('districtSubtitle');

// Carousel State
let currentSlideIndex = 0;
let totalSlides = 0;
let visibleSlidesCount = 3;

/**
 * Maps Malay weather forecast phrases to weather emojis
 */
function getWeatherIcon(forecastText) {
  if (!forecastText) return '🌤️';
  const text = forecastText.toLowerCase();

  if (text.includes('ribut petir') || text.includes('petir')) {
    return '⛈️';
  } else if (text.includes('hujan lebat')) {
    return '🌧️';
  } else if (text.includes('hujan')) {
    return '🌦️';
  } else if (text.includes('berjerebu') || text.includes('jerebu')) {
    return '🌫️';
  } else if (text.includes('tiada hujan') || text.includes('cerah')) {
    return '☀️';
  } else if (text.includes('mendung') || text.includes('berawan')) {
    return '☁️';
  }
  return '⛅';
}

/**
 * Format date string (YYYY-MM-DD) to friendly format
 */
function formatDate(dateStr) {
  const options = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' };
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('en-MY', options);
}

/**
 * Get Today's local date formatted as YYYY-MM-DD
 */
function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Deduplicate API list by date & select current/latest record
 */
function processForecastData(rawList) {
  const dateMap = new Map();

  // Deduplicate by date (prefer State 'St' code when available)
  rawList.forEach(item => {
    if (!dateMap.has(item.date)) {
      dateMap.set(item.date, item);
    } else if (item.location?.location_id?.startsWith('St')) {
      dateMap.set(item.date, item);
    }
  });

  const uniqueList = Array.from(dateMap.values());
  // Sort ascending chronologically
  uniqueList.sort((a, b) => new Date(a.date) - new Date(b.date));

  const todayStr = getTodayString();
  let todayIndex = uniqueList.findIndex(item => item.date === todayStr);

  // If today's exact date is not yet published, pick the latest available record
  if (todayIndex === -1) {
    todayIndex = uniqueList.length - 1;
  }

  return {
    todayItem: uniqueList[todayIndex],
    forecastList: uniqueList,
    todayIndex: Math.max(0, todayIndex)
  };
}

/* =========================================
   1. Fetch & Build Marquee Alerts
   ========================================= */
async function fetchAndRenderMarqueeAlerts() {
  try {
    const response = await fetch(`${API_BASE_URL}/warning?limit=8`);
    if (!response.ok) return;

    const warnings = await response.json();

    if (Array.isArray(warnings) && warnings.length > 0) {
      marqueeContent.innerHTML = warnings.map(w => {
        const title = w.heading_bm || w.warning_issue?.title_bm || w.heading_en || 'Amaran Cuaca';
        const desc = w.text_bm || w.text_en || 'Sila berwaspada terhadap cuaca buruk.';
        return `<span class="marquee-item"><strong>${title}:</strong> ${desc}</span>`;
      }).join('');
    } else {
      marqueeContent.innerHTML = `<span class="marquee-item">🟢 Tiada amaran cuaca buruk aktif dikeluarkan oleh MET Malaysia pada masa ini.</span>`;
    }
  } catch (err) {
    marqueeContent.innerHTML = `<span class="marquee-item">Maklumat amaran cuaca tidak dapat dimuatkan.</span>`;
  }
}

/* =========================================
   2. Fetch State Forecast & Update Slideshow
   ========================================= */
async function fetchStateForecast(stateName) {
  showLoading(true);
  hideError();

  try {
    const encoded = encodeURIComponent(stateName);
    const url = `${API_BASE_URL}/forecast?contains=${encoded}@location__location_name`;

    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP Error ${response.status}`);

    const data = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      throw new Error(`Tiada data ramalan untuk ${stateName}.`);
    }

    // Process & select today / latest date
    const { todayItem, forecastList, todayIndex } = processForecastData(data);

    renderCurrentOverview(todayItem, stateName);
    renderCarouselSlides(forecastList, todayIndex);
    
    // Fetch district breakdown
    fetchDistrictForecasts(stateName);
  } catch (err) {
    showError(err.message);
  } finally {
    showLoading(false);
  }
}

/**
 * Render Current Day Overview
 */
function renderCurrentOverview(today, stateName) {
  if (!today) return;

  const todayStr = getTodayString();
  const isToday = today.date === todayStr;

  currentLocationName.textContent = today.location?.location_name || stateName;
  currentDate.textContent = `${formatDate(today.date)} ${isToday ? '(Hari Ini)' : '(Terkini)'}`;
  currentWeatherIcon.textContent = getWeatherIcon(today.summary_forecast);

  currentMaxTemp.textContent = today.max_temp ?? '--';
  currentMinTemp.textContent = `${today.min_temp ?? '--'}°C`;
  currentMaxTempSub.textContent = `${today.max_temp ?? '--'}°C`;

  currentSummary.textContent = `${today.summary_forecast} (${today.summary_when || 'Sepanjang hari'})`;
  morningForecast.textContent = today.morning_forecast || 'Tiada maklumat';
  afternoonForecast.textContent = today.afternoon_forecast || 'Tiada maklumat';
  nightForecast.textContent = today.night_forecast || 'Tiada maklumat';

  dashboardContent.classList.remove('hidden');
}

/**
 * Render Slideshow / Carousel
 */
function renderCarouselSlides(forecastList, defaultActiveIndex) {
  carouselTrack.innerHTML = '';
  carouselDots.innerHTML = '';
  totalSlides = forecastList.length;

  const todayStr = getTodayString();

  forecastList.forEach((item, idx) => {
    const slide = document.createElement('div');
    const isToday = item.date === todayStr;
    const isCurrentActive = idx === defaultActiveIndex;

    slide.className = `carousel-slide ${isCurrentActive ? 'active-slide' : ''}`;
    
    const dayLabel = isToday ? 'Hari Ini' : formatDate(item.date).split(',')[0];
    const subDate = item.date;

    slide.innerHTML = `
      <div class="slide-date">${dayLabel}</div>
      <div class="slide-subdate">${subDate}</div>
      <div class="slide-icon">${getWeatherIcon(item.summary_forecast)}</div>
      <div class="slide-temp">${item.max_temp ?? '--'}°C</div>
      <div class="slide-temp-sub">Min: ${item.min_temp ?? '--'}°C</div>
      <div class="slide-summary">${item.summary_forecast}</div>
    `;

    carouselTrack.appendChild(slide);

    // Create Dot
    const dot = document.createElement('div');
    dot.className = `dot ${isCurrentActive ? 'active' : ''}`;
    dot.addEventListener('click', () => moveToSlide(idx));
    carouselDots.appendChild(dot);
  });

  updateVisibleSlidesCount();
  
  // Position slideshow to start directly at today's slide
  currentSlideIndex = Math.max(0, Math.min(defaultActiveIndex, totalSlides - visibleSlidesCount));
  updateCarouselView();
}

/* =========================================
   3. Fetch & Render District Breakdown
   ========================================= */
async function fetchDistrictForecasts(stateName) {
  const districts = STATE_DISTRICTS[stateName] || [stateName];
  districtSubtitle.textContent = `Memaparkan ${districts.length} daerah utama di ${stateName}`;
  districtGrid.innerHTML = '<div class="spinner"></div>';

  try {
    const districtPromises = districts.map(async (district) => {
      try {
        const encoded = encodeURIComponent(district);
        const res = await fetch(`${API_BASE_URL}/forecast?contains=${encoded}@location__location_name`);
        if (!res.ok) return null;
        const resData = await res.json();
        
        if (!Array.isArray(resData) || resData.length === 0) return null;

        // Pick the latest/today record for each district
        const { todayItem } = processForecastData(resData);
        return todayItem;
      } catch {
        return null;
      }
    });

    const results = await Promise.all(districtPromises);
    districtGrid.innerHTML = '';

    let renderedCount = 0;
    results.forEach((item, index) => {
      if (item) {
        renderedCount++;
        const card = document.createElement('div');
        card.className = 'district-card';
        card.innerHTML = `
          <div class="district-header">
            <span class="district-name">${item.location?.location_name || districts[index]}</span>
            <span class="district-icon">${getWeatherIcon(item.summary_forecast)}</span>
          </div>
          <div class="district-temp">${item.max_temp ?? '--'}°C <small style="font-size:0.8rem;color:var(--text-secondary)">/ ${item.min_temp ?? '--'}°C</small></div>
          <p class="district-desc">${item.summary_forecast || 'Tiada maklumat'}</p>
        `;
        districtGrid.appendChild(card);
      }
    });

    if (renderedCount === 0) {
      districtGrid.innerHTML = `<p style="color:var(--text-secondary);grid-column:1/-1;">Maklumat daerah bagi negeri ini disediakan di peringkat negeri.</p>`;
    }
  } catch (e) {
    districtGrid.innerHTML = `<p style="color:var(--text-secondary)">Tidak dapat memuatkan ramalan daerah.</p>`;
  }
}

/* =========================================
   Carousel Navigation & Responsive Helpers
   ========================================= */
function updateVisibleSlidesCount() {
  const width = window.innerWidth;
  if (width < 480) {
    visibleSlidesCount = 1;
  } else if (width < 768) {
    visibleSlidesCount = 2;
  } else {
    visibleSlidesCount = 3;
  }
}

function updateCarouselView() {
  const maxIndex = Math.max(0, totalSlides - visibleSlidesCount);
  if (currentSlideIndex > maxIndex) currentSlideIndex = maxIndex;

  const slideWidthPercentage = 100 / visibleSlidesCount;
  carouselTrack.style.transform = `translateX(-${currentSlideIndex * slideWidthPercentage}%)`;

  // Update Buttons
  prevSlideBtn.disabled = currentSlideIndex === 0;
  nextSlideBtn.disabled = currentSlideIndex >= maxIndex;

  // Update Dots
  const dots = carouselDots.querySelectorAll('.dot');
  dots.forEach((d, idx) => {
    d.classList.toggle('active', idx === currentSlideIndex);
  });
}

function moveToSlide(index) {
  currentSlideIndex = index;
  updateCarouselView();
}

prevSlideBtn.addEventListener('click', () => {
  if (currentSlideIndex > 0) {
    currentSlideIndex--;
    updateCarouselView();
  }
});

nextSlideBtn.addEventListener('click', () => {
  const maxIndex = Math.max(0, totalSlides - visibleSlidesCount);
  if (currentSlideIndex < maxIndex) {
    currentSlideIndex++;
    updateCarouselView();
  }
});

window.addEventListener('resize', () => {
  updateVisibleSlidesCount();
  updateCarouselView();
});

/* =========================================
   UI State Helpers & Initializer
   ========================================= */
function showLoading(isLoading) {
  if (isLoading) {
    loadingIndicator.classList.remove('hidden');
    dashboardContent.classList.add('hidden');
  } else {
    loadingIndicator.classList.add('hidden');
  }
}

function showError(msg) {
  errorMessage.textContent = msg;
  errorBanner.classList.remove('hidden');
  dashboardContent.classList.add('hidden');
}

function hideError() {
  errorBanner.classList.add('hidden');
}

// Event Listeners
stateSelect.addEventListener('change', (e) => {
  fetchStateForecast(e.target.value);
});

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  fetchAndRenderMarqueeAlerts();
  fetchStateForecast('Kuala Lumpur');
});