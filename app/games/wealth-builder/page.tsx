export default function WealthBuilderPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50">
            <div className="text-center p-8">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">
                    Wealth Builder Game
                </h1>
                <p className="text-lg text-gray-600 mb-8">
                    Coming Soon! This game is under development.
                </p>
                <a
                    href="/games"
                    className="inline-block px-6 py-3 bg-paisabuddy-primary text-white rounded-lg hover:bg-opacity-90 transition-colors"
                >
                    Back to Games
                </a>
            </div>
        </div>
    );
}
