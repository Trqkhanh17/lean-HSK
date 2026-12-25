// Deterministic ink ridges keep the illustration stable between reviews.
function ridge(points, seed) {
  const coords = [];
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1],
      [a, b] = points[i];
    for (let j = x; j < a; j += 2) {
      const t = (j - x) / (a - x),
        v = j + seed;
      coords.push(
        j +
          "," +
          (
            y +
            (b - y) * t +
            Math.sin(v * 0.19) * 2 +
            Math.sin(v * 1.76) * 1.5 +
            Math.sin(v * 0.077) * 3
          ).toFixed(1),
      );
    }
  }
  return coords.join(" ") + " 810,280 0,280";
}
function Pine({ x, y, h }) {
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + h / 60 + ")"}>
      <path d="M-1 1L0 -60 2 0" />
      {Array.from({ length: 10 }, (_, i) => (
        <path
          key={i}
          transform={
            "translate(0 " +
            (-59 + 4.8 * i) +
            ") scale(" +
            (0.38 + i * 0.074) +
            " 1)"
          }
          d="M0 -2Q-4 6 -14 9L-8 9 -17 13 -4 10 -6 12 0 9 6 12 5 10 17 13 10 9 13 10Q6 6 0 -2"
        />
      ))}
    </g>
  );
}
export default function Landscape() {
  return (
    <svg
      className="land"
      viewBox="0 0 800 280"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="haze">
          <stop stopColor="#e5efde" />
          <stop offset=".22" stopColor="#e5efde" stopOpacity=".99" />
          <stop offset=".62" stopColor="#e5efde" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="paper" x2=".3" y2="1">
          <stop stopColor="#dcebdc" />
          <stop offset=".66" stopColor="#fff2d5" />
          <stop offset="1" stopColor="#cfdfce" />
        </linearGradient>
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".56"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <path fill="url(#paper)" d="M0 0H800V280H0z" />
      <circle cx="568" cy="83" r="43" fill="#ed8659" />
      <path
        fill="#fff4d9"
        opacity=".6"
        d="M420 83q92 -8 121 -1t102 2l-143 2zM523 67q53 -1 93 -5l84 4z"
      />
      {[
        [
          "#cfdbc6",
          [
            [0, 170],
            [310, 90],
            [396, 132],
            [461, 84],
            [480, 91],
            [504, 68],
            [530, 110],
            [560, 125],
            [640, 64],
            [698, 95],
            [780, 30],
            [810, 60],
          ],
        ],
        [
          "#aec8b6",
          [
            [0, 160],
            [300, 145],
            [390, 104],
            [447, 145],
            [474, 118],
            [529, 166],
            [593, 118],
            [618, 132],
            [679, 72],
            [716, 107],
            [770, 54],
            [810, 21],
          ],
        ],
        [
          "#81aa98",
          [
            [0, 189],
            [289, 140],
            [348, 160],
            [393, 133],
            [429, 170],
            [489, 189],
            [564, 146],
            [593, 156],
            [676, 115],
            [700, 137],
            [749, 86],
            [810, 61],
          ],
        ],
        [
          "#568b7d",
          [
            [0, 215],
            [318, 172],
            [380, 181],
            [412, 172],
            [468, 209],
            [552, 175],
            [593, 190],
            [684, 147],
            [730, 153],
            [769, 128],
            [810, 95],
          ],
        ],
      ].map(([fill, p], i) => (
        <polygon key={i} points={ridge(p, i * 53)} fill={fill} />
      ))}
      <path fill="#dce6ce" d="M0 202Q430 190 543 199T800 195V280H0Z" />
      {Array.from({ length: 58 }, (_, i) => (
        <path
          key={i}
          stroke={i % 3 ? "#fff8d9" : "#83ae9e"}
          strokeWidth={1 + (i % 2)}
          opacity=".69"
          d={
            "M" +
            (320 + ((i * 167) % 475)) +
            " " +
            (203 + ((i * 31) % 77)) +
            "h" +
            (6 + (i % 43))
          }
        />
      ))}
      <g fill="#164f48">
        <path d="M525 225Q566 205 601 210L630 191 699 183 761 136 800 121V280H724L666 244 596 235Z" />
        {Array.from({ length: 37 }, (_, i) => (
          <Pine
            key={i}
            x={588 + i * 6}
            y={220 - i * i * 0.06}
            h={20 + Math.sin(i * 5) * 11 + i * 0.77}
          />
        ))}
        <g transform="translate(662 188)">
          <path d="M-27 9L-18 -103H18L27 9Z" fill="#634938" />
          {[0, 1, 2, 3, 4].map((i) => (
            <g
              key={i}
              transform={
                "translate(0 " + -i * 22 + ") scale(" + (1 - i * 0.105) + " 1)"
              }
            >
              <path d="M-24 0H24V-21H-24Z" fill="#a45130" />
              {[-15, -5, 5, 15].map((x) => (
                <path
                  key={x}
                  fill="#f2c684"
                  d={"M" + (x - 3) + " -4v-12h6v12z"}
                />
              ))}
              <path d="M-34 0H34V4H-34ZM-45 -27Q-36 -17 0 -36Q35 -17 45 -27L38 -19Q0 -11 -38 -19Z" />
            </g>
          ))}
          <path d="M-25 -112Q-5 -113 0 -141Q5 -113 25 -112ZM-39 0H39V10H-39Z" />
        </g>
        <Pine x={757} y={195} h={95} />
        <Pine x={795} y={204} h={149} />
        <Pine x={610} y={216} h={65} />
        <path d="M421 238q24 6 53 -2l-9 8h-33zM448 238v-39l2 39z" />
        <path fill="#f9edd3" d="M447 203q-3 15 -17 31h17Z" />
        <path d="M693 280q45 -52 107 -62v62Z" />
      </g>
      <g fill="none" stroke="#284c40" strokeWidth="2" strokeLinecap="round">
        {[
          [455, 52],
          [480, 43],
          [498, 57],
          [444, 66],
        ].map(([x, y], i) => (
          <path
            key={i}
            transform={
              "translate(" + x + " " + y + ") scale(" + (1 - i * 0.12) + ")"
            }
            d="M-10 -4Q-2 -3 0 2Q2 -4 10 -5"
          />
        ))}
      </g>
      <path filter="url(#grain)" opacity=".15" d="M0 0H800V280H0z" />
      <path fill="url(#haze)" d="M0 0H800V280H0z" />
    </svg>
  );
}
