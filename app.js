const dishes = [
  {
    id: 1,
    name: "Jollof with Suya",
    category: "rice",
    price: 6500,
    description: "Smoky party rice, spicy beef suya, grilled pepper relish",
    image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=85"
  },
  {
    id: 2,
    name: "Seafood Egusi",
    category: "soup",
    price: 8200,
    description: "Ground melon soup, smoked prawns, fish and seasonal greens",
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85"
  },
  {
    id: 3,
    name: "Ofada Rice",
    category: "rice",
    price: 7400,
    description: "Local ofada rice, ayamashe sauce, boiled egg and plantain",
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85"
  },
  {
    id: 4,
    name: "Asun Tacos",
    category: "grill",
    price: 5900,
    description: "Charred peppered goat, soft wraps, onion and citrus salsa",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=85"
  },
  {
    id: 5,
    name: "Pepper Soup",
    category: "soup",
    price: 6800,
    description: "Catfish in a warming broth of utazi, scent leaf and spices",
    image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=900&q=85"
  },
  {
    id: 6,
    name: "Yam & Beef Skewers",
    category: "grill",
    price: 6200,
    description: "Fire-grilled beef, roasted yam, house pepper sauce",
    image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=900&q=85"
  }
];

const basket = new Map();
const menuGrid = document.getElementById("menuGrid");
const basketDrawer = document.getElementById("basketDrawer");
const drawerBackdrop = document.getElementById("drawerBackdrop");
const basketItems = document.getElementById("basketItems");
const basketTotal = document.getElementById("basketTotal");
const cartCount = document.getElementById("cartCount");

function formatNaira(amount) {
  return "₦" + amount.toLocaleString("en-NG");
}

function renderMenu(filter = "all") {
  const visible = filter === "all" ? dishes : dishes.filter(dish => dish.category === filter);
  menuGrid.innerHTML = visible.map(dish => `
    <article class="dish-card">
      <img class="dish-image" src="${dish.image}" alt="${dish.name}" loading="lazy">
      <div class="dish-body">
        <div class="dish-top">
          <h3>${dish.name}</h3>
          <span class="price">${formatNaira(dish.price)}</span>
        </div>
        <p>${dish.description}</p>
        <button class="add-button" type="button" data-add="${dish.id}">Add to basket</button>
      </div>
    </article>
  `).join("");
}

function renderBasket() {
  const entries = [...basket.entries()];
  cartCount.textContent = entries.reduce((sum, [, quantity]) => sum + quantity, 0);

  if (!entries.length) {
    basketItems.innerHTML = '<p class="basket-empty">Your basket is empty.</p>';
  } else {
    basketItems.innerHTML = entries.map(([id, quantity]) => {
      const dish = dishes.find(item => item.id === id);
      return `
        <div class="basket-item">
          <img src="${dish.image}" alt="">
          <div><strong>${dish.name}</strong><small>${formatNaira(dish.price * quantity)}</small></div>
          <div class="quantity">
            <button type="button" data-minus="${id}" aria-label="Remove one">−</button>
            <span>${quantity}</span>
            <button type="button" data-plus="${id}" aria-label="Add one">+</button>
          </div>
        </div>
      `;
    }).join("");
  }

  const total = entries.reduce((sum, [id, quantity]) => {
    const dish = dishes.find(item => item.id === id);
    return sum + dish.price * quantity;
  }, 0);
  basketTotal.textContent = formatNaira(total);
}

function openBasket() {
  basketDrawer.classList.add("open");
  drawerBackdrop.classList.add("open");
  basketDrawer.setAttribute("aria-hidden", "false");
}

function closeBasket() {
  basketDrawer.classList.remove("open");
  drawerBackdrop.classList.remove("open");
  basketDrawer.setAttribute("aria-hidden", "true");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

renderMenu();
renderBasket();

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    renderMenu(button.dataset.filter);
  });
});

menuGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const id = Number(button.dataset.add);
  basket.set(id, (basket.get(id) || 0) + 1);
  renderBasket();
  showToast("Added to your basket");
});

basketItems.addEventListener("click", event => {
  const plus = event.target.closest("[data-plus]");
  const minus = event.target.closest("[data-minus]");
  if (plus) {
    const id = Number(plus.dataset.plus);
    basket.set(id, basket.get(id) + 1);
  }
  if (minus) {
    const id = Number(minus.dataset.minus);
    const next = basket.get(id) - 1;
    if (next > 0) basket.set(id, next);
    else basket.delete(id);
  }
  renderBasket();
});

document.getElementById("cartButton").addEventListener("click", openBasket);
document.getElementById("closeBasket").addEventListener("click", closeBasket);
drawerBackdrop.addEventListener("click", closeBasket);

document.getElementById("checkoutButton").addEventListener("click", () => {
  if (!basket.size) {
    showToast("Add a dish before checking out");
    return;
  }
  const payment = document.querySelector('input[name="payment"]:checked').value;
  const label = payment === "100" ? "full payment" : `${payment}% deposit`;
  showToast(`Checkout ready — ${label} selected`);
});

const bookingDate = document.getElementById("bookingDate");
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split("T")[0];
bookingDate.min = localToday;
bookingDate.value = localToday;

document.getElementById("bookingForm").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  showToast(`Table request sent for ${data.get("date")} at ${data.get("time")}`);
  event.currentTarget.reset();
  bookingDate.value = localToday;
});
