// Adapted from hellosverre/claude-skins (MIT), hooks/markdown.ts. See THIRD_PARTY_NOTICES.md.

const WIDE_RANGES: readonly (readonly [number, number])[] = [
  [0x1100, 0x115f],
  [0x2e80, 0x303e],
  [0x3041, 0x33ff],
  [0x3400, 0x4dbf],
  [0x4e00, 0x9fff],
  [0xa000, 0xa4cf],
  [0xa960, 0xa97f],
  [0xac00, 0xd7a3],
  [0xf900, 0xfaff],
  [0xfe10, 0xfe19],
  [0xfe30, 0xfe6f],
  [0xff00, 0xff60],
  [0xffe0, 0xffe6],
  [0x1f300, 0x1f64f],
  [0x1f680, 0x1f6ff],
  [0x1f900, 0x1f9ff],
  [0x1fa70, 0x1faff],
  [0x20000, 0x3fffd],
]

const ZERO_WIDTH = /\p{Mn}|\p{Me}|\u{200d}|[\u{fe00}-\u{fe0f}]|\p{Emoji_Modifier}/u

export function charWidth(char: string): number {
  if (ZERO_WIDTH.test(char)) {
    return 0
  }

  const code = char.codePointAt(0) ?? 0

  return WIDE_RANGES.some(([from, to]) => code >= from && code <= to) ? 2 : 1
}

export const widthOf = (text: string): number => [...text].reduce((sum, char) => sum + charWidth(char), 0)
