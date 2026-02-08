import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Super Tic-Tac-Toe",
    description: "Play Super Tic-Tac-Toe online or locally with friends",
};

export default function GameLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return children;
}
