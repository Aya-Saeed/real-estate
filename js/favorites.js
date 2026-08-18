import { getFavorites, saveFavorites } from './utils.js';

const favoritesContainer = document.querySelector('#favorites');

const template = document.querySelector('#property-template');

function renderFavorites() {

    if (!favoritesContainer || !template) return;

    favoritesContainer.innerHTML = '';

    const favoritesArray = getFavorites();

    if (favoritesArray.length === 0) {

        favoritesContainer.innerHTML = `
            <div class="col-12">

                <div class="empty-favorites text-center">

                    <div class="empty-icon">
                        ♡
                    </div>

                    <h3>
                        No Favorites Yet
                    </h3>

                    <p>
                        You haven't saved any properties yet.
                        Start exploring and save the ones you love.
                    </p>

                    <a href="index.html" class="details-btn">
                        Explore Properties
                    </a>

                </div>

            </div>
        `;

        return;
    }

    favoritesArray.forEach(property => {

        const card = template.content.cloneNode(true);

        const cardElement = card.querySelector('.col-12');

        const detailsBtn = card.querySelector('.details-btn');

        const favoriteBtn = card.querySelector('.favorite-btn');

        detailsBtn.href = `details.html?id=${property.id}`;

        card.querySelector('.property-title').textContent = property.title;

        card.querySelector('.property-type').textContent = property.type;

        card.querySelector('.property-price').textContent = `$${property.price.toLocaleString()}`;

        card.querySelector('.property-location').textContent = `📍 ${property.location}`;

        card.querySelector('.property-bedrooms').textContent = `🛏 ${property.bedrooms} beds`;

        card.querySelector('.property-bathrooms').textContent = `🛁 ${property.bathrooms} baths`;

        card.querySelector('.property-area').textContent = `📐 ${property.area} m²`;

        card.querySelector('.property-image').src = property.image;

        card.querySelector('.property-image').alt = property.title;

        favoriteBtn.classList.add('active');

        favoriteBtn.addEventListener('click', () => {

            const favorites = getFavorites();

            const index =
                favorites.findIndex(p => p.id === property.id);

            if (index !== -1) {

                favorites.splice(index, 1);

                saveFavorites(favorites);

                cardElement.remove();

                if (favorites.length === 0) {
                    renderFavorites();
                }

            }

        });

        favoritesContainer.appendChild(card);

    });

}

renderFavorites();

window.addEventListener('pageshow', () => {

    renderFavorites();

});