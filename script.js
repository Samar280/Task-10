
// الإعدادات 
const API_KEY = "YOUR_API_KEY_HERE";
const BASE_URL = "https://api.openweathermap.org/data/2.5";
const USE_MOCK_DATA = true;

// عناصر الصفحة 
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const errorMessage = document.getElementById("errorMessage");
const loading = document.getElementById("loading");
const weatherCard = document.getElementById("weatherCard");
const forecastSection = document.getElementById("forecastSection");
const forecastRow = document.getElementById("forecastRow");
const recentList = document.getElementById("recentList");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const weatherIcon = document.getElementById("weatherIcon");
const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const pressure = document.getElementById("pressure");

// البيانات التجريبية 
const mockWeatherData = {
    "london": {
        name: "London", main: { temp: 15, feels_like: 13, humidity: 72, pressure: 1015 },
        weather: [{ description: "غيوم كثيفة", icon: "04d" }],
        wind: { speed: 5.1 }
    },
    "gaza": {
        name: "Gaza", main: { temp: 28, feels_like: 30, humidity: 65, pressure: 1010 },
        weather: [{ description: "سماء صافية", icon: "01d" }],
        wind: { speed: 3.2 }
    },
    "tokyo": {
        name: "Tokyo", main: { temp: 22, feels_like: 21, humidity: 55, pressure: 1018 },
        weather: [{ description: "غيوم قليلة", icon: "02d" }],
        wind: { speed: 4.0 }
    },
    "paris": {
        name: "Paris", main: { temp: 18, feels_like: 17, humidity: 60, pressure: 1020 },
        weather: [{ description: "مطر خفيف", icon: "10d" }],
        wind: { speed: 6.5 }
    },
    "new york": {
        name: "New York", main: { temp: 20, feels_like: 19, humidity: 58, pressure: 1012 },
        weather: [{ description: "غائم جزئياً", icon: "03d" }],
        wind: { speed: 7.2 }
    }
};

const mockForecastData = [
    { day: "الاثنين", temp: 22, low: 15, icon: "01d" },
    { day: "الثلاثاء", temp: 20, low: 14, icon: "02d" },
    { day: "الأربعاء", temp: 18, low: 12, icon: "10d" },
    { day: "الخميس", temp: 24, low: 16, icon: "01d" },
    { day: "الجمعة", temp: 21, low: 13, icon: "03d" }
];

//  جلب الطقس 
async function getWeather(city) {
    if (USE_MOCK_DATA) {
        const data = mockWeatherData[city.toLowerCase()];
        if (!data) {
            throw new Error("لم يتم العثور على المدينة");
        }
        await new Promise(r => setTimeout(r, 800));
        return data;
    }

    const url = `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=ar`;
    const response = await fetch(url);

    if (response.status === 404) {
        throw new Error("لم يتم العثور على المدينة");
    }
    if (!response.ok) {
        throw new Error("فشل جلب بيانات الطقس");
    }
    return await response.json();
}

//  عرض الطقس 
function displayWeather(data) {
    const icon = data.weather[0].icon;

    cityName.textContent = data.name;
    temperature.textContent = Math.round(data.main.temp);
    description.textContent = data.weather[0].description;
    weatherIcon.src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
    weatherIcon.alt = data.weather[0].description;
    feelsLike.textContent = Math.round(data.main.feels_like) + "°C";
    humidity.textContent = data.main.humidity + "%";
    windSpeed.textContent = data.wind.speed + " م/ث";
    pressure.textContent = data.main.pressure + " hPa";

    weatherCard.style.display = "block";
}

//  توقعات الأيام الخمسة 
async function displayForecast(city) {
    let days;

    if (USE_MOCK_DATA) {
        days = mockForecastData;
    } else {
        const url = `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("فشل جلب التوقعات");
        }
        const json = await response.json();

        // البيانات كل 3 ساعات: نجمعها حسب اليوم
        const byDate = {};
        json.list.forEach(item => {
            const date = item.dt_txt.split(" ")[0];
            if (!byDate[date]) byDate[date] = [];
            byDate[date].push(item);
        });

        days = Object.keys(byDate).slice(0, 5).map(date => {
            const items = byDate[date];
            const noon = items.find(i => i.dt_txt.includes("12:00:00")) || items[0];
            return {
                day: new Date(date).toLocaleDateString("ar", { weekday: "long" }),
                temp: Math.round(Math.max(...items.map(i => i.main.temp_max))),
                low: Math.round(Math.min(...items.map(i => i.main.temp_min))),
                icon: noon.weather[0].icon
            };
        });
    }

    forecastRow.innerHTML = days.map(d => `
        <div class="forecast-item">
            <div class="day">${d.day}</div>
            <img class="forecast-icon" src="https://openweathermap.org/img/wn/${d.icon}@2x.png" alt="">
            <div class="forecast-temp">${d.temp}°</div>
            <div class="forecast-low">${d.low}°</div>
        </div>
    `).join("");

    forecastSection.style.display = "block";
}

// البحث ومعالجة الأخطاء 
async function searchWeather() {
    const city = cityInput.value.trim();

    if (city === "") {
        showError("من فضلك اكتب اسم المدينة");
        return;
    }

    showLoading();

    try {
        const data = await getWeather(city);
        displayWeather(data);
        await displayForecast(city);
        saveSearch(city);
        loadRecentSearches();
    } catch (error) {
        showError(error.message);
    } finally {
        hideLoading();
    }
}

searchBtn.addEventListener("click", searchWeather);
cityInput.addEventListener("keydown", function(e) {
    if (e.key === "Enter") searchWeather();
});

//  عمليات البحث الأخيرة (localStorage) 
function getSavedSearches() {
    try {
        return JSON.parse(localStorage.getItem("recentSearches")) || [];
    } catch (e) {
        return [];
    }
}

function saveSearch(city) {
    let searches = getSavedSearches();

    searches = searches.filter(c => c.toLowerCase() !== city.toLowerCase());
    searches.unshift(city);
    searches = searches.slice(0, 8);

    try {
        localStorage.setItem("recentSearches", JSON.stringify(searches));
    } 
    catch (e) {
        // التخزين غير متاح
    }
}

function loadRecentSearches() {
    const searches = getSavedSearches();
    const recentSection = document.getElementById("recentSection");

    if (searches.length === 0) {
        recentSection.style.display = "none";
        recentList.innerHTML = "";
        return;
    }

    recentSection.style.display = "block";
    recentList.innerHTML = "";

    searches.forEach(city => {
        const btn = document.createElement("button");
        btn.className = "recent-item";
        btn.textContent = city;
        btn.addEventListener("click", function() {
            cityInput.value = city;
            searchWeather();
        });
        recentList.appendChild(btn);
    });
}

// التحميل والأخطاء 
function showLoading() {
    loading.style.display = "block";
    weatherCard.style.display = "none";
    forecastSection.style.display = "none";
    errorMessage.style.display = "none";
}

function hideLoading() {
    loading.style.display = "none";
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = "block";
}

// التهيئة 
loadRecentSearches();