// [ЛАБА 8] Скрипт для страницы "Оформить заказ"

// Получаем корзину из localStorage (если там пусто, создаем пустой массив)
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Инициализация после загрузки блюд с сервера (вызывается из api.js)
window.addEventListener('dishesLoaded', () => {
    renderOrderComposition();
    renderOrderSummary();
});

// [ЛАБА 8] Отрисовка карточек в разделе "Состав заказа"
function renderOrderComposition() {
    const container = document.getElementById('order-dishes-list');
    container.innerHTML = '';

    if (cart.length === 0) {
        container.innerHTML = '<p>Ничего не выбрано. Чтобы добавить блюда в заказ, перейдите на страницу <a href="lunch.html">Собрать ланч</a>.</p>';
        return;
    }

    cart.forEach(keyword => {
        const dish = window.dishes.find(d => d.keyword === keyword);
        if (dish) {
            // Ищем порядковый номер блюда для правильной картинки
            const sameCategoryDishes = window.dishes.filter(d => d.category === dish.category);
            const index = sameCategoryDishes.findIndex(d => d.keyword === dish.keyword) + 1;
            const imageName = `${dish.category}${index}`;

            // Вместо кнопки "Добавить" делаем "Удалить"
            container.insertAdjacentHTML('beforeend', `
                <div class="dish">
                    <img src="images/${imageName}.jpg" alt="${dish.name}" onerror="this.src='images/lunch.jpg'">
                    <p class="price">${dish.price} ₽</p>
                    <p class="name">${dish.name}</p>
                    <p class="weight">${dish.count}</p>
                    <button onclick="removeFromCart('${dish.keyword}')">Удалить</button>
                </div>
            `);
        }
    });
}

// [ЛАБА 8] Отрисовка списка блюд в форме
function renderOrderSummary() {
    const orderBlock = document.querySelector("#order-items");
    const totalBlock = document.querySelector("#order-total");

    if (cart.length === 0) {
        orderBlock.innerHTML = "<p>Ничего не выбрано</p>";
        totalBlock.style.display = "none";
        return;
    }

    let html = "";
    let total = 0;
    const categories = { soup: "Суп", main: "Главное блюдо", salad: "Салат или стартер", drink: "Напиток", dessert: "Десерт" };
    const notChosen = { soup: "Не выбран", main: "Не выбрано", salad: "Не выбран", drink: "Не выбран", dessert: "Не выбран" };

    for (let key in categories) {
        const keyword = cart.find(k => window.dishes.find(d => d.keyword === k).category === key);
        if (keyword) {
            const dish = window.dishes.find(d => d.keyword === keyword);
            html += `<p>${categories[key]}</p><p>${dish.name} — ${dish.price} ₽</p>`;
            total += dish.price;
        } else {
            html += `<p>${categories[key]}</p><p>${notChosen[key]}</p>`;
        }
    }

    orderBlock.innerHTML = html;
    totalBlock.style.display = "block";
    totalBlock.innerHTML = `<p>Стоимость заказа: ${total} ₽</p>`;
}

// [ЛАБА 8] Удаление блюда
function removeFromCart(keyword) {
    cart = cart.filter(k => k !== keyword);
    localStorage.setItem('cart', JSON.stringify(cart));
    
    renderOrderComposition();
    renderOrderSummary();
}

// [ЛАБА 8] Отправка заказа на сервер
document.getElementById('checkout-form').addEventListener('submit', async (e) => {
    e.preventDefault(); // Останавливаем стандартную отправку формы
    
    const form = e.target;
    const formData = new FormData(form);
    
    // Собираем ID блюд для сервера
    const soup = cart.find(k => window.dishes.find(d => d.keyword === k).category === 'soup');
    const main = cart.find(k => window.dishes.find(d => d.keyword === k).category === 'main');
    const salad = cart.find(k => window.dishes.find(d => d.keyword === k).category === 'salad');
    const drink = cart.find(k => window.dishes.find(d => d.keyword === k).category === 'drink');
    const dessert = cart.find(k => window.dishes.find(d => d.keyword === k).category === 'dessert');

    const orderData = {
        full_name: formData.get('full_name'),
        email: formData.get('email'),
        subscribe: formData.get('subscribe') ? 1 : 0,
        phone: formData.get('phone'),
        delivery_address: formData.get('delivery_address'),
        delivery_type: formData.get('delivery_type'),
        delivery_time: formData.get('delivery_time') || null,
        comment: formData.get('comment'),
        soup_id: soup ? window.dishes.find(d => d.keyword === soup).id : null,
        main_course_id: main ? window.dishes.find(d => d.keyword === main).id : null,
        salad_id: salad ? window.dishes.find(d => d.keyword === salad).id : null,
        drink_id: drink ? window.dishes.find(d => d.keyword === drink).id : null,
        dessert_id: dessert ? window.dishes.find(d => d.keyword === dessert).id : null,
    };

    try {
        const apiKey = "390ed67d-64e0-30b6-9510-178188e8e0cb";
        const response = await fetch(`https://web-basics-api-gagashaggy.msk1.amvera.tech/labs/api/orders?api_key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });

        if (response.ok) {
            alert("Заказ успешно оформлен!");
            localStorage.removeItem('cart'); // Очищаем корзину
            window.location.href = 'index.html'; // Перекидываем на главную
        } else {
            const error = await response.json();
            alert("Ошибка сервера: " + (error.error || "Неизвестная ошибка"));
        }
    } catch (error) {
        alert("Ошибка отправки: " + error.message);
    }
});