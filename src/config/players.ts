// Player coins DexScreener has no pair for, so the site can't read their team from it: contract
// address → team id (see TEAMS in candidates.ts), checked against each coin's on-chain pair. Every
// other player coin is matched on its own; add a line here only when one doesn't show up.
export const PLAYER_TEAMS: Record<string, string> = {
  "2TyFq4TnQAAbyem9ApTsXibE9s1jPumGpQ8cSpG6pump": "49ers", // Brock Purdy
  "2Tye2P7AMviNymoMASWvDvuZ9VJDptnahUZ1xR6Rpump": "bears", // Caleb Williams
};
