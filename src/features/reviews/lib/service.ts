const AVATAR_COLORS = [
  "#ee7a3a",
  "#5db86f",
  "#3a8fd9",
  "#d8553e",
  "#7b5cd4",
  "#2db5a3",
  "#b94a14",
];

export function getAvatarColor(name: string): string {
  const code = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return AVATAR_COLORS[code % AVATAR_COLORS.length];
}
