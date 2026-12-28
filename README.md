<h1 align="center">⚡ PokéDex 3D</h1>

<p align="center">
  <strong>Dive into your childhood. Explore the Pokémon world with an interactive, pastel-themed hero slider.</strong>
</p>

<p align="center">
  <a href="https://pokedex-3d-6u9xa94kr-kartik-d8c3.vercel.app/">
    <img src="https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white">
  </a>
  <img src="https://img.shields.io/badge/React-Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black">
  <img src="https://img.shields.io/badge/Pok%C3%A9API-v2-EF5350?style=for-the-badge&logo=pokemon&logoColor=white">
  <img src="https://img.shields.io/badge/CSS3-Custom%20Animations-1572B6?style=for-the-badge&logo=css3&logoColor=white">
  <img src="https://img.shields.io/badge/Lucide-Icons-F56565?style=for-the-badge">
</p>

<p align="center">
  <a href="https://pokedex-3d-6u9xa94kr-kartik-d8c3.vercel.app/"><strong>🚀 View Live App → pokedex-3d-6u9xa94kr-kartik-d8c3.vercel.app</strong></a>
</p>

---

# 🎯 About The Project

**PokéDex 3D** is an interactive, full-viewport Pokémon showcase and discovery web application powered by **PokéAPI**.

Instead of cluttered, spreadsheet-style wiki pages:

> *"Scroll through rows of tiny static icons and walls of text."*

PokéDex 3D is built for:

> **A nostalgic, full-screen showcase with type-reactive pastel themes, smooth sliding transitions, live cries, evolution chains, side-by-side comparisons, and a persistent 6-Pokémon team builder.**

The application combines **React + Vite**, custom CSS keyframe animations, **PokéAPI v2**, and local browser storage inside a clean interface topped with the **"Dive into your childhood"** header.

---

# ✨ Key Features

## 🎞️ Interactive Full-Viewport Hero Slider

Browse featured and searched Pokémon smoothly across desktop and mobile:

- 🎨 **Type-Reactive Themes:** Background wipes, floating geometric shapes, and accents shift dynamically to match each Pokémon's primary type
- ✨ **Art / Animated Toggle:** Switch instantly between high-res official artwork and classic animated Showdown sprites
- ⌨️ **Multi-Input Navigation:** Navigate with arrow buttons, keyboard (`←` / `→`), mouse wheel, or touch swipes
- 🔗 **URL Query Sync:** Deep-link and share any Pokémon directly using `?p=<name-or-id>` (e.g. `/?p=gengar`)

### Navigation & Interaction Modes

| Input Method | Action | Supported Devices |
|---|---|---|
| `Arrow Buttons / Tabs` | Jump directly to any loaded Pokémon | Desktop & Mobile |
| `Keyboard ← / →` | Step backward or forward through slides | Desktop |
| `Scroll Wheel` | Smoothly browse with debounced wheel lock | Desktop |
| `Touch Swipe` | Swipe left or right on the stage | Mobile & Tablet |

---

# 🔍 Live Search & Type-Filtered Browse

Discover all 1,025 Pokémon effortlessly:

- 🔎 **Curved Search Overlay:** Search by name or Pokédex ID with instant live autocomplete suggestions (top 6 matches)
- 🗂️ **Browse All Modal:** Paginated grid across the full National Pokédex (24 Pokémon per page)
- 🏷️ **Type Filter Chips:** Filter the entire browse grid by any Pokémon type (Fire, Water, Ghost, Psychic, and more)
- 🎲 **Random Discovery:** Load a random Pokémon straight into the hero slider with one click

---

# 📊 Stats Drawer, Cries & Evolutions

Tap **VIEW STATS** on any Pokémon to slide open its detailed profile drawer:

- ✨ **Shiny Toggle:** Switch artwork and animated sprites between Normal and Shiny forms
- 🔊 **Latest / Legacy Cry Switcher:** Play both modern (`Latest`) and classic (`Legacy`) PokéAPI audio cries
- 🧬 **Abilities & Descriptions:** View standard and hidden abilities with concise descriptions
- 🔄 **Interactive Evolution Chain:** Click any stage in the evolution line to jump straight to it in the slider
- 📈 **Base Stats & Level-Up Moves:** Visual stat bars, BST summary, height/weight metrics, and level-up moves
- 🛡️ **Defensive Type Matchups:** Clear breakdown of weaknesses, resistances, and immunities

---

# ⚔️ Compare & Team Builder

Build your dream party and check matchups side by side:

- ⚖️ **Compare Modal:** Pit two Pokémon side by side to compare base stats, types, and measurements
- 🧰 **Team Builder Drawer:** Save up to 6 Pokémon to your party with persistent `localStorage` storage
- 🚀 **Quick Jump:** Tap any saved team member to bring them straight into the main showcase slider

---

# 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| ⚛️ **React + Vite** | Fast component-based UI, bundling, and dev server |
| 🌐 **PokéAPI v2** | Live Pokémon data, stats, sprites, abilities, evolution chains, and cries |
| 🎨 **Custom CSS3** | Full-viewport layout, pastel themes, glass pills, and modal/drawer transitions |
| ✨ **Lucide React** | Crisp icon set for actions, audio, search, and navigation |
| 💾 **LocalStorage API** | Persistent 6-Pokémon team storage across sessions |
| ▲ **Vercel** | Production hosting and continuous Git deployments |

---

# 🌟 Highlights

### Nostalgic, Uncluttered Design
Puts each Pokémon front and center with giant typography, floating pastel shapes, and a clean **"Dive into your childhood"** header.

### Shareable Deep Links
Every slide stays synced to `?p=<slug>`, so refreshing or sharing a URL opens the exact Pokémon right away.

### Instant Media Transitions
Preloads official artwork and animated sprites in the background so slide transitions stay smooth without flickering.

### Zero Backend Required
Runs completely client-side against PokéAPI and `localStorage`, requiring no environment variables or server setup.

---

# 🔮 Future Improvements

Potential future enhancements include:

- 📱 **Enhanced Mobile Typography:** Further refine text-to-artwork spacing for ultra-narrow screens
- 🎯 **Move Details Modal:** Inspect power, accuracy, and PP for each level-up move
- 🏆 **Team Coverage Analyzer:** Highlight offensive and defensive type gaps across your 6-Pokémon team
- 🔖 **Favorites & Bookmarks:** Pin favorite Pokémon separately from your active battle team
- 🎵 **Background Music Toggle:** Optional subtle nostalgic chiptune toggle

---

# 👨‍💻 Author

## Kartik

**Computer Science Student | AI, Backend &amp; Full-Stack Developer**

### GitHub

[github.com/kartik-5479](https://github.com/kartik-5479)

### Live Deployment

[pokedex-3d-6u9xa94kr-kartik-d8c3.vercel.app](https://pokedex-3d-6u9xa94kr-kartik-d8c3.vercel.app/)

---

# ⭐ Support

If you like **PokéDex 3D**:

⭐ **Star** the repository  
🍴 **Fork** the project  
🐛 **Report** bugs  
💡 **Suggest** improvements  
📢 **Share** your feedback

---

# 📜 License

This project is licensed under the **MIT License**.

---

<p align="center">

## ⚡ Dive Into Your Childhood. Catch Every Detail.

### Built with React • Vite • PokéAPI • Vercel

</p>
