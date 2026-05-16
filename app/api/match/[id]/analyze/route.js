import OpenAI from "openai";
import { NextResponse } from "next/server";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

function buildFallbackAnalysis(payload) {
  const { match, market, prematch } = payload || {};

  const edges = prematch?.valueEdges || {};
  const fairOdds = prematch?.fairOdds || {};
  const probabilities = prematch?.probabilities || {};

  const picks = [
    {
      key: "П1",
      edge: edges.home,
      odd: market?.homeOdd,
      fairOdd: fairOdds.home,
      probability: probabilities.home,
    },
    {
      key: "X",
      edge: edges.draw,
      odd: market?.drawOdd,
      fairOdd: fairOdds.draw,
      probability: probabilities.draw,
    },
    {
      key: "П2",
      edge: edges.away,
      odd: market?.awayOdd,
      fairOdd: fairOdds.away,
      probability: probabilities.away,
    },
  ].filter((item) => item.edge !== null && item.edge !== undefined);

  if (!picks.length) {
    return {
      summary: "Недостаточно данных для pre-match оценки value.",
      bestPick: "нет value",
      confidence: "низкая",
      reasons: [
        "Не удалось собрать prematch probabilities.",
        "Нет полного рынка 1X2 или данных по форме команд.",
        "Нужны последние матчи обеих команд.",
      ],
      riskNote: "Высокая неопределенность из-за неполных данных.",
    };
  }

  picks.sort((a, b) => b.edge - a.edge);
  const best = picks[0];
  const positiveValue = best.edge > 0;

  const confidence =
    Math.abs(best.edge) > 10
      ? "высокая"
      : Math.abs(best.edge) > 5
      ? "средняя"
      : "низкая";

  return {
    summary: positiveValue
      ? `${match.homeTeam} — ${match.awayTeam}: pre-match модель видит value на исход ${best.key}. Рыночный коэффициент ${best.odd?.toFixed(
          2
        )}, модельный fair odd ${best.fairOdd?.toFixed(2)}, edge ${best.edge.toFixed(
          2
        )}%.`
      : `${match.homeTeam} — ${match.awayTeam}: по pre-match модели явного value нет. Лучший исход — ${best.key}, но edge ${best.edge.toFixed(
          2
        )}% недостаточен для уверенного перевеса.`,
    bestPick: positiveValue ? best.key : "нет value",
    confidence,
    reasons: [
      `Модель использует последние матчи обеих команд, а не статистику уже сыгранной игры.`,
      `Вероятность на ${best.key}: ${(best.probability * 100).toFixed(1)}%, fair odd ${best.fairOdd?.toFixed(2)}.`,
      `Текущий prematch edge: ${best.edge.toFixed(2)}%.`,
    ],
    riskNote:
      "Это базовая pre-match модель формы, без новостей, травм и стартовых составов.",
  };
}

export async function POST(request) {
  try {
    const body = await request.json();
    const payload = body?.payload;

    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          error: "Payload is required",
        },
        { status: 400 }
      );
    }

    const prompt = `
Ты спортивный аналитик betting-продукта.
Сделай короткий pre-match разбор матча на русском языке.

Данные:
${JSON.stringify(payload, null, 2)}

Верни JSON строго такого формата:
{
  "summary": "краткий вывод 2-3 предложения",
  "bestPick": "например: П1 / X / П2 / нет value",
  "confidence": "низкая / средняя / высокая",
  "reasons": [
    "причина 1",
    "причина 2",
    "причина 3"
  ],
  "riskNote": "главный риск или ограничение оценки"
}

Правила:
- опирайся в первую очередь на prematch.probabilities, prematch.fairOdds и prematch.valueEdges
- не используй postMatchModel как основу для ставки
- market odds используй как цену для сравнения
- не выдумывай травмы, новости или составы, если их нет
- если value нет, скажи это прямо
- ответ только JSON, без markdown
`;

    const response = await client.responses.create({
      model: "gpt-5-mini",
      input: prompt,
    });

    const text = response.output_text?.trim();

    if (!text) {
      return NextResponse.json({
        success: true,
        analysis: buildFallbackAnalysis(payload),
      });
    }

    let analysis;

    try {
      analysis = JSON.parse(text);
    } catch {
      analysis = buildFallbackAnalysis(payload);
    }

    return NextResponse.json({
      success: true,
      analysis,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}