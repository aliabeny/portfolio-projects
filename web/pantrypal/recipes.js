/*
 * PantryPal recipe collection.
 *
 * To add a recipe, copy an entry and give it a unique `id`. The category and
 * dietary filters are built from this data, so new values appear on their own.
 *
 *   minutes      hands-on and cooking time
 *   extraTime    optional note for unattended time, such as chilling
 *   ingredients  { amount, name }; only `name` is searched
 *   art          how plate-art.js draws the dish (see the notes in that file)
 */
const RECIPES = [
  {
    id: "garlic-spaghetti",
    name: "Garlic chili spaghetti",
    description: "Spaghetti tossed in olive oil with golden garlic and a little heat.",
    category: "Dinner",
    minutes: 20,
    servings: 2,
    diets: ["Vegetarian", "Vegan", "Dairy-free"],
    ingredients: [
      { amount: "200 g", name: "dried spaghetti (egg-free)" },
      { amount: "5 tbsp", name: "olive oil" },
      { amount: "5 cloves", name: "garlic, thinly sliced" },
      { amount: "1/2 tsp", name: "chili flakes" },
      { amount: "A handful", name: "fresh parsley, chopped" }
    ],
    steps: [
      "Cook the spaghetti in salted water following the packet. Save a cup of the cooking water, then drain.",
      "Warm the oil and garlic in a wide pan over low heat for 3 minutes, until pale gold. Stir in the chili flakes.",
      "Add the spaghetti and a splash of the cooking water. Toss until glossy, then stir in the parsley."
    ],
    art: {
      vessel: "bowl",
      food: "noodles",
      base: "#e3b65c",
      pieces: [
        { shape: "dot", color: "#c0331f", count: 14, size: 2 },
        { shape: "leaf", color: "#3d7a4a", count: 12, size: 6 }
      ]
    }
  },
  {
    id: "tomato-scrambled-eggs",
    name: "Tomato scrambled eggs",
    description: "Soft scrambled eggs folded through onions and tomatoes cooked down until sweet.",
    category: "Breakfast",
    minutes: 15,
    servings: 2,
    diets: ["Vegetarian", "Gluten-free", "Dairy-free"],
    ingredients: [
      { amount: "2 tbsp", name: "vegetable oil" },
      { amount: "1", name: "onion, chopped" },
      { amount: "3", name: "tomatoes, chopped" },
      { amount: "4", name: "eggs, beaten" },
      { amount: "1/4 tsp", name: "salt" }
    ],
    steps: [
      "Heat the oil in a frying pan over medium heat and cook the onion for 5 minutes, until soft.",
      "Add the tomatoes and salt and cook for 5 minutes, until most of the liquid has gone.",
      "Pour in the eggs and stir gently for 2 to 3 minutes, until set."
    ],
    art: {
      vessel: "skillet",
      base: "#f3c64a",
      pieces: [
        { shape: "chunk", color: "#f9dc7c", count: 14, size: 9 },
        { shape: "chunk", color: "#d8402c", count: 9, size: 7 },
        { shape: "leaf", color: "#3d7a4a", count: 8, size: 5 }
      ]
    }
  },
  {
    id: "shakshuka",
    name: "Skillet shakshuka",
    description: "Eggs poached in a cumin-spiced tomato and pepper sauce, served straight from the pan.",
    category: "Breakfast",
    minutes: 30,
    servings: 2,
    diets: ["Vegetarian", "Gluten-free", "Dairy-free"],
    ingredients: [
      { amount: "2 tbsp", name: "olive oil" },
      { amount: "1", name: "onion, sliced" },
      { amount: "1", name: "red bell pepper, sliced" },
      { amount: "3 cloves", name: "garlic, sliced" },
      { amount: "1 tsp", name: "ground cumin" },
      { amount: "1 tsp", name: "smoked paprika" },
      { amount: "400 g can", name: "chopped tomatoes" },
      { amount: "4", name: "eggs" },
      { amount: "A handful", name: "fresh parsley, chopped" }
    ],
    steps: [
      "Warm the oil in a wide skillet over medium heat. Cook the onion and pepper for 10 minutes, until soft.",
      "Stir in the garlic, cumin and paprika for 1 minute, then add the tomatoes and a good pinch of salt. Simmer for 8 minutes, until thick.",
      "Make four hollows in the sauce and crack an egg into each. Cover and cook for 6 to 8 minutes, until the whites are set.",
      "Scatter over the parsley and serve from the pan."
    ],
    art: {
      vessel: "skillet",
      base: "#cf3f2a",
      pieces: [
        { shape: "strip", color: "#e8693f", count: 12, size: 8 },
        { shape: "egg", color: "#ffffff", count: 4, size: 16, spread: 0.98 },
        { shape: "leaf", color: "#3d7a4a", count: 12, size: 6 }
      ]
    }
  },
  {
    id: "banana-oat-pancakes",
    name: "Banana oat pancakes",
    description: "A blender batter of oats, banana and egg that cooks into small, tender pancakes.",
    category: "Breakfast",
    minutes: 20,
    servings: 2,
    diets: ["Vegetarian"],
    ingredients: [
      { amount: "100 g", name: "rolled oats" },
      { amount: "1", name: "ripe banana" },
      { amount: "2", name: "eggs" },
      { amount: "100 ml", name: "milk" },
      { amount: "1 tsp", name: "baking powder" },
      { amount: "1/2 tsp", name: "ground cinnamon" },
      { amount: "1 tbsp", name: "butter, for the pan" },
      { amount: "A handful", name: "blueberries, to serve" }
    ],
    steps: [
      "Blend the oats to a coarse flour. Add the banana, eggs, milk, baking powder, cinnamon and a pinch of salt, and blend until smooth.",
      "Let the batter stand for 5 minutes to thicken.",
      "Melt a little butter in a frying pan over medium-low heat. Cook small ladlefuls for about 2 minutes on each side, until golden.",
      "Stack and serve with the blueberries."
    ],
    art: {
      vessel: "plate",
      food: "stack",
      base: "#d99a4e",
      pieces: [
        { shape: "slice", color: "#f7e3a1", count: 4, size: 10, spread: 0.45 },
        { shape: "dot", color: "#3b4a8c", count: 9, size: 5, spread: 0.85 }
      ]
    }
  },
  {
    id: "overnight-oats",
    name: "Berry overnight oats",
    description: "Oats and chia left to soak in oat milk, topped with berries in the morning.",
    category: "Breakfast",
    minutes: 10,
    extraTime: "plus overnight chilling",
    servings: 2,
    diets: ["Vegetarian", "Vegan", "Dairy-free"],
    ingredients: [
      { amount: "100 g", name: "rolled oats" },
      { amount: "2 tbsp", name: "chia seeds" },
      { amount: "300 ml", name: "oat milk" },
      { amount: "1 tbsp", name: "maple syrup" },
      { amount: "1/2 tsp", name: "vanilla extract" },
      { amount: "150 g", name: "mixed berries" },
      { amount: "2 tbsp", name: "pumpkin seeds" }
    ],
    steps: [
      "Stir the oats, chia seeds, oat milk, maple syrup and vanilla together in a bowl or two jars.",
      "Wait 5 minutes, stir again to break up any clumps of chia, then cover and chill overnight.",
      "Loosen with a splash of oat milk if needed, then top with the berries and pumpkin seeds."
    ],
    art: {
      vessel: "bowl",
      base: "#efe3cd",
      pieces: [
        { shape: "dot", color: "#d9c7a4", count: 26, size: 4 },
        { shape: "dot", color: "#4a3f86", count: 11, size: 7, spread: 0.8 },
        { shape: "dot", color: "#c92f4e", count: 8, size: 8, spread: 0.7 },
        { shape: "leaf", color: "#6f9448", count: 9, size: 5 }
      ]
    }
  },
  {
    id: "avocado-toast",
    name: "Chili lime avocado toast",
    description: "Crushed avocado sharpened with lime on crisp sourdough, with tomatoes for juice.",
    category: "Breakfast",
    minutes: 10,
    servings: 2,
    diets: ["Vegetarian", "Vegan", "Dairy-free"],
    ingredients: [
      { amount: "2 thick slices", name: "sourdough bread" },
      { amount: "1", name: "ripe avocado" },
      { amount: "1/2", name: "lime, juiced" },
      { amount: "8", name: "cherry tomatoes, halved" },
      { amount: "1/2 tsp", name: "chili flakes" },
      { amount: "1 tbsp", name: "olive oil" }
    ],
    steps: [
      "Toast the bread until well browned at the edges.",
      "Crush the avocado with the lime juice and a pinch of salt, leaving some texture.",
      "Spread over the toast, press in the tomatoes, then finish with the chili flakes and olive oil."
    ],
    art: {
      vessel: "board",
      food: "toast",
      base: "#9dbb4f",
      pieces: [
        { shape: "slice", color: "#dc4334", count: 5, size: 8 },
        { shape: "dot", color: "#a32018", count: 10, size: 1.8 }
      ]
    }
  },
  {
    id: "red-lentil-soup",
    name: "Red lentil soup",
    description: "A thick, lemony soup that needs no soaking and very little chopping.",
    category: "Lunch",
    minutes: 35,
    servings: 4,
    diets: ["Vegetarian", "Vegan", "Gluten-free", "Dairy-free"],
    ingredients: [
      { amount: "2 tbsp", name: "olive oil" },
      { amount: "1", name: "onion, chopped" },
      { amount: "2", name: "carrots, chopped" },
      { amount: "3 cloves", name: "garlic, chopped" },
      { amount: "2 tsp", name: "ground cumin" },
      { amount: "250 g", name: "red lentils, rinsed" },
      { amount: "1.2 litres", name: "gluten-free vegetable stock" },
      { amount: "1", name: "lemon, juiced" },
      { amount: "A handful", name: "fresh cilantro (coriander), chopped" }
    ],
    steps: [
      "Heat the oil in a large pan and cook the onion and carrots over medium heat for 8 minutes.",
      "Add the garlic and cumin and stir for 1 minute.",
      "Add the lentils and stock, bring to the boil, then simmer for 20 minutes, until the lentils collapse.",
      "Blend some or all of the soup, stir in the lemon juice, season, and top with the cilantro."
    ],
    art: {
      vessel: "bowl",
      base: "#e58a2f",
      pieces: [
        { shape: "ring", color: "#f3b25f", count: 3, size: 20, spread: 0.4 },
        { shape: "dot", color: "#c9641a", count: 14, size: 3 },
        { shape: "leaf", color: "#3d7a4a", count: 9, size: 7, spread: 0.6 }
      ]
    }
  },
  {
    id: "chickpea-cucumber-salad",
    name: "Chickpea cucumber salad",
    description: "Canned chickpeas, crunchy vegetables and herbs in a sharp lemon dressing.",
    category: "Lunch",
    minutes: 15,
    servings: 2,
    diets: ["Vegetarian", "Vegan", "Gluten-free", "Dairy-free"],
    ingredients: [
      { amount: "400 g can", name: "chickpeas, drained and rinsed" },
      { amount: "1", name: "cucumber, sliced" },
      { amount: "200 g", name: "cherry tomatoes, halved" },
      { amount: "1/2", name: "red onion, thinly sliced" },
      { amount: "A large handful", name: "fresh parsley, chopped" },
      { amount: "3 tbsp", name: "olive oil" },
      { amount: "1", name: "lemon, juiced" }
    ],
    steps: [
      "Soak the onion in cold water for 5 minutes to soften its bite, then drain.",
      "Whisk the olive oil and lemon juice with a pinch of salt in a large bowl.",
      "Add the chickpeas, cucumber, tomatoes, onion and parsley. Toss well and serve."
    ],
    art: {
      vessel: "bowl",
      base: "#dfe8c4",
      pieces: [
        { shape: "slice", color: "#7fb069", count: 9, size: 12 },
        { shape: "dot", color: "#e0b567", count: 17, size: 6 },
        { shape: "slice", color: "#dc4334", count: 7, size: 8, spread: 0.85 },
        { shape: "leaf", color: "#3d7a4a", count: 10, size: 6 }
      ]
    }
  },
  {
    id: "tuna-white-bean-salad",
    name: "Tuna and white bean salad",
    description: "A filling lunch made almost entirely from cans, brightened with red onion and lemon.",
    category: "Lunch",
    minutes: 10,
    servings: 2,
    diets: ["Gluten-free", "Dairy-free"],
    ingredients: [
      { amount: "400 g can", name: "white beans, drained and rinsed" },
      { amount: "145 g can", name: "tuna in olive oil" },
      { amount: "1/2", name: "red onion, thinly sliced" },
      { amount: "1", name: "celery stick, sliced" },
      { amount: "1 tbsp", name: "capers" },
      { amount: "1/2", name: "lemon, juiced" },
      { amount: "2 handfuls", name: "arugula (rocket)" }
    ],
    steps: [
      "Tip the tuna and its oil into a bowl and break it into large flakes.",
      "Fold in the beans, onion, celery, capers and lemon juice. Season with black pepper.",
      "Serve over the arugula."
    ],
    art: {
      vessel: "plate",
      base: "#b9cf8d",
      pieces: [
        { shape: "leaf", color: "#4c8a3f", count: 13, size: 10 },
        { shape: "dot", color: "#f6efdc", count: 14, size: 6 },
        { shape: "chunk", color: "#d8a08a", count: 8, size: 8, spread: 0.8 },
        { shape: "ring", color: "#8f3d73", count: 5, size: 8, spread: 0.85 }
      ]
    }
  },
  {
    id: "peanut-noodles",
    name: "Peanut sesame noodles",
    description: "Noodles tossed in a glossy peanut sauce that comes together while the water boils.",
    category: "Lunch",
    minutes: 20,
    servings: 2,
    diets: ["Vegetarian", "Vegan", "Dairy-free"],
    ingredients: [
      { amount: "200 g", name: "wheat noodles (egg-free)" },
      { amount: "3 tbsp", name: "smooth peanut butter" },
      { amount: "2 tbsp", name: "soy sauce" },
      { amount: "1 tbsp", name: "rice vinegar" },
      { amount: "1 tbsp", name: "maple syrup" },
      { amount: "1 tsp", name: "toasted sesame oil" },
      { amount: "1", name: "carrot, cut into matchsticks" },
      { amount: "2", name: "spring onions, sliced" },
      { amount: "1 tbsp", name: "sesame seeds" }
    ],
    steps: [
      "Cook the noodles following the packet, saving a cup of the cooking water. Rinse the noodles and drain.",
      "Whisk the peanut butter, soy sauce, vinegar, maple syrup and sesame oil. Thin with 3 to 4 tablespoons of the warm cooking water.",
      "Toss the noodles and carrot in the sauce, then top with the spring onions and sesame seeds."
    ],
    art: {
      vessel: "bowl",
      food: "noodles",
      base: "#c98a45",
      pieces: [
        { shape: "strip", color: "#ee7f2d", count: 9, size: 9, spread: 0.8 },
        { shape: "ring", color: "#5d9a4b", count: 9, size: 4.5, spread: 0.8 },
        { shape: "dot", color: "#fff3d6", count: 18, size: 1.8 }
      ]
    }
  },
  {
    id: "jollof-rice",
    name: "Party-style jollof rice",
    description: "Long-grain rice steamed in a fried tomato and pepper base until every grain is stained red.",
    category: "Dinner",
    minutes: 60,
    servings: 6,
    diets: ["Vegetarian", "Vegan", "Gluten-free", "Dairy-free"],
    ingredients: [
      { amount: "3", name: "red bell peppers" },
      { amount: "4", name: "plum tomatoes" },
      { amount: "1", name: "scotch bonnet pepper" },
      { amount: "2", name: "onions, one roughly cut and one sliced" },
      { amount: "100 ml", name: "vegetable oil" },
      { amount: "3 tbsp", name: "tomato paste" },
      { amount: "2 tsp", name: "curry powder" },
      { amount: "1 tsp", name: "dried thyme" },
      { amount: "2", name: "bay leaves" },
      { amount: "500 g", name: "long-grain parboiled rice, rinsed" },
      { amount: "600 ml", name: "gluten-free vegetable stock" }
    ],
    steps: [
      "Blend the bell peppers, tomatoes, scotch bonnet and the roughly cut onion until smooth.",
      "Heat the oil in a heavy pot and fry the sliced onion until golden. Add the tomato paste and fry for 3 minutes.",
      "Add the blended peppers, curry powder, thyme, bay leaves and salt. Cook over medium heat for 15 minutes, until the oil rises to the top.",
      "Stir in the rice and stock. Bring to a simmer, cover tightly and cook over low heat for 30 minutes, stirring once halfway.",
      "Rest for 5 minutes with the lid on, take out the bay leaves, then fluff and serve."
    ],
    art: {
      vessel: "plate",
      base: "#d4532a",
      pieces: [
        { shape: "strip", color: "#ef8a4a", count: 48, size: 4 },
        { shape: "ring", color: "#f6d9b8", count: 4, size: 8, spread: 0.7 },
        { shape: "leaf", color: "#557a35", count: 3, size: 10, spread: 0.5 }
      ]
    }
  },
  {
    id: "lemon-chicken-traybake",
    name: "Lemon chicken traybake",
    description: "Chicken thighs roasted over potatoes so the potatoes catch all the juices.",
    category: "Dinner",
    minutes: 55,
    servings: 4,
    diets: ["Gluten-free", "Dairy-free"],
    ingredients: [
      { amount: "8", name: "bone-in chicken thighs" },
      { amount: "700 g", name: "baby potatoes, halved" },
      { amount: "2", name: "lemons, one juiced and one sliced" },
      { amount: "5 cloves", name: "garlic, crushed" },
      { amount: "3 tbsp", name: "olive oil" },
      { amount: "2 tsp", name: "dried oregano" },
      { amount: "200 g", name: "green beans, trimmed" }
    ],
    steps: [
      "Heat the oven to 220 C (425 F). Mix the lemon juice, garlic, oil and oregano with plenty of salt and pepper.",
      "Toss the chicken, potatoes and lemon slices in the mixture and spread over a large tray, chicken skin side up.",
      "Roast for 30 minutes. Tuck the green beans around the chicken and roast for 12 to 15 minutes more.",
      "The chicken is ready when the thickest part reaches 74 C (165 F) and the juices run clear."
    ],
    art: {
      vessel: "tray",
      base: "#aeb8c4",
      pieces: [
        { shape: "dot", color: "#efcf7c", count: 14, size: 8 },
        { shape: "strip", color: "#4f8f45", count: 13, size: 11 },
        { shape: "chunk", color: "#c27a36", count: 5, size: 15, spread: 1.05 },
        { shape: "slice", color: "#f4d23c", count: 5, size: 9, spread: 1 }
      ]
    }
  },
  {
    id: "coconut-chickpea-curry",
    name: "Coconut chickpea curry",
    description: "A creamy weeknight curry built from cans, finished with a whole bag of spinach.",
    category: "Dinner",
    minutes: 35,
    servings: 4,
    diets: ["Vegetarian", "Vegan", "Gluten-free", "Dairy-free"],
    ingredients: [
      { amount: "2 tbsp", name: "coconut oil" },
      { amount: "1", name: "onion, chopped" },
      { amount: "3 cloves", name: "garlic, grated" },
      { amount: "A thumb", name: "fresh ginger, grated" },
      { amount: "2 tbsp", name: "curry powder" },
      { amount: "400 g can", name: "chopped tomatoes" },
      { amount: "400 ml can", name: "coconut milk" },
      { amount: "2 x 400 g cans", name: "chickpeas, drained" },
      { amount: "200 g", name: "spinach" }
    ],
    steps: [
      "Melt the coconut oil in a deep pan and cook the onion for 8 minutes, until golden.",
      "Add the garlic, ginger and curry powder and stir for 1 minute.",
      "Pour in the tomatoes and coconut milk, add the chickpeas and simmer for 15 minutes.",
      "Stir in the spinach a handful at a time until wilted, then season."
    ],
    art: {
      vessel: "bowl",
      base: "#e0a02f",
      pieces: [
        { shape: "ring", color: "#f7e2b3", count: 3, size: 17, spread: 0.55 },
        { shape: "dot", color: "#f0cf87", count: 19, size: 6.5 },
        { shape: "leaf", color: "#2f6b3c", count: 11, size: 9 }
      ]
    }
  },
  {
    id: "mushroom-risotto",
    name: "Mushroom risotto",
    description: "Slow-stirred rice with browned mushrooms, thyme and plenty of hard cheese.",
    category: "Dinner",
    minutes: 45,
    servings: 3,
    diets: ["Vegetarian", "Gluten-free"],
    ingredients: [
      { amount: "400 g", name: "mushrooms, sliced" },
      { amount: "3 tbsp", name: "butter" },
      { amount: "1", name: "onion, finely chopped" },
      { amount: "2 cloves", name: "garlic, chopped" },
      { amount: "250 g", name: "risotto rice" },
      { amount: "1 litre", name: "hot gluten-free vegetable stock" },
      { amount: "1 tsp", name: "fresh thyme leaves" },
      { amount: "50 g", name: "vegetarian hard cheese, grated" }
    ],
    steps: [
      "Fry the mushrooms in half the butter over high heat until well browned. Set aside.",
      "Melt the rest of the butter over medium heat and soften the onion for 8 minutes. Add the garlic and rice and stir for 2 minutes.",
      "Add the stock a ladleful at a time, stirring often and waiting until each is absorbed. This takes about 20 minutes.",
      "When the rice is tender, stir in the mushrooms, thyme and cheese. Rest for 2 minutes before serving."
    ],
    art: {
      vessel: "plate",
      base: "#ecdcb4",
      pieces: [
        { shape: "strip", color: "#fbf3dc", count: 34, size: 4 },
        { shape: "mushroom", color: "#8a6240", count: 9, size: 10, spread: 0.85 },
        { shape: "leaf", color: "#5b7f3a", count: 8, size: 4.5 }
      ]
    }
  },
  {
    id: "black-bean-tacos",
    name: "Black bean tacos",
    description: "Smoky beans in warm corn tortillas with a quick cabbage and lime slaw.",
    category: "Dinner",
    minutes: 25,
    servings: 3,
    diets: ["Vegetarian", "Vegan", "Gluten-free", "Dairy-free"],
    ingredients: [
      { amount: "1 tbsp", name: "vegetable oil" },
      { amount: "2 x 400 g cans", name: "black beans, drained" },
      { amount: "2 tsp", name: "ground cumin" },
      { amount: "1 tsp", name: "smoked paprika" },
      { amount: "1/4", name: "red cabbage, finely shredded" },
      { amount: "2", name: "limes, juiced" },
      { amount: "1", name: "avocado, sliced" },
      { amount: "9 small", name: "corn tortillas" }
    ],
    steps: [
      "Toss the cabbage with half the lime juice and a pinch of salt. Leave to soften while you cook.",
      "Heat the oil and stir in the cumin and paprika for 30 seconds. Add the beans and 100 ml of water, then simmer for 8 minutes, crushing some of the beans.",
      "Stir the rest of the lime juice into the beans.",
      "Warm the tortillas in a dry pan and fill with the beans, slaw and avocado."
    ],
    art: {
      vessel: "plate",
      food: "taco",
      base: "#efc565",
      pieces: [
        { shape: "dot", color: "#33232e", count: 6, size: 4 },
        { shape: "strip", color: "#8f3d8a", count: 6, size: 6 },
        { shape: "leaf", color: "#8fb84a", count: 4, size: 6 }
      ]
    }
  },
  {
    id: "peanut-butter-cookies",
    name: "Four-ingredient peanut cookies",
    description: "Soft-centered cookies with no flour and no butter, mixed in one bowl.",
    category: "Dessert",
    minutes: 20,
    servings: 6,
    diets: ["Vegetarian", "Gluten-free", "Dairy-free"],
    ingredients: [
      { amount: "250 g", name: "peanut butter" },
      { amount: "150 g", name: "sugar" },
      { amount: "1", name: "egg" },
      { amount: "1/4 tsp", name: "salt" }
    ],
    steps: [
      "Heat the oven to 180 C (350 F) and line a baking tray.",
      "Mix everything to a stiff dough. Roll into 18 balls and space them out on the tray.",
      "Press each one flat with a fork, once in each direction.",
      "Bake for 9 to 11 minutes, until the edges are set. Cool on the tray, as they are fragile while warm."
    ],
    art: {
      vessel: "plate",
      food: "cookie",
      base: "#c98643",
      pieces: [{ shape: "dot", color: "#9a5f27", count: 5, size: 1.5 }]
    }
  },
  {
    id: "baked-cinnamon-apples",
    name: "Baked cinnamon apples",
    description: "Whole apples stuffed with walnuts and raisins, baked until they slump.",
    category: "Dessert",
    minutes: 50,
    servings: 4,
    diets: ["Vegetarian", "Vegan", "Gluten-free", "Dairy-free"],
    ingredients: [
      { amount: "4", name: "apples, cored" },
      { amount: "60 g", name: "walnuts, chopped" },
      { amount: "50 g", name: "raisins" },
      { amount: "3 tbsp", name: "maple syrup" },
      { amount: "2 tsp", name: "ground cinnamon" },
      { amount: "100 ml", name: "apple juice" }
    ],
    steps: [
      "Heat the oven to 180 C (350 F). Score a line around the middle of each apple so the skin does not burst.",
      "Mix the walnuts, raisins, maple syrup and cinnamon, and pack into the apples.",
      "Stand the apples in a baking dish, pour the juice around them and bake for 35 to 40 minutes, until soft.",
      "Spoon the syrup from the dish over the top."
    ],
    art: {
      vessel: "plate",
      food: "apple",
      base: "#c8362f",
      pieces: [
        { shape: "chunk", color: "#a86f3c", count: 4, size: 4 },
        { shape: "dot", color: "#4a2436", count: 3, size: 2.6 }
      ]
    }
  },
  {
    id: "mango-chia-pudding",
    name: "Mango coconut chia pudding",
    description: "Chia seeds set in coconut milk, with a layer of blended mango on top.",
    category: "Dessert",
    minutes: 10,
    extraTime: "plus 4 hours chilling",
    servings: 4,
    diets: ["Vegetarian", "Vegan", "Gluten-free", "Dairy-free"],
    ingredients: [
      { amount: "400 ml can", name: "coconut milk" },
      { amount: "6 tbsp", name: "chia seeds" },
      { amount: "2 tbsp", name: "maple syrup" },
      { amount: "2", name: "ripe mangoes, peeled and cubed" },
      { amount: "1", name: "lime, juiced" }
    ],
    steps: [
      "Whisk the coconut milk, chia seeds and maple syrup. Wait 10 minutes, then whisk again.",
      "Divide between four glasses and chill for at least 4 hours, until set.",
      "Blend most of the mango with the lime juice. Spoon over the puddings and top with the remaining cubes."
    ],
    art: {
      vessel: "bowl",
      base: "#f6b632",
      pieces: [
        { shape: "ring", color: "#fbd678", count: 2, size: 26, spread: 0.3 },
        { shape: "chunk", color: "#ee8f1c", count: 9, size: 8, spread: 0.65 },
        { shape: "dot", color: "#3a3340", count: 16, size: 1.8 },
        { shape: "leaf", color: "#4b8a4a", count: 3, size: 8, spread: 0.3 }
      ]
    }
  },
  {
    id: "roasted-chickpeas",
    name: "Crunchy roasted chickpeas",
    description: "Chickpeas roasted hard until they rattle, then tossed in paprika and salt.",
    category: "Snack",
    minutes: 40,
    servings: 4,
    diets: ["Vegetarian", "Vegan", "Gluten-free", "Dairy-free"],
    ingredients: [
      { amount: "2 x 400 g cans", name: "chickpeas, drained and rinsed" },
      { amount: "2 tbsp", name: "olive oil" },
      { amount: "1 tsp", name: "smoked paprika" },
      { amount: "1/2 tsp", name: "garlic powder" },
      { amount: "1/2 tsp", name: "salt" }
    ],
    steps: [
      "Heat the oven to 200 C (400 F). Dry the chickpeas very well in a clean towel, as any moisture stops them crisping.",
      "Toss with the oil and salt on a baking tray and roast for 30 to 35 minutes, shaking the tray twice.",
      "Toss in the paprika and garlic powder while hot. They crisp further as they cool."
    ],
    art: {
      vessel: "tray",
      base: "#8f9aa8",
      pieces: [
        { shape: "dot", color: "#d7963f", count: 34, size: 7 },
        { shape: "dot", color: "#e9b565", count: 22, size: 6 },
        { shape: "dot", color: "#a83a1c", count: 26, size: 1.6 }
      ]
    }
  },
  {
    id: "hummus",
    name: "Hummus with vegetable sticks",
    description: "Smooth, lemony hummus from canned chickpeas, with raw vegetables for scooping.",
    category: "Snack",
    minutes: 10,
    servings: 4,
    diets: ["Vegetarian", "Vegan", "Gluten-free", "Dairy-free"],
    ingredients: [
      { amount: "400 g can", name: "chickpeas, drained" },
      { amount: "4 tbsp", name: "tahini" },
      { amount: "1", name: "lemon, juiced" },
      { amount: "1 small clove", name: "garlic" },
      { amount: "3 tbsp", name: "ice-cold water" },
      { amount: "1 tbsp", name: "olive oil" },
      { amount: "2", name: "carrots, cut into sticks" },
      { amount: "1", name: "cucumber, cut into sticks" }
    ],
    steps: [
      "Blend the tahini, lemon juice, garlic and a good pinch of salt until pale and thick.",
      "Add the chickpeas and cold water and blend for 3 minutes, until completely smooth.",
      "Spread in a bowl, pour over the olive oil and serve with the carrots and cucumber."
    ],
    art: {
      vessel: "plate",
      food: "dip",
      base: "#ead2a0",
      pieces: [
        { shape: "dot", color: "#d7a24f", count: 5, size: 5, spread: 0.35 },
        { shape: "dot", color: "#b3401f", count: 12, size: 1.6, spread: 0.45 }
      ]
    }
  }
];
