(function(){
  const API_KEY = 'YOUR_API_KEY_HERE'; // <-- Replace with your OpenWeatherMap API key
  const searchBtn = document.getElementById('searchBtn');
  const cityInput = document.getElementById('cityInput');
  const card = document.getElementById('card');
  const cityName = document.getElementById('cityName');
  const description = document.getElementById('description');
  // image/icon removed — no DOM element for weather icon
  const tempEl = document.getElementById('temp');
  const humidityEl = document.getElementById('humidity');
  const windEl = document.getElementById('wind');
  const errorEl = document.getElementById('error');

  async function fetchWeather(q){
    errorEl.textContent='';
    card.classList.add('hidden');
    // If API key is set, use OpenWeatherMap. Otherwise fall back to Open-Meteo (no key required).
    if(API_KEY && API_KEY !== 'YOUR_API_KEY_HERE'){
      try{
        const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(q)}&appid=${API_KEY}&units=metric`);
        if(!res.ok){ if(res.status===404) throw new Error('City not found'); else throw new Error('Network error') }
        const data = await res.json();
        renderWeatherOpenWeather(data);
      }catch(err){ errorEl.textContent = err.message }
    }else{
      // Fallback: use Open-Meteo geocoding + current weather (no API key)
      try{
        errorEl.textContent = 'No OpenWeatherMap API key found — using Open-Meteo fallback.';
        await fetchOpenMeteo(q);
      }catch(err){ errorEl.textContent = err.message }
    }
  }

  // OpenWeatherMap renderer (original behavior)
  function renderWeatherOpenWeather(d){
    cityName.textContent = `${d.name}, ${d.sys?.country || ''}`;
    description.textContent = d.weather?.[0]?.description || '';
    tempEl.textContent = Math.round(d.main.temp);
    humidityEl.textContent = d.main.humidity;
    windEl.textContent = d.wind.speed;
    card.classList.remove('hidden');
  }

  // Open-Meteo fallback: geocode city name then request current weather
  async function fetchOpenMeteo(q){
    // Geocoding - open, no key
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1`);
    if(!geoRes.ok) throw new Error('Geocoding failed');
    const geo = await geoRes.json();
    if(!geo.results || geo.results.length===0) throw new Error('City not found (geocoding)');
    const loc = geo.results[0];
    const lat = loc.latitude; const lon = loc.longitude;
    const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`);
    if(!weatherRes.ok) throw new Error('Weather fetch failed');
    const w = await weatherRes.json();
    renderWeatherOpenMeteo(loc, w.current_weather);
  }

  function weatherCodeToDesc(code){
    const map = {
      0: 'Clear sky',
      1: 'Mainly clear',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Fog', 48: 'Depositing rime fog',
      51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
      61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
      71: 'Slight snow', 73: 'Moderate snow', 75: 'Heavy snow',
      80: 'Slight rain showers', 81: 'Moderate rain showers', 82: 'Violent rain showers',
      95: 'Thunderstorm'
    };
    return map[code] || 'Current weather';
  }

  function renderWeatherOpenMeteo(loc, current){
    cityName.textContent = `${loc.name}, ${loc.country}`;
    description.textContent = weatherCodeToDesc(current.weathercode);
    tempEl.textContent = Math.round(current.temperature);
    humidityEl.textContent = '—';
    windEl.textContent = current.windspeed;
    card.classList.remove('hidden');
  }

  function renderWeather(d){
    cityName.textContent = `${d.name}, ${d.sys?.country || ''}`;
    description.textContent = d.weather?.[0]?.description || '';
    tempEl.textContent = Math.round(d.main.temp);
    humidityEl.textContent = d.main.humidity;
    windEl.textContent = d.wind.speed;
    const iconCode = d.weather?.[0]?.icon;
    if(iconCode) icon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    card.classList.remove('hidden');
  }

  searchBtn.addEventListener('click', ()=>{
    const q = cityInput.value.trim();
    if(!q){ errorEl.textContent='Please enter a city name'; return }
    fetchWeather(q);
  });

  cityInput.addEventListener('keypress', e=>{ if(e.key==='Enter'){ e.preventDefault(); searchBtn.click(); } });

  // Optional: try a default city if desired
  // fetchWeather('New York');
})();
