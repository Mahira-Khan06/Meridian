import { useState, useEffect, useId } from "react";
import "./robot.css";
export function Robot({
  talk = false,
  thinking = false,
}: {
  talk?: boolean;
  thinking?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, ""),
    blue = "blue" + uid,
    shell = "pearl" + uid;
  const [happy, H] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => H(false), 2000);
    return () => clearTimeout(t);
  }, []);
  return (
    <svg
      className={
        "merbot " +
        (thinking ? "thinking" : talk ? "speaking" : happy ? "hello" : "idle")
      }
      viewBox="0 0 240 320"
      role="img"
      aria-label="Pearl white cat robot with deep blue armour, a curling tail and a glowing blue face"
    >
      <defs>
        <linearGradient id={shell} x2=".8" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".58" stopColor="#ddeaf8" />
          <stop offset="1" stopColor="#799ec3" />
        </linearGradient>
        <linearGradient id={blue} x2=".6" y2="1">
          <stop stopColor="#298cff" />
          <stop offset=".55" stopColor="#1243a8" />
          <stop offset="1" stopColor="#09235e" />
        </linearGradient>
      </defs>
      <g fill="#77d9ff">
        <path d="M29 55l4 13 12 3-12 4-4 12-4-12-12-4 12-3Z" />
        <path d="M190 210l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" />
        <circle cx="191" cy="33" r="3" />
        <circle cx="23" cy="206" r="2" />
      </g>
      <g
        stroke="#061c42"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill={"url(#" + shell + ")"}
      >
        <g className="mer-tail">
          <path
            d="M134 173C218 200 45 233 117 294"
            fill="none"
            stroke="#749acb"
            strokeWidth="8"
          />
          <path
            d="M109 282q-3 15 12 18"
            fill="none"
            stroke="#2161d4"
            strokeWidth="10"
          />
        </g>
        <path d="M97 168L75 209 92 218 114 175M132 171l7 42 17-2-6-45Z" />
        <path d="M78 199Q60 203 29 266Q23 289 45 292Q64 295 96 216Z" />
        <path
          d="M31 262Q53 261 61 283Q43 301 30 285Z"
          fill={"url(#" + blue + ")"}
        />
        <path d="M137 204q11-9 21 1 28 33 33 74-4 25-27 16-22-26-27-91Z" />
        <path
          d="M156 280Q168 264 190 271Q195 310 164 295Z"
          fill={"url(#" + blue + ")"}
        />
        <path
          d="M61 224l14 12-10 13 8 6M141 231l21-9 5 19 11-3"
          fill="none"
          stroke="#2560be"
        />
        <path d="M97 136l1 38 48 3-4-43" fill="#0c244c" />
        <path d="M95 163Q118 176 145 160L153 178Q128 197 90 178Z" />
        <path d="M96 115L58 142" strokeWidth="14" />
        <path d="M56 132Q36 135 15 166Q10 175 26 185L66 151Z" />
        <path
          d="M17 163q17 0 18 16l-12 9q-20-6-6-25Z"
          fill={"url(#" + blue + ")"}
        />
        <g className="mer-arm">
          <path d="M142 119L177 147" strokeWidth="15" />
          <circle cx="178" cy="146" r="10" fill="#2058c0" />
          <path d="M169 142L174 94Q191 73 211 96L190 149Q179 154 169 142Z" />
          <path
            d="M173 96Q193 111 209 98L212 87Q197 71 176 82Z"
            fill={"url(#" + blue + ")"}
          />
          <g fill="#2669cd">
            <rect
              x="179"
              y="60"
              width="9"
              height="26"
              rx="5"
              transform="rotate(-14 179 60)"
            />
            <rect x="191" y="53" width="9" height="31" rx="5" />
            <rect
              x="205"
              y="58"
              width="9"
              height="27"
              rx="5"
              transform="rotate(15 205 58)"
            />
            <path d="M183 82Q193 65 207 80L208 89 185 88Z" />
          </g>
        </g>
        <path d="M91 105Q118 88 147 106L141 144Q118 157 97 142Z" />
        <path d="M101 110l17 30 18-31" fill={"url(#" + blue + ")"} />
        <circle cx="119" cy="123" r="6" fill="#73edff" />
        <g className="mer-head">
          <path d="M110 48L123 14" stroke="#b8e7ff" />
          <circle cx="123" cy="13" r="5" fill="#78faff" />
          <path d="M67 56L63 28Q66 20 91 38Q119 33 139 39Q157 20 162 25L165 59Q183 95 147 109Q104 120 74 103Q54 83 67 56Z" />
          <path
            d="M70 35L84 44 72 53ZM144 44L156 33 157 54Z"
            fill={"url(#" + blue + ")"}
            stroke="none"
          />
          <ellipse
            cx="165"
            cy="76"
            rx="10"
            ry="18"
            fill={"url(#" + blue + ")"}
          />
          <path d="M166 67q8 8 0 16" stroke="#66eaff" fill="none" />
          <path
            d="M74 61Q104 49 145 59Q157 64 151 93Q143 109 91 103Q69 102 70 79Q69 65 74 61"
            fill="#031531"
            stroke="#2362b2"
          />
          <g className="mer-face led" stroke="#78eaff" fill="none">
            <path
              className="mer-eyes"
              d={
                thinking
                  ? "M85 82h11M125 82h11"
                  : happy
                    ? "M82 83q8-15 16 0M123 83q8-15 16 0"
                    : "M90 74v11M131 74v11"
              }
              strokeWidth="6"
            />
            <path className="mer-mouth" d="M104 90q6 7 13 0" />
          </g>
        </g>
      </g>
    </svg>
  );
}
export function useVoice() {
  const [speaking, S] = useState(false);
  useEffect(
    () => () => {
      window.speechSynthesis?.cancel();
    },
    [],
  );
  function stop() {
    window.speechSynthesis?.cancel();
    S(false);
  }
  function read(text: string) {
    stop();
    if (!window.speechSynthesis) return;
    const sentences = text.match(/[^.!?]+[.!?]?/g) || [];
    sentences.forEach((t, i) => {
      const u = new SpeechSynthesisUtterance(t);
      u.lang = "en-US";
      u.rate = 0.95;
      u.onstart = () => S(true);
      if (i === sentences.length - 1) u.onend = () => S(false);
      u.onerror = () => S(false);
      window.speechSynthesis.speak(u);
    });
  }
  return { speaking, read, stop };
}
