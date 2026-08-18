import { getFavorites, saveFavorites } from "./utils.js";

const params = new URLSearchParams(window.location.search);

const propertyId = Number(params.get("id"));

const propertyDetails = document.getElementById("propertyDetails");

const similarProperties = document.querySelector("#similarProperties");

if (!propertyId) {
    window.location.href = "index.html";
} else {
    loadProperty();
}

async function loadProperty() {
    try {
        const response = await fetch("./data/properties.json");

        if (!response.ok) {
            throw new Error("Failed to load properties");
        }

        const propertiesData = await response.json();

        const property = propertiesData.find(
            (property) => property.id === propertyId,
        );

        if (!property) {
            showPropertyNotFound();

            return;
        }

        renderProperty(property);

        renderSimilarProperties(property, propertiesData);
    } catch (error) {
        console.log(error);

        showPropertyNotFound();
    }
}

function renderProperty(property) {
    if (!propertyDetails) return;

    const favoriteBtn = document.querySelector(".details-favorite");

    const favorites = getFavorites();

    if (favoriteBtn) {

        updateFavoriteButton(favoriteBtn, property.id, favorites);

        favoriteBtn.addEventListener("click", () => {
            const favorites = getFavorites();

            const index = favorites.findIndex((p) => p.id === property.id);

            if (index !== -1) {
                favorites.splice(index, 1);
            } else {
                favorites.push(property);
            }

            saveFavorites(favorites);

            updateFavoriteButton(favoriteBtn, property.id, favorites);
        });
    }

    propertyDetails.querySelector(".details-title").textContent = property.title;

    propertyDetails.querySelector(".property-type").textContent = property.type;

    propertyDetails.querySelector(".property-location").textContent = `📍 ${property.location}`;

    propertyDetails.querySelector(".details-price").textContent = `$${property.price.toLocaleString()}`;

    propertyDetails.querySelector(".property-bedrooms").textContent = `🛏 ${property.bedrooms} Beds`;

    propertyDetails.querySelector(".property-bathrooms").textContent = `🛁 ${property.bathrooms} Baths`;

    propertyDetails.querySelector(".property-area").textContent = `📐 ${property.area} m²`;

    const image = propertyDetails.querySelector(".details-image");

    image.src = property.image;
    image.alt = property.title;
}

function updateFavoriteButton(button, propertyId, favorites) {
    const isFavorite = favorites.some((property) => property.id === propertyId);

    button.classList.toggle("active", isFavorite);

    button.textContent = isFavorite
        ? "♥ Remove from Favorites"
        : "♡ Add to Favorites";
}

function showPropertyNotFound() {
    if (!propertyDetails) return;

    propertyDetails.innerHTML = `
        <div class="property-not-found text-center">

            <div class="empty-icon">
                !
            </div>

            <h1>
                Property Not Found
            </h1>

            <p>
                The property you're looking for doesn't exist
                or may have been removed.
            </p>

            <a href="index.html" class="details-btn">
                Back to Properties
            </a>

        </div>
    `;
}

function renderSimilarProperties(property, propertyData) {
    if (!similarProperties) return;

    const similar = propertyData
        .filter((item) => item.id !== property.id && item.type === property.type)
        .slice(0, 3);

    if (similar.length === 0) {
        similarProperties.parentElement.remove();

        return;
    }

    const template = document.querySelector("#property-template");

    if (!template) return;

    similar.forEach((item) => {
        const card = template.content.cloneNode(true);

        card.querySelector(".property-price").textContent = `$${item.price.toLocaleString()}`;

        card.querySelector(".property-title").textContent = item.title;

        card.querySelector(".property-type").textContent = item.type;

        card.querySelector(".property-location").textContent = `📍 ${item.location}`;

        card.querySelector(".property-bedrooms").textContent = `🛏 ${item.bedrooms} Beds`;

        card.querySelector(".property-bathrooms").textContent = `🛁 ${item.bathrooms} Baths`;

        card.querySelector(".property-area").textContent = `📐 ${item.area} m²`;

        const image = card.querySelector(".property-image");

        image.src = item.image;

        image.alt = item.title;

        card.querySelector(".details-btn").href = `details.html?id=${item.id}`;

        const favoriteBtn = card.querySelector(".favorite-btn");

        favoriteBtn.remove();

        similarProperties.appendChild(card);
    });
}

window.addEventListener("pageshow", () => {
    const favorites = getFavorites();

    const favoriteBtn = document.querySelector(".details-favorite");

    if (favoriteBtn) {
        updateFavoriteButton(favoriteBtn, propertyId, favorites);
    }
});
