function safeNumber(value, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function softmax3(a, b, c) {
  const max = Math.max(a, b, c);
  const ea = Math.exp(a - max);
  const eb = Math.exp(b - max);
  const ec = Math.exp(c - max);
  const sum = ea + eb + ec;

  return {
    home: ea / sum,
    draw: eb / sum,
    away: ec / sum,
  };
}

function normalizeGame(game) {
  return game?.game ?? game ?? null;
}

function extractTeamPerspective(game, teamId) {
  const g = normalizeGame(game);
  if (!g) return null;

  const isHome = g?.homeTeam?.id === teamId;
  const isAway = g?.awayTeam?.id === teamId;

  if (!isHome && !isAway) return null;

  const homeScore = safeNumber(g?.homeResult, 0);
  const awayScore = safeNumber(g?.awayResult, 0);

  return {
    goalsFor: isHome ? homeScore : awayScore,
    goalsAgainst: isHome ? awayScore : homeScore,
    isHome,
    isAway,
    won:
      (isHome && homeScore > awayScore) || (isAway && awayScore > homeScore)
        ? 1
        : 0,
    draw: homeScore === awayScore ? 1 : 0,
    lost:
      (isHome && homeScore < awayScore) || (isAway && awayScore < homeScore)
        ? 1
        : 0,
  };
}

function buildRecentForm(teamId, games, venueMode = "all") {
  let normalizedGames = (games || [])
    .map((item) => normalizeGame(item))
    .filter(Boolean)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  if (venueMode === "home") {
    normalizedGames = normalizedGames.filter((g) => g?.homeTeam?.id === teamId);
  }

  if (venueMode === "away") {
    normalizedGames = normalizedGames.filter((g) => g?.awayTeam?.id === teamId);
  }

  normalizedGames = normalizedGames.slice(0, 5);

  const rows = normalizedGames
    .map((game) => extractTeamPerspective(game, teamId))
    .filter(Boolean);

  const goalsFor = average(rows.map((row) => row.goalsFor));
  const goalsAgainst = average(rows.map((row) => row.goalsAgainst));
  const wins = rows.reduce((sum, row) => sum + row.won, 0);
  const draws = rows.reduce((sum, row) => sum + row.draw, 0);
  const losses = rows.reduce((sum, row) => sum + row.lost, 0);

  const pointsPerMatch = rows.length ? (wins * 3 + draws) / rows.length : 0;
  const goalDiffPerMatch = goalsFor - goalsAgainst;
  const winRate = rows.length ? wins / rows.length : 0;
  const drawRate = rows.length ? draws / rows.length : 0;

  return {
    sampleSize: rows.length,
    goalsFor,
    goalsAgainst,
    goalDiffPerMatch,
    pointsPerMatch,
    winRate,
    drawRate,
    wins,
    draws,
    losses,
    venueMode,
  };
}

export function buildPrematchModel({
  homeTeamId,
  awayTeamId,
  homeGames,
  awayGames,
}) {
  const homeForm = buildRecentForm(homeTeamId, homeGames, "home");
  const awayForm = buildRecentForm(awayTeamId, awayGames, "away");

  const fallbackHomeForm =
    homeForm.sampleSize > 0
      ? homeForm
      : buildRecentForm(homeTeamId, homeGames, "all");

  const fallbackAwayForm =
    awayForm.sampleSize > 0
      ? awayForm
      : buildRecentForm(awayTeamId, awayGames, "all");

  const finalHome = fallbackHomeForm;
  const finalAway = fallbackAwayForm;

  const homeAdvantage = 0.22;

  const attackDiff = finalHome.goalsFor - finalAway.goalsFor;
  const defenseDiff = finalAway.goalsAgainst - finalHome.goalsAgainst;
  const formDiff = finalHome.pointsPerMatch - finalAway.pointsPerMatch;
  const goalDiff = finalHome.goalDiffPerMatch - finalAway.goalDiffPerMatch;
  const winRateDiff = finalHome.winRate - finalAway.winRate;
  const drawMean = (finalHome.drawRate + finalAway.drawRate) / 2;

  const rawHomeScore =
    homeAdvantage +
    attackDiff * 0.28 +
    defenseDiff * 0.22 +
    formDiff * 0.32 +
    goalDiff * 0.24 +
    winRateDiff * 0.18;

  const rawAwayScore =
    -homeAdvantage -
    attackDiff * 0.28 -
    defenseDiff * 0.22 -
    formDiff * 0.32 -
    goalDiff * 0.24 -
    winRateDiff * 0.18;

  const homeScore = clamp(rawHomeScore, -1.5, 1.5);
  const awayScore = clamp(rawAwayScore, -1.5, 1.5);

  const drawScore = clamp(
    0.48 + drawMean * 0.42 - Math.abs(goalDiff) * 0.14 - Math.abs(formDiff) * 0.08,
    -0.35,
    0.95
  );

  const probabilities = softmax3(homeScore, drawScore, awayScore);

  return {
    probabilities,
    scores: {
      homeScore,
      drawScore,
      awayScore,
    },
    form: {
      home: finalHome,
      away: finalAway,
    },
  };
}

export function probabilitiesToFairOdds(probabilities) {
  return {
    home: probabilities?.home ? 1 / probabilities.home : null,
    draw: probabilities?.draw ? 1 / probabilities.draw : null,
    away: probabilities?.away ? 1 / probabilities.away : null,
  };
}

export function calculateValueEdge(marketOdd, modelFairOdd) {
  if (!marketOdd || !modelFairOdd) return null;
  return ((marketOdd / modelFairOdd) - 1) * 100;
}