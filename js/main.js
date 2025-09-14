// Months and days names
const months = {
    0: "January", 1: "February", 2: "March", 3: "April",
    4: "May", 5: "June", 6: "July", 7: "August",
    8: "September", 9: "October", 10: "November", 11: "December"
};
const days = {
    0: "Sunday", 1: "Monday", 2: "Tuesday", 3: "Wednesday",
    4: "Thursday", 5: "Friday", 6: "Saturday"
};

// DOM elements
const locationName = document.querySelector('.location h2');
const currentDate = document.querySelector('.location span.date');
const updatedTime = document.querySelector('.location span.time');

const currentTempC = document.querySelector('.current-temp .temp-c');
const currentTempF = document.querySelector('.current-temp .temp-f');
const currentIcon = document.querySelector('.current-temp img');

const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const pressure = document.getElementById("pressure");
const cloud = document.getElementById("cloud");
const uv = document.getElementById("uv");
const feelslike = document.getElementById("feelslike");

const forecastDaysRow = document.getElementById('forecastDaysRow');
const searchInput = document.getElementById('searchInput');

// Check geolocation support
if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(successCallBack, errorCallBack);
} else {
    alert('Geolocation is not supported by this browser.');
}

let lat, lon;

// Success: get coordinates
function successCallBack(position) {
    lat = position.coords.latitude;
    lon = position.coords.longitude;
    getWeather(lat, lon);
}

// Error: cannot access location
function errorCallBack(error) {
    console.log(error);
    alert("We couldn't access your location. Please enable location services.");
}

// Fetch weather data
async function getWeather(lat = null, lon = null, city = null) {
    const apiKey = "315c20244dbe444a92e162604251309";
    let query = city ? `${city}` : `${lat},${lon}`;

    try {
        const response = await fetch(`https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${query}&days=4`);
        const data = await response.json();

        if (data.error) {
            console.error("API Error:", data.error.message);
            return;
        }

        // Update UI with data
        setLocationAndDate(data);
        setTemp(data);
        setMoreDetails(data);
        setForecastDays(data);
    } catch (error) {
        console.log(error);
    }
}

// Set location name and current date/time
function setLocationAndDate(data) {
    const date = new Date(data.current.last_updated);

    let ampm = (date.getHours() >= 12) ? 'PM' : 'AM';
    let hours = date.getHours();
    let minutes = date.getMinutes();

    hours = hours % 12;
    hours = hours ? hours : 12;
    minutes = minutes < 10 ? "0" + minutes : minutes;

    locationName.textContent = `${data.location.name}`;
    currentDate.textContent = `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]}`;
    updatedTime.textContent = `Updated at ${hours}:${minutes} ${ampm}`;
}

// Set current temperature and icon
function setTemp(data) {
    currentTempC.textContent = `${data.current.temp_c}°C`;
    currentTempF.textContent = `${data.current.temp_f}°F`;
    currentIcon.src = `https:${data.current.condition.icon}`;
}

// Set more weather details
function setMoreDetails(data) {
    humidity.textContent = `${data.current.humidity} %`;
    wind.textContent = `${data.current.wind_kph} kph (${data.current.wind_dir})`;
    pressure.textContent = `${data.current.pressure_mb} mb`;
    cloud.textContent = `${data.current.cloud}%`;
    uv.textContent = `${data.current.uv}`;
    feelslike.textContent = `${data.current.feelslike_c}°C`;
}

// Set forecast for next days
function setForecastDays(data) {
    let forecastDays = data.forecast.forecastday;
    let box = ``;

    for (let i = 1; i < forecastDays.length; i++) {
        let date = new Date(forecastDays[i].date);
        box += `
            <div class="col-lg-4 col-sm-6">
                <div class="inner p-4">
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="day">${days[date.getDay()]}</span>
                        <span class="date">${date.getDate()} / ${date.getMonth() + 1}</span>
                    </div>
                    <div class="d-flex justify-content-around align-items-center py-4">
                        <img src="https:${forecastDays[i].day.condition.icon}" alt="${forecastDays[i].day.condition.text}">
                        <div class="d-flex flex-column align-items-center">
                            <span class="max-temp d-block">${forecastDays[i].day.maxtemp_c}°C</span>
                            <span class="min-temp">${forecastDays[i].day.mintemp_c}°C</span>
                        </div>
                    </div>
                    <span class="d-block text-center status">${forecastDays[i].day.condition.text}</span>
                </div>
            </div>
        `;
    }
    forecastDaysRow.innerHTML = box;
}

// Search city weather
searchInput.addEventListener('input', function () {
    if (searchInput.value != "") {
        getWeather(null, null, searchInput.value);
    } else {
        getWeather(lat, lon);
    }
});
