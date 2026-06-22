/** Normalize profile payload from server / Lua partial updates */
export function normalizeUserProfile(raw) {
  const v = raw?.value ?? raw ?? {};
  const playerOnline = v.playerOnline ?? v.player_online;
  return {
    name: v.name ?? '-',
    id: v.id ?? v.playerId ?? '-',
    gender: v.gender ?? '-',
    job: v.job ?? '-',
    phoneNumber: v.phoneNumber ?? v.phone_number ?? '-',
    avatar: v.avatar ?? v.avatarUrl ?? '',
    tier: v.tier,
    playerOnline:
      playerOnline === undefined || playerOnline === null || playerOnline === ''
        ? 0
        : Number(playerOnline),
  };
}

export function mergeUserProfile(current, patch) {
  return normalizeUserProfile({ ...current, ...patch });
}
