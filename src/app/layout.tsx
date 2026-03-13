import "~/styles/globals.css";

import type { Metadata } from "next";
import { Outfit, Sora } from "next/font/google";

import { TRPCReactProvider } from "~/trpc/react";

export const metadata: Metadata = {
	title: "VehicleSpecs — Your Vehicle, Understood",
	description:
		"UK vehicle lookup platform. Enter a registration plate to discover full specs, MOT history, tax status and more.",
	icons: [{ rel: "icon", url: "/favicon.ico" }],
};

const outfit = Outfit({
	subsets: ["latin"],
	variable: "--font-outfit",
});

const sora = Sora({
	subsets: ["latin"],
	variable: "--font-sora",
});

export default function RootLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<html className={`${outfit.variable} ${sora.variable}`} lang="en">
			<body>
				<TRPCReactProvider>{children}</TRPCReactProvider>
			</body>
		</html>
	);
}
