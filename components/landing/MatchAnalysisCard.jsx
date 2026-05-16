"use client";

import { useEffect, useMemo, useState } from "react";
import { decimal, percent, removeMarginFromThreeWay } from "@/lib/odds";
import { buildMatchAnalysisPayload, getMainOddsMarket } from "@/lib/match-analysis";

function formatDate(dateString) {
  if (!dateString) return "Дата неизвестна";

  const date = new Date(dateString);

  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default function MatchAnalysisCard({ matchId }) {
  const [game, setGame] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!matchId) return;

    async function loadData() {
      try {
        setLoading(true);
        setError("");
        setAnalysis(null);

        const [gameResponse, prematchResponse] = await Promise.all([
          fetch(`/api/match/${matchId}`),
          fetch(`/api/match/${matchId}/prematch`),
        ]);

        const gameResult = await gameResponse.json();
        const prematchResult = await prematchResponse.json();

        if (!gameResponse.ok || !gameResult.success) {
          throw new Error(gameResult.error || "Не удалось загрузить матч");
        }

        if (!prematchResponse.ok || !prematchResult.success) {
          throw new Error(prematchResult.error || "Не удалось загрузить prematch model");
        }

        const loadedGame = gameResult.game;
        setGame(loadedGame);

        const builtPayload = buildMatchAnalysisPayload(
          loadedGame,
          loadedGame?.odds,
          prematchResult.prematch
        );

        setPayload(builtPayload);

        const analysisResponse = await fetch("/api/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ payload: builtPayload }),
        });

        const analysisResult = await analysisResponse.json();

        if (!analysisResponse.ok || !analysisResult.success) {
          throw new Error(
            analysisResult.error || "Не удалось загрузить AI-анализ"
          );
        }

        setAnalysis(analysisResult.analysis);
      } catch (err) {
        setError(err.message || "Ошибка загрузки");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [matchId]);

  const mainOdds = useMemo(() => getMainOddsMarket(game?.odds), [game]);

  const homeOdd =
    mainOdds?.odds?.find((item) => item.name === "Home")?.value ?? null;
  const drawOdd =
    mainOdds?.odds?.find((item) => item.name === "Draw")?.value ?? null;
  const awayOdd =
    mainOdds?.odds?.find((item) => item.name === "Away")?.value ?? null;

  const marketNormalized = useMemo(() => {
    return homeOdd && drawOdd && awayOdd
      ? removeMarginFromThreeWay(homeOdd, drawOdd, awayOdd)
      : null;
  }, [homeOdd, drawOdd, awayOdd]);

  const prematchFairOdds = payload?.prematch?.fairOdds;
  const prematchProbabilities = payload?.prematch?.probabilities;
  const prematchEdges = payload?.prematch?.valueEdges;
  const prematchForm = payload?.prematch?.form;

  const bestPick = useMemo(() => {
    const picks = [
      { key: "П1", edge: prematchEdges?.home },
      { key: "X", edge: prematchEdges?.draw },
      { key: "П2", edge: prematchEdges?.away },
    ].filter((item) => item.edge !== null && item.edge !== undefined);

    if (!picks.length) return null;

    picks.sort((a, b) => b.edge - a.edge);
    return picks[0];
  }, [prematchEdges]);

  if (!matchId) {
    return (
      <section className="relative">
        <div className="rounded-[32px] border border-black/10 bg-white p-8 shadow-2xl shadow-black/5">
          <div className="text-lg font-semibold">Выбери матч</div>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="relative">
        <div className="rounded-[32px] border border-black/10 bg-white p-8 shadow-2xl shadow-black/5">
          <div className="text-lg font-semibold">Загрузка матча...</div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="relative">
        <div className="rounded-[32px] border border-red-200 bg-white p-8 shadow-2xl shadow-black/5">
          <div className="text-lg font-semibold text-red-600">Ошибка</div>
          <div className="mt-2 text-sm text-neutral-600">{error}</div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative">
      <div className="overflow-hidden rounded-[32px] border border-black/10 bg-white shadow-2xl shadow-black/5">
        <div className="flex items-center border-b border-black/5 bg-neutral-50 px-6 py-4">
          <div className="mr-4 h-10 w-3 rounded-full bg-[#2453e6]" />
          <div>
            <div className="text-sm font-semibold">Анализ матча</div>
            <div className="text-xs text-neutral-400">
              Pre-match model + AI-анализ
            </div>
          </div>
        </div>

        <div className="space-y-4 p-6">
          <div className="rounded-[28px] bg-neutral-50 p-6 shadow-inner">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
              <div>
                <div className="text-xs text-neutral-400">
                  {game?.season?.league?.name || "Лига"}
                </div>
                <div className="mt-3 text-3xl font-black tracking-tight">
                  {game?.homeTeam?.name || "Home"}
                </div>
              </div>

              <div className="text-center">
                <div className="text-xl font-bold text-neutral-500">
                  {game?.homeResult ?? "-"} : {game?.awayResult ?? "-"}
                </div>
                <div className="mt-2 text-xs text-neutral-400">
                  {formatDate(game?.date)}
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs text-neutral-400">
                  {game?.statusName || "Статус"}
                </div>
                <div className="mt-3 text-3xl font-black tracking-tight">
                  {game?.awayTeam?.name || "Away"}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-[180px_1fr]">
            <div className="space-y-3">
              <button className="w-full rounded-2xl bg-[#2453e6] px-4 py-3 text-sm font-semibold text-white">
                Что думает AI?
              </button>
              <button className="w-full rounded-2xl bg-[#2453e6] px-4 py-6 text-sm font-semibold text-white">
                Причины
              </button>
            </div>

            <div className="space-y-3">
              <div className="rounded-2xl border border-black/5 bg-neutral-50 px-4 py-4">
                <div className="flex items-center gap-3 text-sm font-semibold">
                  <span className="h-3 w-3 rounded-full bg-emerald-500" />
                  Что думает AI:{" "}
                  <span className="text-[#2453e6]">
                    {analysis?.bestPick ||
                      (bestPick
                        ? `${bestPick.key} (${bestPick.edge.toFixed(2)}%)`
                        : "нет данных")}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-black/5 bg-neutral-50 px-4 py-5 text-sm leading-7 text-neutral-600">
                {analysis?.summary || "AI-анализ еще не загружен."}

                {analysis?.reasons?.length ? (
                  <div className="mt-4">
                    <div className="mb-2 font-semibold text-neutral-800">
                      Причины:
                    </div>
                    <ul className="list-disc space-y-1 pl-5">
                      {analysis.reasons.map((reason, index) => (
                        <li key={index}>{reason}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {analysis?.riskNote ? (
                  <div className="mt-4">
                    <span className="font-semibold text-neutral-800">Риск:</span>{" "}
                    {analysis.riskNote}
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm">
              <div className="text-xs text-neutral-400">Маржа рынка</div>
              <div className="mt-5 text-2xl font-bold">
                {marketNormalized
                  ? `${(marketNormalized.margin * 100).toFixed(2)}%`
                  : "—"}
              </div>
              <div className="mt-3 text-xs text-neutral-500">
                Суммарный overround по 1X2
              </div>
            </div>

            <div className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm">
              <div className="text-xs text-neutral-400">Уверенность AI</div>
              <div className="mt-5 text-2xl font-bold">
                {analysis?.confidence || "—"}
              </div>
              <div className="mt-3 text-xs text-neutral-500">
                Оценка по pre-match модели
              </div>
            </div>

            <div className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm">
              <div className="text-xs text-neutral-400">Prematch Fair Odds</div>
              <div className="mt-3 text-lg font-black">
                П1 {decimal(prematchFairOdds?.home)}
              </div>
              <div className="mt-1 text-sm font-black">
                X {decimal(prematchFairOdds?.draw)}
              </div>
              <div className="mt-1 text-sm font-black">
                П2 {decimal(prematchFairOdds?.away)}
              </div>
            </div>

            <div className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm">
              <div className="text-xs text-neutral-400">Prematch Probability</div>
              <div className="mt-3 text-sm font-semibold text-[#2453e6]">
                П1 {percent(prematchProbabilities?.home)}
              </div>
              <div className="mt-1 text-sm font-semibold text-[#2453e6]">
                X {percent(prematchProbabilities?.draw)}
              </div>
              <div className="mt-1 text-sm font-semibold text-[#2453e6]">
                П2 {percent(prematchProbabilities?.away)}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm">
            <div className="text-lg font-bold">Рыночные коэффициенты</div>

            <div className="mt-4 flex flex-wrap gap-3">
              <div className="rounded-full bg-[#2453e6] px-4 py-2 text-sm font-semibold text-white shadow-sm">
                П1 {homeOdd ?? "—"}
              </div>
              <div className="rounded-full bg-neutral-800 px-4 py-2 text-sm font-semibold text-white shadow-sm">
                X {drawOdd ?? "—"}
              </div>
              <div className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm">
                П2 {awayOdd ?? "—"}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm">
            <div className="text-lg font-bold">Prematch Edge по исходам</div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <div className="rounded-2xl bg-neutral-50 p-4">
                <div className="text-xs text-neutral-400">П1</div>
                <div className="mt-2 text-2xl font-bold">
                  {prematchEdges?.home !== null && prematchEdges?.home !== undefined
                    ? `${prematchEdges.home.toFixed(2)}%`
                    : "—"}
                </div>
              </div>

              <div className="rounded-2xl bg-neutral-50 p-4">
                <div className="text-xs text-neutral-400">X</div>
                <div className="mt-2 text-2xl font-bold">
                  {prematchEdges?.draw !== null && prematchEdges?.draw !== undefined
                    ? `${prematchEdges.draw.toFixed(2)}%`
                    : "—"}
                </div>
              </div>

              <div className="rounded-2xl bg-neutral-50 p-4">
                <div className="text-xs text-neutral-400">П2</div>
                <div className="mt-2 text-2xl font-bold">
                  {prematchEdges?.away !== null && prematchEdges?.away !== undefined
                    ? `${prematchEdges.away.toFixed(2)}%`
                    : "—"}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm">
            <div className="text-lg font-bold">Форма команд за последние матчи</div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-neutral-50 p-4">
                <div className="text-sm font-semibold">{game?.homeTeam?.name}</div>
                <div className="mt-2 text-sm">Голы за матч: {decimal(prematchForm?.home?.goalsFor)}</div>
                <div className="text-sm">Пропущено: {decimal(prematchForm?.home?.goalsAgainst)}</div>
                <div className="text-sm">Очки за матч: {decimal(prematchForm?.home?.pointsPerMatch)}</div>
                <div className="text-sm">Победы: {prematchForm?.home?.wins ?? "—"}</div>
                <div className="text-sm">Ничьи: {prematchForm?.home?.draws ?? "—"}</div>
                <div className="text-sm">Поражения: {prematchForm?.home?.losses ?? "—"}</div>
              </div>

              <div className="rounded-2xl bg-neutral-50 p-4">
                <div className="text-sm font-semibold">{game?.awayTeam?.name}</div>
                <div className="mt-2 text-sm">Голы за матч: {decimal(prematchForm?.away?.goalsFor)}</div>
                <div className="text-sm">Пропущено: {decimal(prematchForm?.away?.goalsAgainst)}</div>
                <div className="text-sm">Очки за матч: {decimal(prematchForm?.away?.pointsPerMatch)}</div>
                <div className="text-sm">Победы: {prematchForm?.away?.wins ?? "—"}</div>
                <div className="text-sm">Ничьи: {prematchForm?.away?.draws ?? "—"}</div>
                <div className="text-sm">Поражения: {prematchForm?.away?.losses ?? "—"}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}