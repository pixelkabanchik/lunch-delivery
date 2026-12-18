async function loadDishes() {
    try {
        const url = "https://web-basics-api-gagashaggy.msk1.amvera.tech/labs/api/dishes/default?api_key=390ed67d-64e0-30b6-9510-178188e8e0cb";
        
        const response = await fetch(url);
        
        if (!response.ok) {
            console.error("Сервер вернул ошибку со статусом:", response.status);
            throw new Error(`Ошибка при загрузке данных: ${response.status}`);
        }

        const data = await response.json();
        console.log("Данные с сервера:", data);
        
        window.dishes = data; 
        
        // [ЛАБА 8] ВАЖНО: Без этой строки страница order.html не узнает, что данные загружены
        window.dispatchEvent(new Event('dishesLoaded'));

        // Запускаем отрисовку на странице lunch.html
        if (document.querySelector('#soup-section')) {
            initPage(); 
        }

    } catch (error) {
        console.error("Не удалось загрузить блюда:", error);
        alert("Ошибка загрузки меню. Проверьте интернет или API-ключ.");
    }
}

loadDishes();