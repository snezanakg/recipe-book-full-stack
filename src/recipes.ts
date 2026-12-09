import { Recipe } from './types'

export const FALLBACK_TART_IMAGE =
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1200&q=85'

export function safeImageSource(value: string | undefined): string {
  const image = value?.trim()
  if (!image) return FALLBACK_TART_IMAGE
  if (image.startsWith('/') && !image.startsWith('//')) return image

  try {
    const url = new URL(image)
    if (url.protocol === 'http:' || url.protocol === 'https:') return url.href
  } catch {
    return FALLBACK_TART_IMAGE
  }

  return FALLBACK_TART_IMAGE
}

export const starterRecipes: Recipe[] = [
  {
    id: 1,
    title: 'Roasted Tomato & Burrata Tart',
    category: 'Dinner',
    time: 45,
    difficulty: 'Easy',
    description:
      'A golden, flaky puff-pastry tart layered with sweet slow-roasted tomatoes, creamy burrata, and fresh garden basil. The crisp pastry and warm, jammy tomatoes contrast beautifully with the cool cheese, making it an effortless centrepiece for a relaxed lunch or light summer dinner.',
    image: '/images/tomato-tart.png',
    author: 'Maya Chen',
    ingredients: [
      { name: 'ripe cherry tomatoes', amount: '500', unit: 'g' },
      { name: 'all-butter puff pastry', amount: '1', unit: 'sheet' },
      { name: 'burrata', amount: '200', unit: 'g' },
      { name: 'fresh basil', amount: '1', unit: 'handful' },
      { name: 'extra virgin olive oil', amount: '2', unit: 'tbsp' },
      { name: 'Dijon mustard', amount: '1', unit: 'tbsp' },
      { name: 'garlic, finely grated', amount: '1', unit: 'clove' },
      { name: 'balsamic vinegar', amount: '1', unit: 'tsp' },
      { name: 'egg, beaten', amount: '1', unit: 'whole' },
      { name: 'sea salt and black pepper', amount: '1', unit: 'pinch' },
    ],
    steps: [
      'Heat the oven to 200°C conventional or 180°C fan. Line a large baking tray with parchment. Halve the tomatoes, then toss them with one tablespoon of olive oil, the balsamic vinegar, grated garlic, sea salt, and black pepper.',
      'Unroll the chilled pastry directly onto the prepared tray. Using the tip of a small knife, score a 2 cm border around the edge without cutting all the way through. Prick the centre lightly with a fork.',
      'Brush the pastry inside the border with Dijon mustard, keeping the raised edge clean. Arrange the tomatoes cut-side up in a snug single layer, leaving behind any excess liquid from the bowl.',
      'Brush the border with beaten egg. Bake on the lower-middle shelf for 25–30 minutes, rotating the tray halfway through, until the edges are deeply golden and the pastry beneath the tomatoes is crisp.',
      'Remove the tart from the oven and leave it on the tray for 5–8 minutes. If the tomatoes have released liquid, gently blot the surface with the corner of a paper towel.',
      'Transfer to a serving board, tear the burrata over the warm tomatoes, and scatter generously with basil. Finish with the remaining olive oil, cracked pepper, and a small pinch of flaky salt before slicing.',
    ],
  },
  {
    id: 2,
    title: 'Lemony Pea & Herb Risotto',
    category: 'Vegetarian',
    time: 35,
    difficulty: 'Medium',
    description:
      'A silky spring risotto made with tender garden peas, lemon zest, parmesan, and plenty of fresh herbs. Slowly adding the stock gives the rice its creamy texture, while citrus and mint keep every spoonful light and bright—ideal for a comforting weeknight dinner.',
    image:
      'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=1200&q=85',
    author: 'Noah Williams',
    ingredients: [
      { name: 'arborio rice', amount: '300', unit: 'g' },
      { name: 'garden peas', amount: '200', unit: 'g' },
      { name: 'vegetable stock', amount: '1', unit: 'l' },
      { name: 'shallots, finely chopped', amount: '2', unit: 'whole' },
      { name: 'dry white wine', amount: '150', unit: 'ml' },
      { name: 'finely grated parmesan', amount: '75', unit: 'g' },
      { name: 'unsalted butter', amount: '40', unit: 'g' },
      { name: 'lemon, zest and juice', amount: '1', unit: 'whole' },
      { name: 'mint and parsley, chopped', amount: '1', unit: 'handful' },
    ],
    steps: [
      'Bring the vegetable stock to a gentle simmer in a saucepan and keep it warm over low heat. Blanch half of the peas in the stock for 2 minutes, then blend them with a small ladleful of stock until smooth.',
      'Melt half the butter in a wide, heavy pan. Add the shallots with a pinch of salt and cook gently for 6–8 minutes until soft and translucent, without allowing them to brown.',
      'Stir in the arborio rice and cook for 2 minutes until each grain is glossy and the edges look slightly translucent. Pour in the wine and stir until it has almost completely evaporated.',
      'Add the warm stock one ladle at a time, stirring often and waiting until each addition is absorbed before adding the next. Continue for 16–18 minutes until the rice is tender but retains a slight bite.',
      'Stir in the pea purée and remaining whole peas. Cook for 2 minutes, then remove from the heat and vigorously beat in the parmesan, remaining butter, lemon zest, and a squeeze of lemon juice.',
      'Cover and rest for 2 minutes. Fold through the chopped herbs, loosen with a splash of stock if needed, and serve immediately with extra parmesan and black pepper.',
    ],
  },
  {
    id: 3,
    title: 'Golden Berry Breakfast Bowl',
    category: 'Breakfast',
    time: 10,
    difficulty: 'Easy',
    description:
      'Thick Greek yoghurt topped with juicy seasonal berries, crunchy toasted oats, and a fragrant saffron-honey drizzle. It comes together in ten minutes and balances creamy, tart, and gently sweet flavours for a nourishing breakfast that still feels special.',
    image:
      'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=1200&q=85',
    author: 'Amelia Hart',
    ingredients: [
      { name: 'Greek yoghurt', amount: '200', unit: 'g' },
      { name: 'mixed berries', amount: '1', unit: 'cup' },
      { name: 'toasted oats', amount: '40', unit: 'g' },
      { name: 'runny honey', amount: '2', unit: 'tbsp' },
      { name: 'saffron threads', amount: '1', unit: 'pinch' },
      { name: 'pistachios, roughly chopped', amount: '2', unit: 'tbsp' },
      { name: 'chia seeds', amount: '1', unit: 'tbsp' },
      { name: 'orange, zest only', amount: '1', unit: 'whole' },
    ],
    steps: [
      'Place the saffron threads in a small bowl with one teaspoon of just-boiled water. Leave them to bloom for 5 minutes, until the water turns a deep golden colour.',
      'Stir the honey and half the orange zest into the bloomed saffron. If the honey is very thick, warm the mixture for a few seconds so it becomes easy to drizzle.',
      'Toast the oats and pistachios in a dry frying pan over medium heat for 3–4 minutes, stirring frequently, until fragrant and lightly golden. Set aside to cool.',
      'Spoon the Greek yoghurt into a wide breakfast bowl and use the back of the spoon to create soft swirls. Arrange the berries over one side of the yoghurt.',
      'Scatter over the toasted oats, pistachios, chia seeds, and remaining orange zest. Drizzle with the saffron honey just before serving so the oats remain crisp.',
    ],
  },
  {
    id: 4,
    title: 'Smoky Chickpea Shakshuka',
    category: 'Gluten-free',
    time: 30,
    difficulty: 'Easy',
    description:
      'Eggs gently baked in a smoky tomato and chickpea sauce seasoned with cumin, paprika, and a touch of chilli. Finished with soft herbs and served straight from the pan, this naturally gluten-free dish is hearty enough for dinner and equally welcome at weekend brunch.',
    image:
      'https://images.unsplash.com/photo-1590412200988-a436970781fa?auto=format&fit=crop&w=1200&q=85',
    author: 'Maya Chen',
    ingredients: [
      { name: 'chickpeas', amount: '400', unit: 'g' },
      { name: 'eggs', amount: '4', unit: '' },
      { name: 'tomatoes', amount: '400', unit: 'g' },
      { name: 'red pepper, diced', amount: '1', unit: 'whole' },
      { name: 'red onion, finely sliced', amount: '1', unit: 'whole' },
      { name: 'garlic, finely chopped', amount: '2', unit: 'clove' },
      { name: 'smoked paprika', amount: '1', unit: 'tsp' },
      { name: 'ground cumin', amount: '1', unit: 'tsp' },
      { name: 'fresh coriander or parsley', amount: '1', unit: 'handful' },
    ],
    steps: [
      'Heat two tablespoons of olive oil in a large lidded frying pan. Add the onion and red pepper with a pinch of salt, then cook over medium heat for 8–10 minutes until soft.',
      'Add the garlic, smoked paprika, and cumin. Stir for 1 minute until fragrant, taking care not to let the garlic catch on the base of the pan.',
      'Pour in the tomatoes, rinse the tin with a splash of water, and add that too. Season well and simmer uncovered for 10–12 minutes until the sauce is rich and slightly reduced.',
      'Drain and rinse the chickpeas, then stir them through the sauce. Simmer for a further 5 minutes and taste, adding more salt, pepper, or smoked paprika if needed.',
      'Make four wells in the sauce and crack an egg into each one. Cover the pan and cook gently for 5–7 minutes, until the whites are set but the yolks remain soft.',
      'Remove from the heat, scatter with fresh coriander or parsley, and finish with black pepper and olive oil. Serve from the pan with warm gluten-free flatbread if desired.',
    ],
  },
  {
    id: 5,
    title: 'Charred Peach Panzanella',
    category: 'Lunch',
    time: 25,
    difficulty: 'Easy',
    description:
      'A sun-soaked bread salad with caramelised peaches, ripe tomatoes, torn sourdough, and fragrant basil. The toasted bread soaks up a sharp red-wine vinaigrette and sweet fruit juices, creating a colourful lunch that tastes best when shared outdoors.',
    image:
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1200&q=85',
    author: 'Oliver Stone',
    ingredients: [
      { name: 'ripe peaches', amount: '3', unit: '' },
      { name: 'sourdough', amount: '250', unit: 'g' },
      { name: 'tomatoes', amount: '300', unit: 'g' },
      { name: 'cucumber, roughly chopped', amount: '1', unit: 'whole' },
      { name: 'red onion, thinly sliced', amount: '0.5', unit: 'whole' },
      { name: 'fresh basil', amount: '1', unit: 'handful' },
      { name: 'extra virgin olive oil', amount: '4', unit: 'tbsp' },
      { name: 'red wine vinegar', amount: '2', unit: 'tbsp' },
      { name: 'Dijon mustard', amount: '1', unit: 'tsp' },
    ],
    steps: [
      'Tear the sourdough into generous bite-size pieces. Toss with one tablespoon of olive oil and toast in a 190°C oven for 10–12 minutes until crisp at the edges but still slightly chewy inside.',
      'Cut the peaches into wedges. Heat a griddle pan until very hot, brush the peaches lightly with oil, and char for 1–2 minutes on each cut side without moving them.',
      'Whisk the red wine vinegar, Dijon mustard, remaining olive oil, a pinch of salt, and plenty of black pepper in the base of a large serving bowl.',
      'Add the tomatoes, cucumber, and red onion to the dressing. Toss well and leave for 5 minutes so the vegetables release some of their juices.',
      'Add the toasted bread and half the basil, then toss thoroughly so every piece of bread is coated. Gently fold through the charred peaches without breaking them.',
      'Leave the salad to rest for 10 minutes before serving. Finish with the remaining basil, a drizzle of olive oil, and flaky sea salt.',
    ],
  },
  {
    id: 6,
    title: 'Olive Oil Citrus Cake',
    category: 'Dessert',
    time: 55,
    difficulty: 'Medium',
    description:
      'A tender olive-oil cake scented with orange and lemon, finished with a delicate pistachio crumb. The oil keeps it beautifully moist for days, while the citrus adds a clean, aromatic finish—serve it simply with yoghurt or softly whipped cream.',
    image:
      'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=1200&q=85',
    author: 'Sofia Rossi',
    ingredients: [
      { name: 'plain flour', amount: '220', unit: 'g' },
      { name: 'olive oil', amount: '160', unit: 'ml' },
      { name: 'oranges', amount: '2', unit: '' },
      { name: 'caster sugar', amount: '180', unit: 'g' },
      { name: 'large eggs', amount: '3', unit: 'whole' },
      { name: 'Greek yoghurt', amount: '120', unit: 'g' },
      { name: 'baking powder', amount: '2', unit: 'tsp' },
      { name: 'ground pistachios', amount: '50', unit: 'g' },
      { name: 'lemon, zest only', amount: '1', unit: 'whole' },
    ],
    steps: [
      'Heat the oven to 175°C conventional or 155°C fan. Grease a 20 cm round cake tin with olive oil and line the base and sides with baking parchment.',
      'Finely zest the oranges and lemon. Squeeze 80 ml of orange juice into a measuring jug, then whisk it together with the olive oil and Greek yoghurt.',
      'In a large bowl, whisk the eggs and caster sugar for 3–4 minutes until pale, thick, and increased in volume. Slowly stream in the olive-oil mixture while continuing to whisk.',
      'Sift in the flour and baking powder, then add the citrus zest and ground pistachios. Fold gently with a spatula just until no dry streaks remain; avoid overmixing.',
      'Pour the batter into the prepared tin and smooth the top. Bake for 38–45 minutes, until deeply golden and a skewer inserted in the centre comes out with only a few moist crumbs.',
      'Cool in the tin for 15 minutes before turning onto a wire rack. Allow to cool completely, then finish with chopped pistachios and a light dusting of icing sugar before slicing.',
    ],
  },
]
