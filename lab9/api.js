const dishesApiKey = "390ed67d-64e0-30b6-9510-178188e8e0cb";
const dishesApiUrl = "https://web-basics-api-gagashaggy.msk1.amvera.tech/labs/api/dishes/default";

const backupImageBase =
    "https://raw.githubusercontent.com/Alie-nek/food-construct/d43f0851aab99d612f5bf24312a53715c9d5341c/images/";

let dishesImageOrigin = new URL(dishesApiUrl).origin;

const localDishImages = {
    gazpacho: "soup6.jpg",
    mushroom_soup: "soup2.jpg",
    tom_yum: "soup1.jpg",
    caesar_chicken: "salad1.jpg",
    caprese: "salad4.jpg",
    tuna_salad: "salad6.jpg",
    orange_juice: "drink3.jpg",
    cheesecake: "dessert1.jpg"
};

const backupDishImages = {
    gazpacho: "gaspacho.jpg",
    mushroom_soup: "mushroom.jpeg",
    norwegian_soup: "norway.jpg",
    ramen: "ramen.jpg",
    tom_yum: "tomyam.jpg",
    chicken_soup: "chiken.jpg",

    fried_potatoes_with_mushrooms: "potato.jpg",
    lasagna: "lasagna.jpg",
    chicken_cutlets_with_puree: "cutlet.jpeg",
    fish_cutlet_with_rice: "fish.jpg",
    margherita_pizza: "pizza.jpg",
    shrimp_pasta: "pasta.jpg",

    korean_salad: "korea.jpg",
    caesar_chicken: "cezar.jpg",
    caprese: "capreze.jpg",
    tuna_salad: "tuna.jpg",
    fries_caesar: "frenchfries.jpg",
    fries_ketchup: "ketchup.jpg",

    orange_juice: "orange.jpg",
    apple_juice: "apple.jpg",
    carrot_juice: "carrot.jpg",
    cappuccino: "cofee.jpg",
    green_tea: "green.jpg",
    black_tea: "tee.jpg",

    baklava: "pahlava.png",
    cheesecake: "cheesecake.jpg",
    chocolate_cheesecake: "chocolatecheese.jpg",
    chocolate_cake: "chocolate.jpg",
    donuts3: "three.jpg",
    donuts6: "seven.jpg"
};

function getServerImageUrls(image) {
    if (typeof image !== "string" || !image.trim()) return [];

    try {
        const url = new URL(image.trim(), dishesImageOrigin);

        if (url.protocol === "http:" && window.location.protocol === "https:") {
            url.protocol = "https:";
        }

        if (url.protocol !== "https:" && url.protocol !== "http:") return [];

        if (url.origin === dishesImageOrigin && url.pathname.startsWith("/images/")) {
            const labsUrl = new URL(url);
            labsUrl.pathname = "/labs" + labsUrl.pathname;
            return [url.href, labsUrl.href];
        }

        return [url.href];
    } catch {
        return [];
    }
}

function createDishImage(dish) {
    const img = document.createElement("img");
    img.alt = dish.name;

    const keyword = dish.keyword;
    const sources = getServerImageUrls(dish.image);

    if (Object.hasOwn(localDishImages, keyword)) {
        sources.push("images/" + localDishImages[keyword]);
    }

    if (Object.hasOwn(backupDishImages, keyword)) {
        sources.push(backupImageBase + backupDishImages[keyword]);
    }

    sources.push("images/lunch.jpg");

    let nextSource = 0;

    function loadNextImage() {
        if (nextSource < sources.length) {
            img.src = sources[nextSource++];
        }
    }

    img.addEventListener("error", loadNextImage);
    loadNextImage();

    return img;
}

async function loadDishes() {
    try {
        const url = new URL(dishesApiUrl);
        url.searchParams.set("api_key", dishesApiKey);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Ошибка при загрузке данных: ${response.status}`);
        }

        window.dishes = await response.json();
        dishesImageOrigin = new URL(response.url || url.href).origin;

        window.dispatchEvent(new Event("dishesLoaded"));

        if (document.querySelector("#soup-section")) {
            initPage();
        }
    } catch (error) {
        console.error("Не удалось загрузить блюда:", error);
        alert("Ошибка загрузки меню. Проверьте интернет или API-ключ.");
    }
}

loadDishes();