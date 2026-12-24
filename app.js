const starter = [
  {
    id: 1,
    name: "Chicken Biryani",
    category: "Meals",
    quantity: 12,
    area: "Gulshan-e-Iqbal, Karachi",
    donor: "Demo Restaurant",
    expiry: Date.now() + 5 * 60 * 60 * 1000,
    details: "Packed servings. Please collect before the deadline.",
    emoji: "🍛",
    claimed: false
  },
  {
    id: 2,
    name: "Fresh Bread & Buns",
    category: "Bakery",
    quantity: 20,
    area: "Johar, Karachi",
    donor: "Community Bakery",
    expiry: Date.now() + 3 * 60 * 60 * 1000,
    details: "Fresh bakery items, same-day pickup.",
    emoji: "🥖",
    claimed: false
  },
  {
    id: 3,
    name: "Seasonal Fruit Packs",
    category: "Fruits",
    quantity: 8,
    area: "PECHS, Karachi",
    donor: "Family Donor",
    expiry: Date.now() + 8 * 60 * 60 * 1000,
    details: "Mixed fruit packs. Please handle carefully.",
    emoji: "🍎",
    claimed: false
  }
];

let listings;

try {
  listings = JSON.parse(localStorage.getItem("bachaoListings")) || starter;
} catch (error) {
  listings = starter;
}

function save() {
  localStorage.setItem("bachaoListings", JSON.stringify(listings));
}

function safe(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));
}

function remaining(timestamp) {
  const timeLeft = timestamp - Date.now();

  if (timeLeft <= 0) {
    return "Deadline passed";
  }

  const hours = Math.floor(timeLeft / 3600000);
  const minutes = Math.floor((timeLeft % 3600000) / 60000);

  return hours ? `${hours}h ${minutes}m left` : `${minutes}m left`;
}

function render() {
  const active = listings.filter(
    listing => !listing.claimed && listing.expiry > Date.now()
  );

  document.getElementById("availableCount").textContent = active.length;
  document.getElementById("claimedCount").textContent =
    listings.filter(listing => listing.claimed).length;

  const meals = listings
    .filter(listing => listing.claimed)
    .reduce((total, listing) => total + Number(listing.quantity), 0);

  document.getElementById("mealCount").textContent = meals;
  document.getElementById("heroMeals").textContent = meals;

  const query = document.getElementById("search").value.trim().toLowerCase();
  const category = document.getElementById("category").value;

  const shown = active.filter(listing =>
    (category === "all" || listing.category === category) &&
    `${listing.name} ${listing.area} ${listing.donor}`.toLowerCase().includes(query)
  );

  const grid = document.getElementById("foodGrid");

  if (!shown.length) {
    grid.innerHTML =
      '<div class="empty">No matching food listings right now. Try another search or add a donation below.</div>';
    return;
  }

  grid.innerHTML = shown.map(listing => `
    <article class="food-card">
      <div class="food-emoji">${listing.emoji || "🍽️"}</div>
      <div class="food-content">
        <span class="tag">${safe(listing.category)}</span>
        <h3>${safe(listing.name)}</h3>
        <p>📦 ${Number(listing.quantity)} servings · 📍 ${safe(listing.area)}</p>
        <p>🏪 Donor: ${safe(listing.donor)}</p>
        <p>⏳ ${remaining(listing.expiry)}</p>
        ${listing.details ? `<p>${safe(listing.details)}</p>` : ""}
        <div class="food-bottom">
          <small>Pickup arranged directly</small>
          <button class="btn" onclick="claim(${listing.id})">Claim food</button>
        </div>
      </div>
    </article>
  `).join("");
}

function notify(message) {
  const notice = document.getElementById("notice");

  notice.textContent = message;
  notice.style.display = "block";

  setTimeout(() => {
    notice.style.display = "none";
  }, 2800);
}

function claim(id) {
  const listing = listings.find(item => item.id === id);

  if (!listing || listing.claimed || listing.expiry <= Date.now()) {
    return notify("Sorry, this listing is no longer available.");
  }

  const confirmed = confirm(
    `Claim ${listing.name} (${listing.quantity} servings)? In this demo, this reserves the listing locally.`
  );

  if (!confirmed) {
    return;
  }

  listing.claimed = true;
  save();
  render();
  notify("Food claimed in this demo! Arrange pickup with the donor.");
}

document.getElementById("search").addEventListener("input", render);
document.getElementById("category").addEventListener("change", render);

document.getElementById("donateForm").addEventListener("submit", event => {
  event.preventDefault();

  const expiry = new Date(
    document.getElementById("expiry").value
  ).getTime();

  if (!Number.isFinite(expiry) || expiry <= Date.now()) {
    return notify("Please choose a future pickup deadline.");
  }

  const name = document.getElementById("foodName").value.trim();
  const category = document.getElementById("foodCategory").value;
  const quantity = Number(document.getElementById("quantity").value);

  if (!name || !Number.isInteger(quantity) || quantity < 1) {
    return notify("Please enter a food name and a valid quantity.");
  }

  const emojis = {
    Meals: "🍛",
    Bakery: "🥖",
    Fruits: "🍎",
    Vegetables: "🥬",
    Other: "🍱"
  };

  listings.unshift({
    id: Date.now(),
    name,
    category,
    quantity,
    expiry,
    area: document.getElementById("area").value.trim(),
    donor: document.getElementById("donor").value.trim(),
    details: document.getElementById("details").value.trim(),
    emoji: emojis[category],
    claimed: false
  });

  save();
  event.target.reset();
  render();
  notify("Your food listing has been published!");
});

render();
setInterval(render, 60000);
