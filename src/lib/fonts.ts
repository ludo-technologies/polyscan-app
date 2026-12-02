import { Archivo, JetBrains_Mono, Noto_Sans_JP } from "next/font/google";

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
export const notoJp = Noto_Sans_JP({
	variable: "--font-noto-jp",
	preload: false,
});
