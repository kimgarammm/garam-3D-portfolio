// Four seven-segment digits followed by the two dots, one bit per light.
export const clockSurface = 15
const digits = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111]

export function clockMask(utcMs, playing) {
  const minutes = (Math.floor(utcMs / 60_000) + 9 * 60) % 1440
  const h = Math.floor(minutes / 60), m = minutes % 60
  const colon = !playing || utcMs % 1000 < 630
  return digits[Math.floor(h / 10)] | (digits[h % 10] << 7)
    | (digits[Math.floor(m / 10)] << 14) | (digits[m % 10] << 21)
    | (Number(colon) << 28)
}

export function buildClock({ at, world, vertex, face, ball }, x) {
  // The bars have their own depth and cast shadows directly on the wall.
  const bars = [
    [0, .328, false], [.157, .164, true], [.157, -.164, true],
    [0, -.328, false], [-.157, -.164, true], [-.157, .164, true], [0, 0, false],
  ]
  function segment(cx, cy, vertical, surface) {
    const length = vertical ? .153 : .146
    const half = .034
    const outline = [
      [-length, 0], [half-length, -half], [length-half, -half],
      [length, 0], [length-half, half], [half-length, half],
    ]
    const plane = z => outline.map(([a,b]) => {
      const y = cy + (vertical ? a : b)
      return vertex(world(cx + (vertical ? -b : a) + y * .082, y, z))
    })
    const back = plane(.034), front = plane(.086)
    for (let i=0; i<6; i++) {
      const next = (i+1)%6
      face(back[i], back[next], front[next], front[i], '#14936a', surface)
    }
    face(front[0], front[1], front[2], front[3], '#76ff9d', surface)
    face(front[3], front[4], front[5], front[0], '#76ff9d', surface)
  }
  at(x, 2.842, -3.612, 0, () => {
    for (let digit=0; digit<4; digit++) {
      const center = (digit-1.5)*.45 + (digit<2 ? -.071 : .071)
      bars.forEach(([dx,dy,vertical], i) => {
        segment(center+dx, dy, vertical, clockSurface + digit*7 + i)
      })
    }
    for (const y of [-.108,.108]) {
      ball(.082*y,y,.073,.042,.042,.028,'#79ffa3',16,10,0,clockSurface+28)
    }
  })
}
