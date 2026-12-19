
apiKey = process.env.API_KEY;

async function getLocationData(location) {

    const apiUrl = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${location}?key=${apiKey}&unitGroup=metric`;

    try{    
        // fetch data from weather api
        const response = await fetch(apiUrl);
        const locationData = await response.json();
        // fetch data from nominatim api to get the address (weather api does not have many details about address)
        const nominatim = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${locationData.latitude}&lon=${locationData.longitude}&addressdetails=1&elements=tempmax,tempmin$zoom=13`)
        const nominatimnData = await nominatim.json();
        return processData(locationData, nominatimnData);
        // return locationData;
    } catch (error) {
        console.error(error)
    }
}

function processAddress(address) {
    return `${address.town ? `${address.town}` : ''}${address.city ? `${address.city}` : ''}${address.county ? `, ${address.county}` : ''}, ${address.country}`;
}

function processData(weatherData, addressData) {    
    console.log(weatherData, addressData);

    const requiredData = {};
    // requiredData.address = processAddress(addressData.address);
    requiredData.address = weatherData.resolvedAddress;
    requiredData.conditions = weatherData.days[0].conditions;
    requiredData.sunrise = weatherData.days[0].sunrise;
    requiredData.sunset = weatherData.days[0].sunset;
    requiredData.precipType = weatherData.days[0].preciptype; 
    requiredData.precipProb = `${weatherData.days[0].precipprob}%`;
    requiredData.temp = weatherData.days[0].temp;
    requiredData.tempMax = weatherData.days[0].tempmax;
    requiredData.tempMin = weatherData.days[0].tempmin;
    requiredData.feelsLike = weatherData.days[0].feelslike;
    requiredData.icon = weatherData.days[0].icon;
    requiredData.lastUpdate = weatherData.currentConditions.datetime;
    requiredData.humidity = weatherData.days[0].humidity;
    console.log(requiredData)

    return requiredData;
}


const searchInput = document.getElementById('search-input');
const searchButton = document.getElementById('search-button');
const displayContainer = document.getElementById('display-weather-container');


async function searchLocation() {
    const searchTerm = searchInput.value;
    if(!searchTerm) {
        return;
    }
    let locationData = await getLocationData(searchTerm);
    console.log(locationData)
    displayLocationData(locationData);
}

searchButton.addEventListener('click', searchLocation);
searchInput.addEventListener('keyup', (event) => {
    event.preventDefault();
    if(event.code === 'Enter') {
        searchLocation();
    }
})


function displayLocationData(data) {

    let addressInfo = createAddressInfoSection(data);
    let temperatureInfo = createTemperatureSection(data);
    let otherInfo = createOtherInfoSection(data);


    displayContainer.appendChild(addressInfo);
    displayContainer.appendChild(temperatureInfo);
    displayContainer.appendChild(otherInfo);

}


function createAddressInfoSection(data) {

    let div = document.createElement('div');
    div.classList.add('address-info');

    let title = document.createElement('h3');
    title.textContent = data.address;
    let conditions = document.createElement('p');
    conditions.textContent = data.conditions;

    div.appendChild(title);
    div.appendChild(conditions);

    return div;
}

function createTemperatureSection(data) {

    let div = document.createElement('div');
    div.classList.add('temperature');

    let actualTemp = document.createElement('p');
    actualTemp.textContent = data.temp;
    let minTemp = document.createElement('p');
    minTemp.textContent = data.tempMin;
    let maxTemp = document.createElement('p');
    maxTemp.textContent = data.tempMax;

    div.appendChild(actualTemp);
    div.appendChild(minTemp);
    div.appendChild(maxTemp);

    return div;
}

function createOtherInfoSection(data) {

    let div = document.createElement('div');
    div.classList.add('other-info');
    
    let humidity = document.createElement('p');
    humidity.textContent = data.humidity;
    let rainProb = document.createElement('p');
    rainProb.textContent = data.precipProb;
    let sunrise = document.createElement('p');
    sunrise.textContent = data.sunrise;
    let sunset = document.createElement('p');
    sunset.textContent = data.sunset;

    div.appendChild(humidity);
    div.appendChild(rainProb);
    div.appendChild(sunrise);
    div.appendChild(sunset);

    return div;

}