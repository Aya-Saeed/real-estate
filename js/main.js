import { getFavorites, saveFavorites } from './utils.js'

const template = document.querySelector('#property-template');
const properties = document.querySelector('#properties');

const searchInput = document.getElementById('searchInput');
const propertyType = document.getElementById('propertyType')
const priceRange = document.getElementById('priceRange')
const resetFilters = document.getElementById('resetFilters')

const loader = document.querySelector('#loader');

let propertiesData = []

async function loadProperties() {

    try {

        const response = await fetch('./data/properties.json')
        propertiesData = await response.json();

        if (loader) {

            loader.remove();

        }

        function isHomePage() {
            return window.location.pathname.endsWith('index.html') ||
                window.location.pathname.endsWith('/');
        }

        renderProperties(
            isHomePage()
                ? propertiesData.slice(0, 6)
                : propertiesData
        );



    } catch (error) {

        if (loader) {

            loader.innerHTML = `
        <p class="text-danger">
            Unable to load properties. Please try again.
        </p>
    `;

        }

    }


}

function renderProperties(data) {

    if (!properties || !template) return;

    properties.innerHTML = ''

    if (data.length === 0) {

        properties.innerHTML =
            `<div class="col-12">
                <div class="text-center py-5">
                    <h3>No properties found</h3>
                    <p>Try searching with a different keyword.</p>
                </div>
            </div>`;
        return;

    }

    const favorites = getFavorites();

    data.forEach(property => {

        const card = template.content.cloneNode(true);
        const detailsBtn = card.querySelector('.details-btn');

        card.querySelector('.property-title').textContent = property.title;

        card.querySelector('.property-type').textContent = property.type

        card.querySelector('.property-price').textContent = `$${property.price.toLocaleString()}`;

        card.querySelector('.property-location').textContent = `📍 ${property.location}`

        card.querySelector('.property-bedrooms').textContent = `🛏 ${property.bedrooms} beds`

        card.querySelector('.property-bathrooms').textContent = `🛁 ${property.bathrooms} baths`

        card.querySelector('.property-area').textContent = ` 📐 ${property.area} m²`

        card.querySelector('.property-image').src = property.image;

        card.querySelector('.property-image').alt = property.title;

        detailsBtn.href = `details.html?id=${property.id}`

        const favoriteBtn = card.querySelector('.favorite-btn');
        favoriteBtn.dataset.id = property.id;

        if (favorites.some(p => p.id === property.id)) {

            favoriteBtn.classList.add('active');

        }

        favoriteBtn.addEventListener('click', () => {

            const favorites = getFavorites();

            if (favorites.some(p => p.id === property.id)) {

                const index = favorites.findIndex(p => p.id === property.id)

                favorites.splice(index, 1)

                favoriteBtn.classList.remove('active')

            } else {

                favorites.push(property)
                favoriteBtn.classList.add('active');

            }

            saveFavorites(favorites)

        })

        properties.appendChild(card);

    })
}

//------------ search ------------ 

let debounceTimer;

if (searchInput) {

    searchInput.addEventListener('input', () => {

        clearTimeout(debounceTimer);

        debounceTimer = setTimeout(() => {

            applyFilters();

        }, 300)
    })

}

const searchForm = document.querySelector('.search-form');

if (searchForm) {

    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
    });

}

//------------ select type ------------ 

if (propertyType) {

    propertyType.addEventListener('change', () => {

        applyFilters();

    })

}

if (priceRange) {

    priceRange.addEventListener('change', () => {

        applyFilters()

    })

}

if (resetFilters) {

    resetFilters.addEventListener('click', () => {

        if (!searchInput || !propertyType || !priceRange) return;

        searchInput.value = '';
        propertyType.value = 'all';
        priceRange.value = 'all';

        renderDefaultProperties();

    })

}

function applyFilters() {

    if (!searchInput || !propertyType || !priceRange) return;

    const searchValue = searchInput.value.toLowerCase().trim();
    const selectedType = propertyType.value;
    const selectedPrice = priceRange.value;

    const filteredProperties = propertiesData.filter(property => {

        const matchesSearch =
            property.title.toLowerCase().includes(searchValue) ||
            property.location.toLowerCase().includes(searchValue) ||
            property.type.toLowerCase().includes(searchValue);

        const matchesType =
            selectedType === 'all' ||
            property.type === selectedType;

        const matchesPrice =
            checkPriceRange(property.price, selectedPrice);

        return matchesSearch && matchesType && matchesPrice;
    });
    const isHomePage = window.location.pathname.endsWith('index.html') ||
        window.location.pathname.endsWith('/')

    if (isHomePage) {

        renderProperties(filteredProperties.slice(0, 6));

    } else {

        renderProperties(filteredProperties)
    }
}

function checkPriceRange(propertyPrice, range) {

    if (range === 'all') {

        return true;

    }

    if (range === '550000+') {

        return propertyPrice >= 550000;

    }
    const [min, max] = range.split('-').map(Number);
    return propertyPrice >= min && propertyPrice <= max

}

function renderDefaultProperties() {

    const isHomePage =
        window.location.pathname.endsWith('index.html') ||
        window.location.pathname.endsWith('/');

    renderProperties(
        isHomePage
            ? propertiesData.slice(0, 6)
            : propertiesData
    );

}

loadProperties()

window.addEventListener('pageshow', () => {

    const favorites = getFavorites();

    document.querySelectorAll('.favorite-btn').forEach(button => {

        const id = Number(button.dataset.id);

        const isFavorite =
            favorites.some(property => property.id === id);

        button.classList.toggle('active', isFavorite);

    });

});