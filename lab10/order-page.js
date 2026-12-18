let cart = JSON.parse(localStorage.getItem('cart')) || [];

window.addEventListener('dishesLoaded', () => {
    renderOrderComposition();
    renderOrderSummary();
});

function renderOrderComposition() {
    const container = document.getElementById('order-dishes-list');
    if (!container) return;

    container.innerHTML = '';

    if (cart.length === 0) {
        container.innerHTML = '<p>Ничего не выбрано. Чтобы добавить блюда в заказ, перейдите на страницу <a href="lunch.html">Собрать ланч</a>.</p>';
        return;
    }

    cart.forEach(keyword => {
        const dish = window.dishes.find(d => d.keyword === keyword);

        if (dish) {
            container.insertAdjacentHTML('beforeend', `
                <div class="dish">
                    <p class="price">${dish.price} ₽</p>
                    <p class="name">${dish.name}</p>
                    <p class="weight">${dish.count}</p>
                    <button onclick="removeFromCart('${dish.keyword}')">Удалить</button>
                </div>
            `);
            container.lastElementChild.prepend(createDishImage(dish));
        }
    });
}

function renderOrderSummary() {
    const orderBlock = document.querySelector("#order-items");
    const totalBlock = document.querySelector("#order-total");
    if (!orderBlock || !totalBlock) return;

    if (cart.length === 0) {
        orderBlock.innerHTML = "<p>Ничего не выбрано</p>";
        totalBlock.style.display = "none";
        return;
    }

    let html = "";
    let total = 0;

    const categories = {
        soup: "Суп",
        main: "Главное блюдо",
        salad: "Салат или стартер",
        drink: "Напиток",
        dessert: "Десерт"
    };

    const notChosen = {
        soup: "Не выбран",
        main: "Не выбрано",
        salad: "Не выбран",
        drink: "Не выбран",
        dessert: "Не выбран"
    };

    const categoryMap = {
        soup: "soup",
        main: "main-course",
        salad: "salad",
        drink: "drink",
        dessert: "dessert"
    };

    for (const key in categories) {
        const keyword = cart.find(k => {
            const dish = window.dishes.find(d => d.keyword === k);
            return dish && dish.category === categoryMap[key];
        });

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

function removeFromCart(keyword) {
    cart = cart.filter(k => k !== keyword);
    localStorage.setItem('cart', JSON.stringify(cart));
    renderOrderComposition();
    renderOrderSummary();
}

const checkoutForm = document.getElementById('checkout-form');

if (checkoutForm) {
    checkoutForm.addEventListener('submit', async event => {
        event.preventDefault();
        const formData = new FormData(checkoutForm);

        const findKeyword = category => cart.find(keyword => {
            const dish = window.dishes.find(d => d.keyword === keyword);
            return dish && dish.category === category;
        });

        const toId = keyword => keyword
            ? window.dishes.find(dish => dish.keyword === keyword).id
            : null;

        const orderData = {
            full_name: formData.get('full_name'),
            email: formData.get('email'),
            subscribe: formData.get('subscribe') ? 1 : 0,
            phone: formData.get('phone'),
            delivery_address: formData.get('delivery_address'),
            delivery_type: formData.get('delivery_type'),
            delivery_time: formData.get('delivery_time') || null,
            comment: formData.get('comment'),
            soup_id: toId(findKeyword('soup')),
            main_course_id: toId(findKeyword('main-course')),
            salad_id: toId(findKeyword('salad')),
            drink_id: toId(findKeyword('drink')),
            dessert_id: toId(findKeyword('dessert'))
        };

        try {
            const url = `https://web-basics-api-gagashaggy.msk1.amvera.tech/labs/api/orders?api_key=${encodeURIComponent(dishesApiKey)}`;

            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData)
            });

            if (response.ok) {
                alert("Заказ успешно оформлен!");
                localStorage.removeItem('cart');
                window.location.href = 'index.html';
            } else {
                const error = await response.json();
                alert("Ошибка сервера: " + (error.error || "Неизвестная ошибка"));
            }
        } catch (error) {
            alert("Ошибка отправки: " + error.message);
        }
    });
}