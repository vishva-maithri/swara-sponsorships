export const options=[
 ["Back cover",750,"148 × 210 mm"],
 ["Inside front cover",500,"148 × 210 mm"],
 ["Inside back cover",500,"148 × 210 mm"],
 ["Centre spread",500,"296 × 210 mm"],
 ["Full page",250,"148 × 210 mm"],
 ["Half page",150,"148 × 105 mm"]
] as const
export const artwork=["Share a link now","Email artwork later","Request design help"]
export const billing=["Invoice","Receipt","Invoice and receipt","Neither"]
export const thanks=["Public thanks welcome","Check with me first","Advertisement only"]

// Stable storage keys for the single-copy positions. Other placements are unlimited.
export const limited = new Map<string,string>([
 ['Back cover','slot-back-cover'],
 ['Inside front cover','slot-inside-front'],
 ['Inside back cover','slot-inside-back'],
 ['Centre spread','slot-centre']
])
