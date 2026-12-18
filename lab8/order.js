// [ЛАБА 8] Корзина хранится в localStorage (не сбрасывается при обновлении)
let cart = JSON.parse(localStorage.getItem('cart')) || [];
const selected = { soup: null, main: null, salad: null, drink: null, dessert: null };

// [ЛАБА 8] Восстанавливаем выбранные блюда из localStorage
function restoreCart() {
    cart.forEach(keyword => {
        const dish = window.dishes.find(d => d.keyword === keyword);
        if (dish) selected[dish.category] = dish;
    });
}

// [ЛАБА 8] Обновляем sticky-панель (итог + ссылка)
function renderStickyPanel() {
    const stickyPanel = document.querySelector("#sticky-panel");
    const stickyPrice = document.querySelector("#sticky-price");
    const stickyLink  = document.querySelector("#sticky-link");
    if (!stickyPanel) return;

    let total = 0;
    cart.forEach(keyword => {
        const dish = window.dishes.find(d => d.keyword === keyword);
        if (dish) total += dish.price;
    });

    if (cart.length > 0) {
        stickyPanel.style.display = "flex";
        stickyPrice.textContent = `Итого: ${total} ₽`;

        // [ЛАБА 8] Блокируем ссылку, если комбо неполное
        const error = getComboError();
        if (error) {
            stickyLink.style.pointerEvents = "none";
            stickyLink.style.opacity = "0.5";
            stickyLink.title = error;
        } else {
            stickyLink.style.pointerEvents = "auto";
            stickyLink.style.opacity = "1";
            stickyLink.title = "";
        }
    } else {
        stickyPanel.style.display = "none";
    }
}

// [ЛАБА 8] Упрощённая проверка комбо (для блокировки ссылки)
function getComboError() {
    const hasSoup  = selected.soup !== null;
    const hasMain  = selected.main !== null;
    const hasSalad = selected.salad !== null;
    const hasDrink = selected.drink !== null;

    if (!hasSoup && !hasMain && !hasSalad && !hasDrink) return "Ничего не выбрано";
    if ((hasSoup || hasMain || hasSalad) && !hasDrink) return "Выберите напиток";
    if (hasSoup && !hasMain && !hasSalad) return "Выберите главное блюдо/салат/стартер";
    if (hasSalad && !hasSoup && !hasMain) return "Выберите суп или главное блюдо";
    if (hasDrink && !hasSoup && !hasMain && !hasSalad) return "Выберите главное блюдо";
    return null;
}

// [ЛАБА 7] Клик по карточке — добавляем в корзину (данные из window.dishes)
document.addEventListener("click", (event) => {
    const card = event.target.closest(".dish");
    if (!card) return;

    const keyword = card.dataset.dish;
    const dish = window.dishes.find(d => d.keyword === keyword);
    if (!dish) return;

    // [ЛАБА 8] Добавляем keyword в cart, если его там нет
    if (!cart.includes(keyword)) {
        cart.push(keyword);
        localStorage.setItem('cart', JSON.stringify(cart));
    }
    selected[dish.category] = dish;
    renderStickyPanel();
});

// [ЛАБА 8] Инициализация, когда данные пришли с сервера
window.addEventListener('dishesLoaded', () => {
    restoreCart();
    renderStickyPanel();
});

// [ЛАБА 8] Если данные уже загрузились раньше — тоже инициализируемся
if (window.dishes) {
    restoreCart();
    renderStickyPanel();
}