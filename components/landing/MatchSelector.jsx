"use client";

import { useEffect, useState } from "react";

function formatDate(dateString) {
  if (!dateString) return "Дата неизвестна";

  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateString));
}

export default function MatchSelector({ selectedMatchId, onSelect }) {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState("");

  useEffect(() => {
    async function loadGames() {
      try {
        setLoading(true);
        setError("");
        setMessage("");

        const response = await fetch("/api/matches");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || "Не удалось загрузить матчи");
        }

        setGames(result.games || []);
        setMessage(result.message || "");
        setMode(result.mode || "");

        if (!selectedMatchId && result.games?.length) {
          onSelect(result.games[0].id);
        }
      } catch (err) {
        setError(err.message || "Ошибка загрузки матчей");
      } finally {
        setLoading(false);
      }
    }

    loadGames();
  }, [onSelect, selectedMatchId]);

  return (
    <section className="mx-auto max-w-7xl px-6 pb-8 lg:px-10">
      <div className="rounded-[28px] border border-black/5 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Выбор матча</h2>
            <p className="text-sm text-neutral-500">
              {mode === "upcoming"
                ? "Ближайшие матчи из API SStats"
                : "Последние доступные матчи из API SStats"}
            </p>
          </div>
        </div>

        {loading && (
          <div className="text-sm text-neutral-500">Загрузка матчей...</div>
        )}

        {error && <div className="text-sm text-red-600">{error}</div>}

        {!loading && !error && message && (
          <div className="mb-4 rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-600">
            {message}
          </div>
        )}

        {!loading && !error && games.length > 0 && (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {games.map((game) => {
              const isActive = selectedMatchId === game.id;

              return (
                <button
                  key={game.id}
                  onClick={() => onSelect(game.id)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    isActive
                      ? "border-[#2453e6] bg-[#eef4ff] shadow-sm"
                      : "border-black/5 bg-neutral-50 hover:border-[#2453e6]/30 hover:bg-white"
                  }`}
                >
                  <div className="text-xs text-neutral-400">
                    {game?.season?.league?.name || "Лига"}
                  </div>

                  <div className="mt-2 text-base font-bold">
                    {game?.homeTeam?.name} — {game?.awayTeam?.name}
                  </div>

                  <div className="mt-2 text-sm text-neutral-500">
                    {formatDate(game?.date)}
                  </div>

                  <div className="mt-3 text-xs font-medium text-[#2453e6]">
                    ID: {game.id}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}