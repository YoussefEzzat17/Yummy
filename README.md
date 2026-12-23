# Yummy: Food Recipe Discovery App

Discover meals from around the world, then open any meal to see its ingredients, instructions, tags and video.

**[Live demo](https://youssefezzat17.github.io/Yummy/)**

![Yummy home page with a grid of meals](assets/images/screenshot.jpg)

## Features

- **Search** meals by name or by first letter, with debounced input so the app only searches once you stop typing.
- **Browse** by category, area (cuisine) or ingredient.
- **Meal details**: ingredients with measures, instructions, tags, and links to the source and the YouTube video when they exist.
- **Contact form** with live validation for name, email, phone, age and password.
- Clear feedback: loaders while data loads, a message when nothing matches, and an error message when the connection fails.
- Keyboard friendly: the menu, the cards and the menu toggle work with Enter and Space.

## Built with

- HTML5, CSS3 and JavaScript (ES2020)
- jQuery for the side menu animations
- Bootstrap 5 for the layout and Font Awesome for the icons
- [TheMealDB API](https://www.themealdb.com/api.php) for the meal data

## Run it locally

The app is static, so any local server works:

```bash
git clone https://github.com/YoussefEzzat17/Yummy.git
cd Yummy
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Project structure

```
index.html        page layout and the side menu
css/style.css     custom styles on top of Bootstrap
js/index.js       data fetching, rendering, search and form validation
assets/images/    logo and screenshot
```
