import { API_CONFIG } from "@/lib/api";

function buildHeaders() {
  const headers = {
    Accept: "application/json",
  };

  if (API_CONFIG.sstats.apiKey) {
    headers["x-api-key"] = API_CONFIG.sstats.apiKey;
  }

  return headers;
}

export async function getLeagues() {
  const response = await fetch(`${API_CONFIG.sstats.baseUrl}/leagues`, {
    method: "GET",
    headers: buildHeaders(),
    cache: "no-store",
  });

  const text = await response.text();

  if (!response.ok) {
    throw new Error(`Failed to fetch leagues: ${text}`);
  }

  return JSON.parse(text);
}

export async function getLeagueGames(leagueId, year) {
  const response = await fetch(
    `${API_CONFIG.sstats.baseUrl}/Games/list?leagueid=${leagueId}&year=${year}`,
    {
      method: "GET",
      headers: buildHeaders(),
      cache: "no-store",
    }
  );

  const text = await response.text();

  if (!response.ok) {
    throw new Error(`Failed to fetch games: ${text}`);
  }

  return JSON.parse(text);
}

export async function getGameDetails(gameId) {
  const response = await fetch(`${API_CONFIG.sstats.baseUrl}/Games/${gameId}`, {
    method: "GET",
    headers: buildHeaders(),
    cache: "no-store",
  });

  const text = await response.text();

  if (!response.ok) {
    throw new Error(`Failed to fetch game details: ${text}`);
  }

  return JSON.parse(text);
}

export async function getTeamGames(teamId, year) {
  const response = await fetch(
    `${API_CONFIG.sstats.baseUrl}/Games/list?team=${teamId}&year=${year}&limit=20`,
    {
      method: "GET",
      headers: buildHeaders(),
      cache: "no-store",
    }
  );

  const text = await response.text();

  if (!response.ok) {
    throw new Error(`Failed to fetch team games: ${text}`);
  }

  return JSON.parse(text);
}