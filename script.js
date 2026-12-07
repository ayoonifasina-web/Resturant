/* ============================================================
   AYOONI'S PLACE — menu, cart & checkout logic
   The menu cards live directly in resturant.html (with real photos).
   This file handles filtering, the cart and checkout.
   ============================================================ */

/* ---------- 1. Dish data used by the cart (must match the HTML cards) ---------- */
const MENU = [
  {
    id: "jollof",
    name: "Party Jollof & Grilled Chicken",
    category: "Mains",
    price: 6500,
    image: "dish-jollof-real.jpg",
    description: "Smoky, tomato-rich party jollof with char-grilled chicken and sweet plantain."
  },
  {
    id: "suya",
    name: "Yaji Suya Skewers",
    category: "Mains",
    price: 7000,
    image: "dish-suya-real.jpg",
    description: "Tender grilled beef coated in spicy yaji, with fresh onions, tomatoes and pepper sauce."
  },
  {
    id: "egusi",
    name: "Egusi & Pounded Yam",
    category: "Mains",
    price: 6000,
    image: "dish-egusi-real.jpg",
    description: "Rich melon-seed soup with leafy greens and palm oil, served with smooth pounded yam."
  },
  {
    id: "pepper-soup",
    name: "Nigerian Pepper Soup",
    category: "Soups",
    price: 5000,
    image: "dish-pepper-soup-real.jpg",
    description: "A fiery, aromatic broth with tender meat, scent leaves and chilli. Comfort in a bowl."
  },
  {
    id: "small-chops",
    name: "Small Chops Platter",
    category: "Small Chops",
    price: 5500,
    image: "dish-small-chops-real.jpg",
    description: "Spring rolls, samosas, puff-puff, chicken wings and sausages — perfect for sharing."
  },
  {
    id: "puff-puff",
    name: "Puff-Puff & Honey",
    category: "Desserts",
    price: 2500,
    image: "dish-puff-puff-real.jpg",
    description: "Golden, fluffy Nigerian doughnuts finished with honey and fresh berries."
  },
  {
    id: "zobo",
    name: "Zobo Hibiscus Cooler",
    category: "Drinks",
    price: 2000,
    image: "drink-zobo-real.jpg",
    description: "Chilled hibiscus tea with pineapple and mint. Refreshingly tangy and natural."
  },
  {
    id: "palm-wine",
    name: "Fresh Palm Wine",
    category: "Drinks",
    price: 2500,
    image: "drink-palm-wine-real.jpg",
    description: "Naturally sweet and lightly fizzy palm wine, served chilled. A true Nigerian classic."
  }
];

const DELIVERY_FEE = 1500;
const FREE_DELIVERY_FROM = 25000;
const STORAGE_KEY = "ayoonis-place-cart";

/* ---------- 2. Helpers ---------- */
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));
const naira = (amount) => "₦" + Math.round(amount).toLocaleString("en-NG");
const findDish = (id) => MENU.find((dish) => dish.id === id);

function toast(message) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  $("#toastContainer").appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

/* ---------- 3. Cart state ---------- */
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

let cart = loadCart();

function cartLines() {
  return Object.entries(cart)
    .map(([id, qty]) => ({ dish: findDish(id), qty }))
    .filter((line) => line.dish && line.qty > 0);
}

function totals() {
  const lines = cartLines();
  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.dish.price * line.qty, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  return { count, subtotal, delivery, total: subtotal + delivery };
}

/* ---------- 4. Filter the menu cards that are in the HTML ---------- */
let activeCategory = "All";
let searchTerm = "";

function renderMenu() {
  const cards = $$("#menuGrid .menu-card");
  let visible = 0;

  cards.forEach((card) => {
    const matchesCategory = activeCategory === "All" || card.dataset.category === activeCategory;
    const haystack = (card.dataset.search || card.textContent).toLowerCase();
    const matchesSearch = !searchTerm || haystack.includes(searchTerm);
    card.hidden = !(matchesCategory && matchesSearch);
    if (!card.hidden) visible += 1;
  });

  $("#menuEmpty").hidden = visible > 0;
}

/* ---------- 5. Render cart ---------- */
function renderCart() {
  const lines = cartLines();
  const { count, subtotal, delivery, total } = totals();

  $("#cartCount").textContent = count;
  $("#cartItemCount").textContent = `${count} ${count === 1 ? "item" : "items"}`;

  $("#cartItems").innerHTML = lines
    .map(
      ({ dish, qty }) => `
      <div class="cart-item">
        <img src="${dish.image}" alt="" />
        <div class="cart-item-info">
          <h4>${dish.name}</h4>
          <p class="unit-price">${naira(dish.price)} each</p>
          <div class="qty-controls">
            <button type="button" data-action="decrease" data-id="${dish.id}" aria-label="Decrease quantity">−</button>
            <span>${qty}</span>
            <button type="button" data-action="increase" data-id="${dish.id}" aria-label="Increase quantity">+</button>
            <button class="remove-item" type="button" data-action="remove" data-id="${dish.id}">Remove</button>
          </div>
        </div>
        <span class="item-total">${naira(dish.price * qty)}</span>
      </div>`
    )
    .join("");

  $("#cartEmpty").hidden = lines.length > 0;
  $("#cartFooter").hidden = lines.length === 0;

  $("#cartSubtotal").textContent = naira(subtotal);
  $("#cartDelivery").textContent = delivery === 0 && subtotal > 0 ? "Free" : naira(delivery);
  $("#cartTotal").textContent = naira(total);

  $("#checkoutItemCount").textContent = count;
  $("#checkoutDelivery").textContent = delivery === 0 && subtotal > 0 ? "Free" : naira(delivery);
  $("#checkoutTotal").textContent = naira(total);
  $("#placeOrderTotal").textContent = naira(total);
}

/* ---------- 6. Cart actions ---------- */
function addToCart(id) {
  const dish = findDish(id);
  if (!dish) return;
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();
  toast(`${dish.name} added to your cart`);
}

function changeQty(id, delta) {
  if (!cart[id]) return;
  cart[id] += delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  renderCart();
}

function removeItem(id) {
  delete cart[id];
  saveCart();
  renderCart();
  toast("Item removed from cart");
}

/* ---------- 7. Drawer & modal ---------- */
function openDrawer() {
  $("#drawerOverlay").hidden = false;
  $("#cartDrawer").classList.add("open");
  $("#cartDrawer").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeDrawer() {
  $("#drawerOverlay").hidden = true;
  $("#cartDrawer").classList.remove("open");
  $("#cartDrawer").setAttribute("aria-hidden", "true");
  if ($("#checkoutModal").hidden) document.body.style.overflow = "";
}

function openCheckout() {
  if (cartLines().length === 0) {
    toast("Your cart is empty");
    return;
  }
  renderCart();
  $("#checkoutFormWrap").hidden = false;
  $("#orderSuccess").hidden = true;
  $("#checkoutModal").hidden = false;
  document.body.style.overflow = "hidden";
}

function closeCheckout() {
  $("#checkoutModal").hidden = true;
  if (!$("#cartDrawer").classList.contains("open")) document.body.style.overflow = "";
}

/* ---------- 8. Wire up events ---------- */
$("#filters").addEventListener("click", (event) => {
  const button = event.target.closest(".filter-btn");
  if (!button) return;
  $$(".filter-btn").forEach((btn) => btn.classList.remove("active"));
  button.classList.add("active");
  activeCategory = button.dataset.category;
  renderMenu();
});

$("#menuSearch").addEventListener("input", (event) => {
  searchTerm = event.target.value.trim().toLowerCase();
  renderMenu();
});

$("#menuGrid").addEventListener("click", (event) => {
  const button = event.target.closest(".add-btn");
  if (button) addToCart(button.dataset.id);
});

$("#cartItems").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "increase") changeQty(id, 1);
  if (action === "decrease") changeQty(id, -1);
  if (action === "remove") removeItem(id);
});

$("#cartTrigger").addEventListener("click", openDrawer);
$("#closeCart").addEventListener("click", closeDrawer);
$("#drawerOverlay").addEventListener("click", closeDrawer);
$("#browseMenuBtn").addEventListener("click", () => {
  closeDrawer();
  $("#menu").scrollIntoView({ behavior: "smooth" });
});
$("#checkoutBtn").addEventListener("click", openCheckout);

$$("[data-close-modal]").forEach((el) => el.addEventListener("click", closeCheckout));

$("#checkoutForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const details = Object.fromEntries(new FormData(form).entries());

  const orderNumber = "AP-" + String(Math.floor(1000 + Math.random() * 9000));
  $("#orderNumber").textContent = "#" + orderNumber;
  $("#checkoutFormWrap").hidden = true;
  $("#orderSuccess").hidden = false;

  // In a real site, send `details` and the cart to your backend here.
  console.log("New order:", { orderNumber, details, items: cartLines() });

  cart = {};
  saveCart();
  renderCart();
  form.reset();
});

$("#doneBtn").addEventListener("click", () => {
  closeCheckout();
  closeDrawer();
  toast("Thanks for ordering from Ayooni's Place!");
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!$("#checkoutModal").hidden) closeCheckout();
  else if ($("#cartDrawer").classList.contains("open")) closeDrawer();
  else if ($("#primaryNav").classList.contains("open")) toggleNav(false);
});

/* ---------- 9. Header, forms & misc ---------- */
function toggleNav(force) {
  const nav = $("#primaryNav");
  const open = typeof force === "boolean" ? force : !nav.classList.contains("open");
  nav.classList.toggle("open", open);
  $("#menuToggle").setAttribute("aria-expanded", String(open));
}
$("#menuToggle").addEventListener("click", () => toggleNav());
$$("#primaryNav a").forEach((link) => link.addEventListener("click", () => toggleNav(false)));

window.addEventListener("scroll", () => {
  $("#siteHeader").classList.toggle("scrolled", window.scrollY > 40);
});

const dateInput = $("#reserveDate");
if (dateInput) dateInput.min = new Date().toISOString().split("T")[0];

$("#reservationForm").addEventListener("submit", (event) => {
  event.preventDefault();
  toast("Table request received — we'll call to confirm.");
  event.currentTarget.reset();
});

$("#newsletterForm").addEventListener("submit", (event) => {
  event.preventDefault();
  toast("You're on the list. Welcome to Ayooni's Place!");
  event.currentTarget.reset();
});

$("#year").textContent = new Date().getFullYear();

/* ---------- 10. Initial render ---------- */
renderMenu();
renderCart();
 function updateClock(){
            const now= new Date();
            let hours= now.getHours();
            const minutes= now.getMinutes();
            const seconds= now.getSeconds();
            const ampm= hours >= 12 ? 'PM' : 'AM';
            hours= hours % 12;

            document.getElementById('hours').textContent = hours.toString().padStart(2, '0');
            document.getElementById('minutes').textContent = minutes.toString().padStart(2, '0');
            document.getElementById('seconds').textContent = seconds.toString().padStart(2, '0');
            document.getElementById('ampm').textContent = ampm;
        }

        // Update the clock immediately and then every second
        updateClock();
        setInterval(updateClock, 1000);
        updateClock();