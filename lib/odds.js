export function impliedProbability(odd) {
  if (!odd || odd <= 1) return null;
  return 1 / odd;
}

export function removeMarginFromThreeWay(homeOdd, drawOdd, awayOdd) {
  const homeImp = impliedProbability(homeOdd);
  const drawImp = impliedProbability(drawOdd);
  const awayImp = impliedProbability(awayOdd);

  if (!homeImp || !drawImp || !awayImp) {
    return null;
  }

  const total = homeImp + drawImp + awayImp;

  const homeProb = homeImp / total;
  const drawProb = drawImp / total;
  const awayProb = awayImp / total;

  return {
    probabilities: {
      home: homeProb,
      draw: drawProb,
      away: awayProb,
    },
    fairOdds: {
      home: 1 / homeProb,
      draw: 1 / drawProb,
      away: 1 / awayProb,
    },
    margin: total - 1,
  };
}

export function calculateEdge(marketOdd, fairOdd) {
  if (!marketOdd || !fairOdd) return null;
  return ((marketOdd / fairOdd) - 1) * 100;
}

export function percent(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return `${(value * 100).toFixed(1)}%`;
}

export function decimal(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return Number(value).toFixed(2);
}