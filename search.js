const fallbackDishes = [
  { name: 'Egg noodles', restaurant: 'Catina de Naples', link: 'Catina de Naples.html', price: 50, rating: 4.3, image_path: 'Canteen/Catina de Naples/Egg Noodles.jpeg' },
  { name: 'Egg pasta', restaurant: 'Catina de Naples', link: 'Catina de Naples.html', price: 50, rating: 4.9, image_path: 'Canteen/Catina de Naples/Egg Pasta.jpeg' },
  { name: 'French Fries', restaurant: 'Catina de Naples', link: 'Catina de Naples.html', price: 50, rating: 4.8, image_path: 'Canteen/Catina de Naples/French Fries.jpeg' },
  { name: 'Peri Peri fries', restaurant: 'Catina de Naples', link: 'Catina de Naples.html', price: 60, rating: 4.4, image_path: 'Canteen/Catina de Naples/Peri Peri Fries.jpeg' },
  { name: 'Veg Noodle', restaurant: 'Catina de Naples', link: 'Catina de Naples.html', price: 50, rating: 4.2, image_path: 'Canteen/Catina de Naples/Veg Noodles.jpeg' },
  { name: 'Veg pasta', restaurant: 'Catina de Naples', link: 'Catina de Naples.html', price: 35, rating: 4.1, image_path: 'Canteen/Catina de Naples/Veg Pasta.jpeg' },
  { name: 'Chappati', restaurant: 'Aaharam indian deli', link: 'Aaharam indian deli.html', price: 50, rating: 4.8, image_path: 'Canteen/Aharam indian deli/Chapati.jpeg' },
  { name: 'Idly', restaurant: 'Aaharam indian deli', link: 'Aaharam indian deli.html', price: 30, rating: 4.9, image_path: 'Canteen/Aharam indian deli/Idly.jpeg' },
  { name: 'Parotta', restaurant: 'Aaharam indian deli', link: 'Aaharam indian deli.html', price: 40, rating: 4.5, image_path: 'Canteen/Aharam indian deli/Parotta.jpeg' },
  { name: 'Sambar Rice', restaurant: 'Aaharam indian deli', link: 'Aaharam indian deli.html', price: 35, rating: 4.9, image_path: 'Canteen/Aharam indian deli/Sambar Rice.jpg' },
  { name: 'Veg biryani', restaurant: 'Aaharam indian deli', link: 'Aaharam indian deli.html', price: 50, rating: 4.4, image_path: 'Canteen/Aharam indian deli/Veg Biryani.jpeg' },
  { name: 'Badam Milk', restaurant: 'The pacific Cafe', link: 'The pacific Cafe.html', price: 35, rating: 4.5, image_path: 'Canteen/The Pacific Cafe/Badam Milk.jpeg' },
  { name: 'Cold Coffee', restaurant: 'The pacific Cafe', link: 'The pacific Cafe.html', price: 45, rating: 4.6, image_path: 'Canteen/The Pacific Cafe/Cold Coffee.jpeg' },
  { name: 'Egg Puff', restaurant: 'The pacific Cafe', link: 'The pacific Cafe.html', price: 25, rating: 4.9, image_path: 'Canteen/The Pacific Cafe/Egg Puff.jpg' },
  { name: 'Maa', restaurant: 'The pacific Cafe', link: 'The pacific Cafe.html', price: 20, rating: 4.1, image_path: 'Canteen/The Pacific Cafe/Maa.jpeg' },
  { name: 'Rose Milk', restaurant: 'The pacific Cafe', link: 'The pacific Cafe.html', price: 30, rating: 4.4, image_path: 'Canteen/The Pacific Cafe/Rose Milk.jpeg' },
  { name: 'Sip up', restaurant: 'The pacific Cafe', link: 'The pacific Cafe.html', price: 15, rating: 4.0, image_path: 'Canteen/The Pacific Cafe/Sip up.jpeg' }
];

let liveDishesCache = [...fallbackDishes];

document.addEventListener('DOMContentLoaded', async () => {
  // Attempt to load live catalog from PHP/MySQL
  try {
    const res = await fetch('api/search.php');
    const data = await res.json();
    if (data && data.success && Array.isArray(data.items) && data.items.length > 0) {
      liveDishesCache = data.items;
    }
  } catch (e) {
    // Fallback list remains active if opened without PHP server
  }

  const searchInput = document.getElementById('search-input');
  const searchButton = document.getElementById('search-button');
  const resultsContainer = document.getElementById('search-results');

  if (searchInput && resultsContainer) {
    const renderStars = (rating) => {
      const full = Math.round(parseFloat(rating) || 5);
      return '★'.repeat(full) + '☆'.repeat(Math.max(0, 5 - full));
    };

    const filterItems = () => {
      const query = searchInput.value.trim().toLowerCase();
      resultsContainer.innerHTML = '';

      if (query === '') {
        resultsContainer.classList.remove('active');
        return;
      }

      const matched = liveDishesCache.filter(dish =>
        dish.name.toLowerCase().includes(query) ||
        dish.restaurant.toLowerCase().includes(query)
      );

      resultsContainer.classList.add('active');

      if (matched.length > 0) {
        matched.forEach(dish => {
          const resultItem = document.createElement('div');
          resultItem.className = 'search-result-item';
          resultItem.innerHTML = `
            <a href="${dish.link}?highlight=${encodeURIComponent(dish.name)}">
              <div class="search-result-left">
                <img src="${dish.image_path}" alt="${dish.name}" onerror="this.src='Canteen/logo.jpg'">
                <div>
                  <h3>${dish.name}</h3>
                  <p><i class="fas fa-store"></i> ${dish.restaurant}</p>
                </div>
              </div>
              <div class="search-result-right">
                <div class="search-result-price">₹${parseFloat(dish.price).toFixed(0)}</div>
                <div class="search-result-stars">${renderStars(dish.rating)}</div>
              </div>
            </a>
          `;
          resultsContainer.appendChild(resultItem);
        });
      } else {
        resultsContainer.innerHTML = `<div class="search-no-results">No dishes or restaurants found matching "<strong>${searchInput.value}</strong>".</div>`;
      }
    };

    searchInput.addEventListener('input', filterItems);
    searchInput.addEventListener('focus', filterItems);
    if (searchButton) {
      searchButton.addEventListener('click', (e) => {
        e.preventDefault();
        filterItems();
      });
    }

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-wrapper')) {
        resultsContainer.classList.remove('active');
      }
    });
  }

  // Top-rated dish cards routing (case-insensitive restaurant matching)
  const storeRouteMap = {
    'catina de naples': 'Catina de Naples.html',
    'aaharam indian deli': 'Aaharam indian deli.html',
    'aaharam indain deli': 'Aaharam indian deli.html',
    'the pacific cafe': 'The pacific Cafe.html'
  };

  document.querySelectorAll('.dish-card').forEach(card => {
    card.addEventListener('click', () => {
      const dishName = card.querySelector('h3').textContent.trim();
      const storeName = card.querySelector('p').textContent.trim();
      const storePage = storeRouteMap[storeName.toLowerCase()] || `${storeName}.html`;
      window.location.href = `${storePage}?highlight=${encodeURIComponent(dishName)}`;
    });
  });
});
