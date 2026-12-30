export interface BrandPatternProps {
  tone?: 'light' | 'dark';
  variant?: 'hero' | 'split' | 'subtle';
  className?: string;
}

/**
 * Padrão gráfico oficial da DeuLiga (linhas de quadra + silhueta de pin)
 * usado como watermark sutil nas seções.
 */
export function BrandPattern({
  tone = 'light',
  variant = 'hero',
  className = '',
}: BrandPatternProps) {
  const strokeColor = tone === 'dark' ? '#F5F1E8' : '#9BAE9D';
  const strokeOpacity = tone === 'dark' ? 0.06 : 0.14;
  const pinOpacity = tone === 'dark' ? 0.06 : 0.12;

  if (variant === 'split') {
    return (
      <svg
        viewBox="0 0 1440 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        className={`pointer-events-none select-none ${className}`}
        aria-hidden="true"
      >
        <g stroke={strokeColor} strokeOpacity={strokeOpacity} strokeWidth="14" strokeLinecap="round">
          <line x1="720" y1="-20" x2="720" y2="440" />
          <circle cx="720" cy="210" r="115" />
          <path d="M-40 40H190C220 40 245 65 245 95V325C245 355 220 380 190 380H-40" />
          <path d="M245 140C295 162 295 258 245 280" />
          <path d="M1480 40H1250C1220 40 1195 65 1195 95V325C1195 355 1220 380 1250 380H1480" />
          <path d="M1195 140C1145 162 1145 258 1195 280" />
        </g>
        <path
          d="M1240 45C1186 45 1142 89 1142 143C1142 208 1225 276 1236 285C1238.5 287 1241.5 287 1244 285C1255 276 1338 208 1338 143C1338 89 1294 45 1240 45ZM1240 176C1221.8 176 1207 161.2 1207 143C1207 124.8 1221.8 110 1240 110C1258.2 110 1273 124.8 1273 143C1273 161.2 1258.2 176 1240 176Z"
          fill={strokeColor}
          fillOpacity={pinOpacity}
        />
      </svg>
    );
  }

  if (variant === 'subtle') {
    return (
      <svg
        viewBox="0 0 1200 500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        className={`pointer-events-none select-none ${className}`}
        aria-hidden="true"
      >
        <g stroke={strokeColor} strokeOpacity={strokeOpacity} strokeWidth="10" strokeLinecap="round">
          <line x1="220" y1="-20" x2="220" y2="520" />
          <circle cx="220" cy="250" r="110" />
          <path d="M980 560L1280 260" />
          <circle cx="1050" cy="400" r="180" />
        </g>
        <path
          d="M1060 72C1018 72 984 106 984 148C984 198 1048 250 1056 257C1058 259 1062 259 1064 257C1072 250 1136 198 1136 148C1136 106 1102 72 1060 72ZM1060 174C1045.6 174 1034 162.4 1034 148C1034 133.6 1045.6 122 1060 122C1074.4 122 1086 133.6 1086 148C1086 162.4 1074.4 174 1060 174Z"
          fill={strokeColor}
          fillOpacity={pinOpacity}
        />
      </svg>
    );
  }

  // hero (inspirado diretamente no painel "PADRÃO GRÁFICO" do manual da marca)
  return (
    <svg
      viewBox="0 0 1440 760"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <g stroke={strokeColor} strokeOpacity={strokeOpacity} strokeWidth="18" strokeLinecap="round">
        {/* Grande arco lateral esquerdo */}
        <path d="M-120 120C140 160 280 330 220 560C180 690 70 760 -40 800" />
        {/* Linha de meio-campo e círculo central */}
        <line x1="650" y1="-40" x2="650" y2="800" />
        <circle cx="650" cy="400" r="145" />
        {/* Linha diagonal suave da quadra */}
        <line x1="1020" y1="790" x2="1480" y2="410" />
      </g>

      {/* Silhueta do Pin no canto superior direito */}
      <path
        d="M1275 30C1206 30 1150 86 1150 155C1150 239 1255 327 1269 338C1272.5 341 1277.5 341 1281 338C1295 327 1400 239 1400 155C1400 86 1344 30 1275 30ZM1275 198C1251.3 198 1232 178.7 1232 155C1232 131.3 1251.3 112 1275 112C1298.7 112 1318 131.3 1318 155C1318 178.7 1298.7 198 1275 198Z"
        fill={strokeColor}
        fillOpacity={pinOpacity}
      />

      {/* Silhueta sutil menor na base direita */}
      <circle
        cx="1140"
        cy="670"
        r="190"
        stroke={strokeColor}
        strokeOpacity={strokeOpacity * 0.75}
        strokeWidth="12"
      />
    </svg>
  );
}
