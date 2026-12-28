# Poke Typing Game

**English** | [日本語](README.ja.md)

**▶ Play: https://poke-typing-game.vercel.app**

![Screenshot](docs/screenshot.png)

A 60-second typing game built with the Next.js App Router. A random Pokémon from [PokéAPI](https://pokeapi.co/) appears,
and you type its English name. Each correct answer adds 10 points and brings up the next Pokémon.

## How to play

1. Press **Start Game**.
2. Type the name shown under the Pokémon. When it matches, you get 10 points and the next one appears.
3. Score as much as you can in 60 seconds. **Reset Game** starts over.

The **JA / EN** button at the top switches the display language, even mid-game. Your choice is remembered in the browser.

## Tech stack

| | |
|---|---|
| Framework | Next.js 16 (App Router) / React 19 |
| Language | TypeScript 6 |
| Animation | GSAP (ScrollTrigger) + CSS |
| Data | PokéAPI (`/api/v2/pokemon/{id}`) |
| Hosting | Vercel |

## Getting started

```bash
npm install   # Node.js 20.19+, 22.13+ or 24+
npm run dev   # http://localhost:3000
```
