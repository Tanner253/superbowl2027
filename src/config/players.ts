// Which team each player coin is paired to: contract address → team id (see TEAMS in candidates.ts),
// checked against each coin's on-chain pair. The site reads the pair from the chain itself (see
// lib/curves.ts), so a new player shows up on its own; this list is the backup that keeps the known
// ones on the site when the chain can't be read.
export const PLAYER_TEAMS: Record<string, string> = {
  "2Tv5Thjm2rqnkf3xVMipDum95wNkLw3n8vM1qWrTpump": "bills", // Josh Allen
  "2TyFq4TnQAAbyem9ApTsXibE9s1jPumGpQ8cSpG6pump": "49ers", // Brock Purdy
  "2Tye2P7AMviNymoMASWvDvuZ9VJDptnahUZ1xR6Rpump": "bears", // Caleb Williams
  "2TzqaNhcrmzt2DezXFRGYecdQddoiaHxiauB2gnopump": "chiefs", // Patrick Mahomes
  "2U1eYfD3VunChfzuX6c4Yj7Beib7V5wnKJS7XorMpump": "bengals", // Joe Burrow
  "2U2HCZPwiKL1BUFQ1MSPdCwdDU4qQVFYaFMuyAyMpump": "jaguars", // Trevor Lawrence
  "3owyEdDY2GfLLwMkG2uwq38RgBQgb1T2eoB8AAfcpump": "panthers", // Bryce Young
};
