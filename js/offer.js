// Offer text-a inga maathunga: [title, description, button, link, photo]
const offers = [
  ["Mobile repair", "Display, battery, charging issue? Enquire pannunga.", "Repair services", "#services", "1581092918056-0c4c3acd3789"],
  ["Accessories", "Earbuds, chargers and more.", "View products", "#products", "1505740420928-5e560c06d30e"],
  ["Visit our shop", "RC School opposite, Perumal Palayam.", "Contact us", "#contact", "1511707171634-5f897ff02aa9"]
];

const banner = document.createElement("section");
banner.className = "offer";
banner.setAttribute("aria-label", "Offers");
banner.innerHTML = offers.map(([title, text, label, link, photo]) =>
  `<div class="container offer-slide"><div><h2>${title}</h2><p>${text}</p><a class="btn btn-primary" href="${link}">${label}</a></div>` +
  `<img src="https://images.unsplash.com/photo-${photo}?w=800&auto=format&fit=crop&q=80" alt=""></div>`
).join("") + '<div class="offer-dots">' +
  offers.map((o, i) => `<button type="button" aria-label="Offer ${i + 1}"></button>`).join("") + "</div>";
document.querySelector("main").prepend(banner);

const slides = banner.querySelectorAll(".offer-slide");
const dots = banner.querySelectorAll(".offer-dots button");
let current = 0;

function showOffer(n) {
  current = n % offers.length;
  slides.forEach((s, i) => s.classList.toggle("active", i === current));
  dots.forEach((d, i) => d.setAttribute("aria-current", i === current));
}
dots.forEach((d, i) => d.addEventListener("click", () => showOffer(i)));
showOffer(0);

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  setInterval(() => {
    if (!banner.matches(":hover, :focus-within")) showOffer(current + 1);
  }, 5000);
}

const login = document.createElement("a");
login.href = "login.html";
login.className = "login-link";
login.textContent = "Login";
document.querySelector(".nav-actions").prepend(login);
