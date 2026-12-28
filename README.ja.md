# Poke Typing Game

[English](README.md) | **日本語**

**▶ 遊ぶ: https://poke-typing-game.vercel.app**

![スクリーンショット](docs/screenshot.ja.png)

Next.js の App Router で作った、60秒のタイピングゲームです。[PokéAPI](https://pokeapi.co/) からランダムに選んだポケモンが表示され、
その英語名を打ちます。正解すると10点が入り、次のポケモンが出ます。

## 遊び方

1. **Start Game** を押します。
2. ポケモンの下に出る名前を打ちます。一致すると10点が入り、次のポケモンが出ます。
3. 60秒でできるだけ多く得点します。**Reset Game** で最初からやり直せます。

画面上部の **JA / EN** ボタンで、表示言語をいつでも切り替えられます(ゲーム中も可)。選んだ言語はブラウザに保存されます。

## 技術構成

| | |
|---|---|
| フレームワーク | Next.js 16(App Router)/ React 19 |
| 言語 | TypeScript 6 |
| アニメーション | GSAP(ScrollTrigger)+ CSS |
| データ | PokéAPI(`/api/v2/pokemon/{id}`) |
| ホスティング | Vercel |

## 起動方法

```bash
npm install   # Node.js 20.19+ / 22.13+ / 24+
npm run dev   # http://localhost:3000
```
