// [ЛАБА 9] Скрипт для страницы истории заказов

let allOrders = [];
let allDishes = [];

// Когда данные о блюдах загрузились (событие из api.js)
window.addEventListener('dishesLoaded', () => {
    allDishes = window.dishes; // Сохраняем блюда для расшифровки ID
    loadOrders(); // Запускаем загрузку заказов
});

// 1. ЗАГРУЗКА ЗАКАЗОВ С СЕРВЕРА
async function loadOrders() {
    const container = document.getElementById('orders-list');
    container.innerHTML = '<p>Загрузка...</p>';

    try {
        const apiKey = "390ed67d-64e0-30b6-9510-178188e8e0cb";
        const response = await fetch(`https://web-basics-api-gagashaggy.msk1.amvera.tech/labs/api/orders?api_key=${apiKey}`);
        
        if (!response.ok) throw new Error("Ошибка при загрузке заказов");
        
        let orders = await response.json();
        
        // Сортируем по убыванию даты (сначала новые)
        orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        allOrders = orders;

        renderOrders(orders);
    } catch (error) {
        console.error(error);
        container.innerHTML = '<p>Ошибка загрузки заказов. Попробуйте позже.</p>';
    }
}

// 2. ОТРИСОВКА СПИСКА ЗАКАЗОВ
function renderOrders(orders) {
    const container = document.getElementById('orders-list');
    container.innerHTML = '';

    if (orders.length === 0) {
        container.innerHTML = '<p>У вас пока нет заказов.</p>';
        return;
    }

    orders.forEach((order, index) => {
        // Собираем названия блюд
        const dishIds = [order.soup_id, order.main_course_id, order.salad_id, order.drink_id, order.dessert_id].filter(id => id !== null);
        const dishNames = dishIds.map(id => {
            const dish = allDishes.find(d => d.id === id);
            return dish ? dish.name : 'Неизвестное блюдо';
        }).join(', ');

        // Считаем стоимость
        const totalPrice = dishIds.reduce((sum, id) => {
            const dish = allDishes.find(d => d.id === id);
            return sum + (dish ? dish.price : 0);
        }, 0);

        // Дата и время
        const date = new Date(order.created_at).toLocaleDateString('ru-RU');
        const timeText = order.delivery_type === 'by_time' ? order.delivery_time : 'Как можно скорее (с 7:00 до 23:00)';

        container.insertAdjacentHTML('beforeend', `
            <div class="order-card">
                <div class="order-header">
                    <span>Заказ №${index + 1} от ${date}</span>
                    <span>${totalPrice} ₽</span>
                </div>
                <p><strong>Состав:</strong> ${dishNames}</p>
                <p><strong>Доставка:</strong> ${timeText}</p>
                <div class="order-actions">
                    <button onclick="openDetails(${order.id})">Подробнее</button>
                    <button onclick="openEdit(${order.id})">Редактировать</button>
                    <button onclick="openDelete(${order.id})">Удалить</button>
                </div>
            </div>
        `);
    });
}

// 3. МОДАЛЬНЫЕ ОКНА
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function openDetails(id) {
    const order = allOrders.find(o => o.id === id);
    if (!order) return;

    // Собираем инфу о блюдах
    const dishIds = [order.soup_id, order.main_course_id, order.salad_id, order.drink_id, order.dessert_id].filter(i => i !== null);
    const dishesHtml = dishIds.map(dishId => {
        const dish = allDishes.find(d => d.id === dishId);
        return dish ? `<li>${dish.name} — ${dish.price} ₽</li>` : '';
    }).join('');

    document.getElementById('details-content').innerHTML = `
        <p><strong>Имя:</strong> ${order.full_name}</p>
        <p><strong>Телефон:</strong> ${order.phone}</p>
        <p><strong>Email:</strong> ${order.email}</p>
        <p><strong>Адрес:</strong> ${order.delivery_address}</p>
        <p><strong>Состав:</strong></p>
        <ul>${dishesHtml}</ul>
        <p><strong>Комментарий:</strong> ${order.comment || 'Нет'}</p>
    `;
    document.getElementById('modal-details').style.display = 'flex';
}

function openEdit(id) {
    const order = allOrders.find(o => o.id === id);
    if (!order) return;

    document.getElementById('edit-id').value = order.id;
    document.getElementById('edit-name').value = order.full_name;
    document.getElementById('edit-email').value = order.email;
    document.getElementById('edit-phone').value = order.phone;
    document.getElementById('edit-address').value = order.delivery_address;
    document.getElementById('edit-comment').value = order.comment || '';

    // Радиокнопки
    const radioNow = document.querySelector('input[name="edit-delivery-type"][value="now"]');
    const radioTime = document.querySelector('input[name="edit-delivery-type"][value="by_time"]');
    
    if (order.delivery_type === 'now') {
        radioNow.checked = true;
    } else {
        radioTime.checked = true;
        document.getElementById('edit-time').value = order.delivery_time || '';
    }

    document.getElementById('modal-edit').style.display = 'flex';
}

function openDelete(id) {
    document.getElementById('delete-id').value = id;
    document.getElementById('modal-delete').style.display = 'flex';
}

// 4. ОТПРАВКА ДАННЫХ (РЕДАКТИРОВАНИЕ)
document.getElementById('edit-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-id').value;
    const deliveryType = document.querySelector('input[name="edit-delivery-type"]:checked').value;
    
    const updatedData = {
        full_name: document.getElementById('edit-name').value,
        email: document.getElementById('edit-email').value,
        phone: document.getElementById('edit-phone').value,
        delivery_address: document.getElementById('edit-address').value,
        delivery_type: deliveryType,
        delivery_time: deliveryType === 'by_time' ? document.getElementById('edit-time').value : null,
        comment: document.getElementById('edit-comment').value
    };

    try {
        const apiKey = "390ed67d-64e0-30b6-9510-178188e8e0cb";
        const response = await fetch(`https://web-basics-api-gagashaggy.msk1.amvera.tech/labs/api/orders/${id}?api_key=${apiKey}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        });

        if (response.ok) {
            closeModal('modal-edit');
            alert('Заказ успешно изменён');
            loadOrders(); // Обновляем список
        } else {
            const err = await response.json();
            alert('Ошибка: ' + (err.error || 'Не удалось изменить'));
        }
    } catch (error) {
        alert('Ошибка отправки: ' + error.message);
    }
});

// 5. УДАЛЕНИЕ
document.getElementById('confirm-delete-btn').addEventListener('click', async () => {
    const id = document.getElementById('delete-id').value;
    try {
        const apiKey = "390ed67d-64e0-30b6-9510-178188e8e0cb";
        const response = await fetch(`https://web-basics-api-gagashaggy.msk1.amvera.tech/labs/api/orders/${id}?api_key=${apiKey}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            closeModal('modal-delete');
            alert('Заказ успешно удалён');
            loadOrders(); // Обновляем список
        } else {
            alert('Ошибка при удалении');
        }
    } catch (error) {
        alert('Ошибка отправки: ' + error.message);
    }
});