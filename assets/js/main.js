// Select  Elements
const cityInput = document.querySelector(".city_input");
const searchBtn = document.querySelector(".search_btn");
const weatherInfo = document.querySelector(".weather__info");
const searchCity = document.querySelector(".search__city");
const notFound = document.querySelector(".not_found");

const countryname = document.querySelector(".country");
const temperature = document.querySelector(".temp_deg");
const condition = document.querySelector(".condition");
const Humidity_value = document.querySelector(".Humidity_value");
const wind_speed_value = document.querySelector(".wind_speed_value");
const summery_img = document.querySelector(".summery_img");
const currnt_data = document.querySelector(".currnt_data");
const forecastContainer = document.querySelector(".forecast_items_container");

console.log(
  countryname,
  temperature,
  condition,
  Humidity_value,
  wind_speed_value,
  summery_img,
  currnt_data,
);
// API Key
const apiKey = "938e176f607f66b886ee77fa17cd4612";


// Event 
searchBtn.addEventListener("click", () => {
  const cityName = cityInput.value.trim();
  if (cityName !== "") {
    updateWeatherInfo(cityInput.value);
    cityInput.value = "";
    cityInput.blur();
  }
});

cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && cityInput.value.trim() !== "") {
    updateWeatherInfo(cityInput.value);
    cityInput.value = "";
    cityInput.blur();
  }
});

// Fetch Weather Data
async function getFetchData(endpoint, city) {
  const apiUrl = `https://api.openweathermap.org/data/2.5/${endpoint}?q=${city}&units=metric&lang=ar&appid=${apiKey}&units=metric`;
  const data = await fetch(apiUrl);
  return data.json();
}
// Update Current Weather

async function updateWeatherInfo(city) {
  const weatherData = await getFetchData("weather", city);
  console.log(weatherData);
  // if City Not Found
  if (weatherData.cod != 200) {
    showDisplaySection(notFound);
    return;
  }

  const {
    name: country,
    main: { temp, humidity },
    weather: [{ id, main }],
    wind: { speed },
  } = weatherData;

  // Update  Elements
  countryname.textContent = country;
  temperature.firstChild.textContent = Math.round(temp);
  Humidity_value.textContent = `${humidity}%`;
  wind_speed_value.textContent = `${speed} M/S`;
  summery_img.src = `assets/weather/${getWeatherIcon(id)}`;
  condition.textContent = main;

  
  currnt_data.textContent = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  await updateForecastInfo(city);

  showDisplaySection(weatherInfo);
}

// Update days

async function updateForecastInfo(city) {
  const forecastData = await getFetchData("forecast", city);

  const today = new Date().toISOString().split("T")[0]; // 
  const targetDays = 4; 
  let daysCount = 0;
  const usedDays = new Set();

  forecastContainer.innerHTML = "";

  forecastData.list.forEach((forecast) => {
    const [forecastDate, forecastTime] = forecast.dt_txt.split(" ");

    if (
      forecastTime === "12:00:00" &&   
      forecastDate !== today &&        
      !usedDays.has(forecastDate) &&   
      daysCount < targetDays          
    ) {
      usedDays.add(forecastDate);
      updateForecastItems(forecast);
      daysCount++;
    }
  });
}
// Create Forecast Item

function updateForecastItems(forecast) {
  console.log(forecast);
  const {
    dt_txt: data,
    weather: [{ id }],
    main: { temp },
  } = forecast;

  const dateObj = new Date(data).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
  });

  const forecastItem = `<div class="forecast_item">
<h5 class="forecast_item_data">
  ${dateObj} 
</h5>
 <img src="assets/weather/${getWeatherIcon(id)}" alt="" class="forecast_img">
 <h4 class="temp_deg">${Math.round(temp)} <i class="ri-celsius-line"></i></h4>
 </div>`;

  forecastContainer.insertAdjacentHTML("beforeend", forecastItem);
}

// Weather Icons 
function getWeatherIcon(id) {
  if (id <= 232) {
    return "thunderstorm.svg";
  }
  if (id <= 321) {
    return "drizzle.svg";
  }
  if (id <= 531) {
    return "rain.svg";
  }
  if (id <= 622) {
    return "snow.svg";
  }
  if (id <= 781) {
    return "atmosphere.svg";
  }
  if (id <= 800) {
    return "clear.svg";
  } else return "clouds.svg";
}

// Display or Hide Sections
function showDisplaySection(section) {
  [weatherInfo, notFound, searchCity].forEach(
    (section) => (section.style.display = "none"),
  );
  section.style.display = "flex";
}
