const filters = {
    soup: [
        { kind: "fish", label: "Рыбный" },
        { kind: "meat", label: "Мясной" },
        { kind: "veg", label: "Вегетарианский" }
    ],
    main: [
        { kind: "fish", label: "Рыбное" },
        { kind: "meat", label: "Мясное" },
        { kind: "veg", label: "Вегетарианское" }
    ],
    salad: [
        { kind: "fish", label: "Рыбный" },
        { kind: "meat", label: "Мясной" },
        { kind: "veg", label: "Вегетарианский" }
    ],
    drink: [
        { kind: "cold", label: "Холодный" },
        { kind: "hot", label: "Горячий" }
    ],
    dessert: [
        { kind: "small", label: "Маленькая порция" },
        { kind: "medium", label: "Средняя порция" },
        { kind: "large", label: "Большая порция" }
    ]
};

const lunchCombos = [
    { id: "combo1", name: "Ланч №1", items: ["soup", "main", "salad", "drink"] },
    { id: "combo2", name: "Ланч №2", items: ["soup", "main", "drink"] },
    { id: "combo3", name: "Ланч №3", items: ["soup", "salad", "drink"] },
    { id: "combo4", name: "Ланч №4", items: ["main", "salad", "drink"] },
    { id: "combo5", name: "Ланч №5", items: ["main", "drink"] }
];

function createDishCard(dish) {
    return `
        <div class="dish" data-dish="${dish.keyword}" data-kind="${dish.kind}">
            <p class="price">${dish.price} ₽</p>
            <p class="name">${dish.name}</p>
            <p class="weight">${dish.count}</p>
            <button>Добавить</button>
        </div>
    `;
}

function createFilters(category) {
    return filters[category].map(filter =>
        `<button class="filter-btn" data-kind="${filter.kind}">${filter.label}</button>`
    ).join("");
}

function createComboCard(combo) {
    return `
        <div class="combo">
            <h3>${combo.name}</h3>
            <div class="combo-items">
                <img src="images/${combo.id}.jpg" alt="${combo.name}"
                     onerror="this.onerror=null; this.src='images/lunch.jpg'">
            </div>
            <p class="combo-dessert">Можно добавить десерт</p>
        </div>
    `;
}

function initPage() {
    const sortedDishes = [...window.dishes].sort((a, b) => a.name.localeCompare(b.name));

    const categoryMap = {
        soup: "soup",
        main: "main-course",
        salad: "salad",
        drink: "drink",
        dessert: "dessert"
    };

    for (const [htmlCategory, serverCategory] of Object.entries(categoryMap)) {
        const section = document.querySelector(`#${htmlCategory}-section`);
        if (!section) continue;

        const dishesContainer = section.querySelector(".dishes");
        const filtersContainer = section.querySelector(".filters");

        if (filtersContainer && filters[htmlCategory]) {
            filtersContainer.innerHTML = createFilters(htmlCategory);
        }

        if (dishesContainer) {
            dishesContainer.innerHTML = "";
            const categoryDishes = sortedDishes.filter(dish => dish.category === serverCategory);

            categoryDishes.forEach(dish => {
                dishesContainer.insertAdjacentHTML("beforeend", createDishCard(dish));
                dishesContainer.lastElementChild.prepend(createDishImage(dish));
            });
        }
    }

    const combosSection = document.querySelector("#combos .combos-list");

    if (combosSection) {
        combosSection.innerHTML = "";
        lunchCombos.forEach(combo => {
            combosSection.insertAdjacentHTML("beforeend", createComboCard(combo));
        });
    }
}