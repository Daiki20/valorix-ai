import { API_CONFIG } from "@/lib/api";

export async function getSoccerOdds() {
  console.log("KEY EXISTS:", !!API_CONFIG.odds.apiKey);
  console.log("KEY PREFIX:", API_CONFIG.odds.apiKey?.slice(0, 6));

  const url = `${API_CONFIG.odds.baseUrl}/sports/soccer_epl/odds/?apiKey=${API_CONFIG.odds.apiKey}&regions=eu&markets=h2h`;

  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
  });

  const text = await response.text();
  console.log("ODDS STATUS:", response.status);
  console.log("ODDS RESPONSE:", text);

  if (!response.ok) {
    throw new Error(`Failed to fetch odds: ${text}`);
  }

  return JSON.parse(text);
}