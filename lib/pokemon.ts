export type PokemonData = {
	id: number;
	name: string;
	sprites: {
		front_default: string;
		other: {
			'official-artwork': {
				front_default: string;
			}
		}
	};
};

export type Pokemon = {
	id: number;
	word: string;
	image: string;
};

export const FALLBACK_COLOR = '#ff5a4e';

export async function fetchRandomPokemon(): Promise<Pokemon> {
	const randomId = Math.floor(Math.random() * 800) + 1;
	const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${randomId}`);
	if (!response.ok) throw new Error(`PokeAPI ${response.status}`);
	const data: PokemonData = await response.json();
	const officialArtwork = data.sprites.other['official-artwork'].front_default;
	return { id: data.id, word: data.name, image: officialArtwork || data.sprites.front_default };
}

// Picks a vivid color from the artwork so the page's color block matches the monster.
export function pickColor(src: string): Promise<string> {
	return new Promise((resolve) => {
		const img = new Image();
		img.crossOrigin = 'anonymous';
		img.onload = () => {
			try {
				const size = 32;
				const canvas = document.createElement('canvas');
				canvas.width = size;
				canvas.height = size;
				const ctx = canvas.getContext('2d');
				if (!ctx) return resolve(FALLBACK_COLOR);
				ctx.drawImage(img, 0, 0, size, size);
				const { data } = ctx.getImageData(0, 0, size, size);
				let best = { score: 0, r: 0, g: 0, b: 0 };
				const buckets = new Map<string, { n: number; r: number; g: number; b: number; s: number }>();
				for (let i = 0; i < data.length; i += 4) {
					const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
					if (a < 200) continue;
					const max = Math.max(r, g, b), min = Math.min(r, g, b);
					const sat = max === 0 ? 0 : (max - min) / max;
					if (sat < 0.25 || max < 60) continue;
					const key = `${r >> 5}-${g >> 5}-${b >> 5}`;
					const bk = buckets.get(key) || { n: 0, r: 0, g: 0, b: 0, s: 0 };
					bk.n++; bk.r += r; bk.g += g; bk.b += b; bk.s += sat;
					buckets.set(key, bk);
				}
				buckets.forEach((bk) => {
					const score = bk.n * (bk.s / bk.n);
					if (score > best.score) best = { score, r: bk.r / bk.n, g: bk.g / bk.n, b: bk.b / bk.n };
				});
				if (best.score === 0) return resolve(FALLBACK_COLOR);
				// keep it bright enough to sit behind the artwork, dark enough for white text
				const lum = 0.299 * best.r + 0.587 * best.g + 0.114 * best.b;
				const k = lum > 170 ? 170 / lum : lum < 90 ? 90 / Math.max(lum, 1) : 1;
				const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0');
				resolve(`#${c(best.r)}${c(best.g)}${c(best.b)}`);
			} catch {
				resolve(FALLBACK_COLOR);
			}
		};
		img.onerror = () => resolve(FALLBACK_COLOR);
		img.src = src;
	});
}
