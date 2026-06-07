let apiKey = 'c190b9756e76dfdcf87060ac0f1f3388'
let button = document.getElementById('searchBtn')
let input = document.getElementById('cityInput')
let card = document.getElementById('weatherCard')
let loader = document.getElementById('loader')
let errorMsg = document.getElementById('errorMsg')

function geoURL(city) {
    return `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=5&appid=${apiKey}`
}

function weatherURL(lat, lon) {
    return `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}`
}

function toCelsius(k) {
    return Math.round(k - 273.15) + '°C'
}

function toTime(unix, offset) {
    let date = new Date((unix + offset) * 1000)
    return date.toUTCString().match(/\d{2}:\d{2}/)[0]
}

function getWindDirection(deg) {
    let dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
    return dirs[Math.round(deg / 45) % 8]
}

function getWeatherEmoji(id) {
    if (id >= 200 && id < 300) return '⛈️'
    if (id >= 300 && id < 400) return '🌦️'
    if (id >= 500 && id < 600) return '🌧️'
    if (id >= 600 && id < 700) return '❄️'
    if (id >= 700 && id < 800) return '🌫️'
    if (id === 800) return '☀️'
    if (id === 801) return '🌤️'
    if (id === 802) return '⛅'
    if (id >= 803) return '☁️'
    return '🌈'
}

button.addEventListener('click', function() {
    let city = input.value.trim()

    if (!city) {
        errorMsg.textContent = 'Please enter a city name.'
        return
    }

    errorMsg.textContent = ''
    loader.classList.remove('hidden')
    card.classList.add('hidden')

    axios.get(geoURL(city))
        .then(function(res) {
            if (res.data.length === 0) {
                throw new Error('City not found. Please check the spelling and try again.')
            }
            let lat = res.data[0].lat
            let lon = res.data[0].lon
            return axios.get(weatherURL(lat, lon))
        })
        .then(function(res) {
            let data = res.data

            document.getElementById('cityName').textContent = data.name
            document.getElementById('countryName').textContent = data.sys.country
            document.getElementById('mainTemp').textContent = toCelsius(data.main.temp)
            document.getElementById('weatherDesc').textContent = data.weather[0].description
            document.getElementById('weatherIcon').textContent = getWeatherEmoji(data.weather[0].id)

            document.getElementById('feelsLike').textContent = toCelsius(data.main.feels_like)
            document.getElementById('highLow').textContent = toCelsius(data.main.temp_max) + ' / ' + toCelsius(data.main.temp_min)
            document.getElementById('humidity').textContent = data.main.humidity + '%'
            document.getElementById('windSpeed').textContent = Math.round(data.wind.speed * 3.6) + ' km/h'
            document.getElementById('clouds').textContent = data.clouds.all + '%'
            document.getElementById('visibility').textContent = (data.visibility / 1000).toFixed(1) + ' km'
            document.getElementById('pressure').textContent = data.main.pressure + ' hPa'
            document.getElementById('sunrise').textContent = toTime(data.sys.sunrise, data.timezone)
            document.getElementById('sunset').textContent = toTime(data.sys.sunset, data.timezone)

            let windDeg = data.wind.deg || 0
            document.getElementById('windArrow').style.transform = 'rotate(' + windDeg + 'deg)'
            document.getElementById('windDeg').textContent = windDeg + '° ' + getWindDirection(windDeg)

            loader.classList.add('hidden')
            card.classList.remove('hidden')
        })
        .catch(function(err) {
            loader.classList.add('hidden')
            if (err.message.includes('City not found')) {
                errorMsg.textContent = err.message
            } else {
                errorMsg.textContent = 'Something went wrong. Please try again.'
            }
            console.log(err)
        })
})

input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        button.click()
    }
})