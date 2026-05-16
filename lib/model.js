function safeNumber(value, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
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

export function buildModelProbabilities(game) {
  const stats = game?.statistics || {};

  const homeXg = safeNumber(
    stats.expectedGoalsHome,
    safeNumber(stats.calculatedXgHome)
  );
  const awayXg = safeNumber(
    stats.expectedGoalsAway,
    safeNumber(stats.calculatedXgAway)
  );

  const homeShotsOn = safeNumber(stats.shotsOnGoalHome);
  const awayShotsOn = safeNumber(stats.shotsOnGoalAway);

  const homeShots = safeNumber(stats.totalShotsHome);
  const awayShots = safeNumber(stats.totalShotsAway);

  const homePoss = safeNumber(stats.ballPossessionHome);
  const awayPoss = safeNumber(stats.ballPossessionAway);

  const homeCorners = safeNumber(stats.cornerKicksHome);
  const awayCorners = safeNumber(stats.cornerKicksAway);

  const homeSaves = safeNumber(stats.goalkeeperSavesHome);
  const awaySaves = safeNumber(stats.goalkeeperSavesAway);

  const homeYellow = safeNumber(stats.yellowCardsHome);
  const awayYellow = safeNumber(stats.yellowCardsAway);

  const xgDiff = homeXg - awayXg;
  const shotsOnDiff = homeShotsOn - awayShotsOn;
  const shotsDiff = homeShots - awayShots;
  const possDiff = (homePoss - awayPoss) / 100;
  const cornersDiff = homeCorners - awayCorners;
  const savesDiff = awaySaves - homeSaves;
  const cardsDiff = awayYellow - homeYellow;

  const homeAdvantage = 0.22;

  const homeScore =
    homeAdvantage +
    xgDiff * 1.35 +
    shotsOnDiff * 0.18 +
    shotsDiff * 0.05 +
    possDiff * 0.35 +
    cornersDiff * 0.04 +
    savesDiff * 0.03 +
    cardsDiff * 0.02;

  const awayScore =
    -homeAdvantage +
    -xgDiff * 1.35 +
    -shotsOnDiff * 0.18 +
    -shotsDiff * 0.05 +
    -possDiff * 0.35 +
    -cornersDiff * 0.04 +
    -savesDiff * 0.03 +
    -cardsDiff * 0.02;

  const parityPenalty =
    Math.abs(xgDiff) * 0.8 +
    Math.abs(shotsOnDiff) * 0.12 +
    Math.abs(shotsDiff) * 0.03;

  const drawScore = clamp(0.9 - parityPenalty, -1.5, 1.2);

  const probabilities = softmax3(homeScore, drawScore, awayScore);

  return {
    probabilities,
    inputs: {
      homeXg,
      awayXg,
      homeShotsOn,
      awayShotsOn,
      homeShots,
      awayShots,
      homePoss,
      awayPoss,
      homeCorners,
      awayCorners,
      homeYellow,
      awayYellow,
    },
    scores: {
      homeScore,
      drawScore,
      awayScore,
    },
  };
}

export function probabilitiesToFairOdds(probabilities) {
  const home = probabilities?.home ? 1 / probabilities.home : null;
  const draw = probabilities?.draw ? 1 / probabilities.draw : null;
  const away = probabilities?.away ? 1 / probabilities.away : null;

  return { home, draw, away };
}

export function calculateValueEdge(marketOdd, modelFairOdd) {
  if (!marketOdd || !modelFairOdd) return null;
  return ((marketOdd / modelFairOdd) - 1) * 100;
}