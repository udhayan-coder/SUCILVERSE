const SHOP_PHONE = "918754107048";
const $ = id => document.getElementById(id);

// IMAGE FALLBACK
function createFallbackImage() {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500">' +
        '<rect width="100%" height="100%" fill="#10253a"/>' +
        '<text x="50%" y="50%" text-anchor="middle" fill="#00e5ff" font-size="42" font-family="Arial">SUCILVERSE</text>' +
        '</svg>';
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

function addFallback(image) {
    image.addEventListener("error", function () {
        if (!this.dataset.fallbackUsed) {
            this.dataset.fallbackUsed = "true";
            this.src = createFallbackImage();
        }
    });
}
document.querySelectorAll(".safe-image").forEach(addFallback);

// PRODUCTS
const BASE = "https://images.unsplash.com/photo-";
const SIZE = "?w=600&auto=format&fit=crop&q=80";

const products = [
    { id: 1, name: "Premium Smartphone",   category: "smartphones", price: 15999, photo: "1592899677977-9c10ca588bbd" },
    { id: 2, name: "Modern Android Phone", category: "smartphones", price: 18999, photo: "1511707171634-5f897ff02aa9" },
    { id: 3, name: "Wireless Headphones",  category: "audio",       price: 2499,  photo: "1546435770-a3e426bf472b" },
    { id: 4, name: "Wireless Earbuds",     category: "audio",       price: 1499,  photo: "1606220945770-b5b6c2c55bf1" },
    { id: 5, name: "Smart Watch",          category: "wearables",   price: 2999,  photo: "1523275335684-37898b6baf30" },
    { id: 6, name: "Premium Watch",        category: "wearables",   price: 3999,  photo: "1544117519-31a4b719223d" },
    { id: 7, name: "Mobile Accessories",   category: "accessories", price: 799,   photo: "1583394838336-acd977736f90" },
    { id: 8, name: "Wireless Charger",     category: "accessories", price: 1299,  photo: "1592750475338-74b7b21085ab" }
];

function formatPrice(price) {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);
}

function makeElement(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

function makeButton(text, className, action) {
    const button = makeElement("button", className, text);
    button.addEventListener("click", action);
    return button;
}

// PRODUCT LIST
function renderProducts(list) {
    $("productGrid").innerHTML = "";
    $("emptyMessage").style.display = list.length ? "none" : "block";

    list.forEach(product => {
        const card = makeElement("article", "product-card");
        const imageBox = makeElement("div", "product-image");
        const image = makeElement("img");
        addFallback(image);
        image.src = BASE + product.photo + SIZE;
        image.alt = product.name;
        imageBox.append(image);

        const info = makeElement("div", "product-info");
        info.append(
            makeElement("span", "product-category", product.category),
            makeElement("h3", "", product.name),
            makeElement("div", "product-price", formatPrice(product.price)),
            makeButton("Add to Cart", "add-cart", () => addToCart(product.id))
        );
        card.append(imageBox, info);
        $("productGrid").append(card);
    });
}

function filterAndSortProducts() {
    const search = $("productSearch").value.trim().toLowerCase();
    const category = $("categoryFilter").value;
    const sort = $("sortProducts").value;

    const list = products.filter(p =>
        p.name.toLowerCase().includes(search) && (category === "all" || p.category === category));

    if (sort === "low") list.sort((a, b) => a.price - b.price);
    if (sort === "high") list.sort((a, b) => b.price - a.price);
    if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));

    renderProducts(list);
}

$("productSearch").addEventListener("input", filterAndSortProducts);
$("categoryFilter").addEventListener("change", filterAndSortProducts);
$("sortProducts").addEventListener("change", filterAndSortProducts);

document.querySelectorAll(".category-card").forEach(card => {
    card.addEventListener("click", () => {
        $("categoryFilter").value = card.dataset.category;
        filterAndSortProducts();
    });
});

// CART
let cart = [];
try {
    const saved = JSON.parse(localStorage.getItem("sucilverseCart"));
    if (Array.isArray(saved)) cart = saved;
} catch (error) {
    cart = [];
}

function saveCart() {
    try {
        localStorage.setItem("sucilverseCart", JSON.stringify(cart));
    } catch (error) {
        console.warn("Cart not saved");
    }
}

function openCart() {
    $("cartPanel").classList.add("active");
    $("cartOverlay").classList.add("active");
}

function hideCart() {
    $("cartPanel").classList.remove("active");
    $("cartOverlay").classList.remove("active");
}

function addToCart(id) {
    const existing = cart.find(item => item.id === id);
    if (existing) existing.quantity += 1;
    else cart.push({ id: id, quantity: 1 });
    saveCart();
    updateCart();
    openCart();
}

function changeQuantity(id, amount) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.quantity += amount;
    if (item.quantity <= 0) cart = cart.filter(i => i.id !== id);
    saveCart();
    updateCart();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCart();
}

function updateCart() {
    let total = 0;
    let count = 0;
    $("cartItems").innerHTML = cart.length ? "" : '<div class="cart-empty">Your cart is empty.</div>';

    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (!product) return;
        const itemTotal = product.price * item.quantity;
        total += itemTotal;
        count += item.quantity;

        const quantityBox = makeElement("div", "cart-quantity");
        quantityBox.append(
            makeButton("-", "", () => changeQuantity(product.id, -1)),
            makeElement("span", "", item.quantity),
            makeButton("+", "", () => changeQuantity(product.id, 1))
        );
        const itemBox = makeElement("div", "cart-item");
        itemBox.append(
            makeElement("h4", "", product.name),
            makeElement("p", "", formatPrice(itemTotal)),
            quantityBox,
            makeButton("Remove", "remove-item", () => removeFromCart(product.id))
        );
        $("cartItems").append(itemBox);
    });

    $("cartCount").textContent = count;
    $("cartTotal").textContent = formatPrice(total);
    $("checkoutButton").disabled = cart.length === 0;
    $("checkoutButton").style.opacity = cart.length === 0 ? "0.5" : "1";
}

$("cartButton").addEventListener("click", openCart);
$("closeCart").addEventListener("click", hideCart);
$("cartOverlay").addEventListener("click", hideCart);

// WHATSAPP
function openWhatsApp(message) {
    window.open("https://wa.me/" + SHOP_PHONE + "?text=" + encodeURIComponent(message), "_blank");
}

$("checkoutButton").addEventListener("click", () => {
    if (!cart.length) return;
    let message = "Hello SUCILVERSE! I would like to enquire about these products:\n\n";
    let total = 0;
    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (!product) return;
        const itemTotal = product.price * item.quantity;
        total += itemTotal;
        message += product.name + " - " + item.quantity + " x " + formatPrice(product.price) + " = " + formatPrice(itemTotal) + "\n";
    });
    message += "\nEstimated Total: " + formatPrice(total);
    message += "\n\nPlease confirm availability and final price.";
    openWhatsApp(message);
});

$("repairEnquiryButton").addEventListener("click", () => {
    openWhatsApp("Hello SUCILVERSE! I need a mobile repair enquiry.\n\nPlease share the available repair services and inspection details.");
});

$("contactForm").addEventListener("submit", event => {
    event.preventDefault();
    const value = id => $(id).value.trim();
    const name = value("customerName");
    const phone = value("customerPhone");
    const type = value("enquiryType");
    const message = value("customerMessage");

    if (!name || !phone || !type || !message) {
        alert("Please fill all required fields.");
        return;
    }
    openWhatsApp("Hello SUCILVERSE!\n\nName: " + name + "\nPhone: " + phone + "\nEnquiry Type: " + type +
        "\nMobile Model / Product: " + (value("deviceModel") || "Not specified") + "\nMessage: " + message);
});

// MENU + ESC + YEAR
$("menuToggle").addEventListener("click", () => $("navLinks").classList.toggle("active"));

document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => $("navLinks").classList.remove("active"));
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        hideCart();
        $("navLinks").classList.remove("active");
    }
});

$("currentYear").textContent = new Date().getFullYear();

renderProducts(products);
updateCart();