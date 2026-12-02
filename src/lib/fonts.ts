import { Archivo, JetBrains_Mono, Zen_Kaku_Gothic_New } from "next/font/google";

export const archivo = Archivo({
	variable: "--font-archivo",
	subsets: ["latin"],
	axes: ["wdth"],
});

export const jetbrains = JetBrains_Mono({
	variable: "--font-jetbrains",
	subsets: ["latin"],
});

/* Japanese text only: Archivo has no kana or kanji. Google serves it in
   unicode-range slices, so there is nothing useful to preload. */
export const zenKaku = Zen_Kaku_Gothic_New({
	variable: "--font-zen-kaku",
	weight: ["400", "500", "700", "900"],
	preload: false,
});
