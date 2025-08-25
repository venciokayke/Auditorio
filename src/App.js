import React from "react";

// Escala: 1 m = 10 px
const SCALE = 10;

// Medidas principais (em metros)
// Edifício e zonas – assumindo formato retangular, palco à frente, acessos no fundo
const dims = {
  building: { w: 45, h: 44 }, // largura x profundidade totais
  lobby: { w: 45, h: 6 }, // saguão de entrada (fundo)
  controlRoom: { w: 6, h: 3 }, // sala de som/iluminação no fundo, centralizada
  audience: { w: 45, h: 23 }, // área da plateia (poltronas + corredores)
  stage: { w: 28, h: 10 }, // boca de palco
  backstage: { w: 28, h: 5 }, // coxia/camarins atrás do palco
  wings: { left: 4, right: 4, h: 10 }, // coxias laterais (à altura do palco)
};

// Plateia: 800 assentos = 40 por fileira x 20 fileiras
// 3 blocos: esquerdo 12, central 16, direito 12
// Corredores: 4 no total (2 laterais = 1.50 m; 2 centrais = 1.80 m)
// Profundidade de fileira (fileira a fileira): 0.95 m
// Largura de assento: 0.52 m
const seating = {
  rows: 20,
  seatsPerRow: 40,
  leftBlock: 12,
  centerBlock: 16,
  rightBlock: 12,
  seatW: 0.52,
  rowPitch: 0.95,
  aisleSide: 1.5,
  aisleInner: 1.8,
  frontBuffer: 2.0, // vala/orquestra/área livre
  rearCrossAisle: 2.0, // corredor de circulação no fundo da plateia
  sideClearance: 1.0, // respiro lateral junto às paredes
};

// Utilitários
const m2px = (m) => m * SCALE;

function DimLine({ x1, y1, x2, y2, label }) {
  const midx = (x1 + x2) / 2;
  const midy = (y1 + y2) / 2;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="black" strokeDasharray="4 4" />
      {label && (
        <text x={midx} y={midy - 4} fontSize={10} textAnchor="middle">
          {label}
        </text>
      )}
    </g>
  );
}

function Label({ x, y, children, anchor = "middle" }) {
  return (
    <text x={x} y={y} fontSize={12} textAnchor={anchor} style={{ userSelect: "none" }}>
      {children}
    </text>
  );
}

export default function AuditoriumPlan() {
  const W = dims.building.w;
  const H = dims.building.h;

  // Offsets (0,0) no canto superior esquerdo do prédio
  const buildingX = 0;
  const buildingY = 0;

  // Zonas ao longo da profundidade (de trás para frente)
  const lobbyY = buildingY;
  const audienceY = lobbyY + dims.lobby.h;
  const stageY = audienceY + dims.audience.h;
  const backstageY = stageY + dims.stage.h;

  // Control room centralizada no fundo da plateia, embutida no lobby (janela para a plateia)
  const controlX = (W - dims.controlRoom.w) / 2;
  const controlY = lobbyY + dims.lobby.h - dims.controlRoom.h; // encostada na transição lobby/plateia

  // Largura útil da plateia com folgas laterais
  const audienceInnerW = W - seating.sideClearance * 2;

  // Larguras dos blocos e corredores
  const leftBlockW = seating.leftBlock * seating.seatW; // 12 * 0.52 = 6.24 m
  const centerBlockW = seating.centerBlock * seating.seatW; // 16 * 0.52 = 8.32 m
  const rightBlockW = seating.rightBlock * seating.seatW; // 12 * 0.52 = 6.24 m
  const totalAislesW = seating.aisleSide * 2 + seating.aisleInner * 2; // 1.5*2 + 1.8*2 = 6.6 m
  const blocksTotal = leftBlockW + centerBlockW + rightBlockW; // 20.8 m
  const neededW = blocksTotal + totalAislesW; // 27.4 m
  // Centralizar conjunto dentro da largura útil
  const startX = (W - neededW) / 2;

  // Profundidade ocupada pelas 20 fileiras
  const rowsDepth = seating.rows * seating.rowPitch; // 19.0 m
  const seatsTopY = audienceY + seating.frontBuffer; // deixa 2 m livre antes da primeira fileira

  // Função que desenha os assentos como pequenos círculos
  const seatRadius = m2px(0.18) / 2; // diâmetro ~0.18 m para visualização

  // Helper para coluna X inicial de cada bloco
  const leftBlockX = startX;
  const leftInnerAisleX = leftBlockX + leftBlockW;
  const centerBlockX = leftInnerAisleX + seating.aisleInner;
  const rightInnerAisleX = centerBlockX + centerBlockW;
  const rightBlockX = rightInnerAisleX + seating.aisleInner;
  const rightSideAisleEnd = rightBlockX + rightBlockW + seating.aisleSide; // até corredor lateral direito

  // Saídas de emergência: 4 portas ao fundo (2.0 m cada), 2 portas próximas ao palco (2.0 m cada)
  const exitWidth = 2.0;

  // Cálculo de áreas (aproximadas)
  const areas = [
    { label: "Saguão / Lobby", value: dims.lobby.w * dims.lobby.h },
    { label: "Plateia (incl. corredores)", value: dims.audience.w * dims.audience.h },
    { label: "Palco", value: dims.stage.w * dims.stage.h },
    { label: "Backstage/Coxia", value: dims.backstage.w * dims.backstage.h },
  ];

  return (
    <div className="w-full h-full p-4 bg-white">
      <div className="max-w-[1200px] mx-auto">
        <h1 className="text-2xl font-semibold mb-2">Planta baixa – Auditório para 800 pessoas</h1>
        <p className="text-sm text-gray-700 mb-4">
          Escala aproximada 1:100 (no desenho 1 m = 10 px). Medidas em metros. Valores e
          larguras de corredores atendem a uma proposta padrão e devem ser verificados
          e ajustados conforme normas locais (ex.: NBR 9050 Acessibilidade, NBR 9077 Saídas de Emergência, legislação do Corpo de Bombeiros, prefeitura, etc.).
        </p>
        <div className="overflow-auto border rounded-2xl shadow flex justify-center">
          <svg
            width="100%"
            height={m2px(dims.building.h) + 100}
            viewBox={`-30 -30 ${m2px(dims.building.w) + 60} ${m2px(dims.building.h) + 60}`}
          >
            {/* Contorno do prédio */}
            <rect
              x={m2px(buildingX)}
              y={m2px(buildingY)}
              width={m2px(W)}
              height={m2px(H)}
              fill="#fafafa"
              stroke="#111"
              strokeWidth={2}
              rx={6}
            />

            {/* Divisões horizontais */}
            {/* Lobby */}
            <rect
              x={m2px(0)}
              y={m2px(lobbyY)}
              width={m2px(W)}
              height={m2px(dims.lobby.h)}
              fill="#f0f9ff"
              stroke="#0ea5e9"
            />
            <Label x={m2px(W/2)} y={m2px(lobbyY + 2)}>Lobby 45 x 6</Label>

            {/* Plateia */}
            <rect
              x={m2px(0)}
              y={m2px(audienceY)}
              width={m2px(W)}
              height={m2px(dims.audience.h)}
              fill="#f8fafc"
              stroke="#94a3b8"
            />
            <Label x={m2px(W/2)} y={m2px(audienceY + 1.5)}>Plateia 45 x 23</Label>

            {/* Palco */}
            <rect
              x={m2px((W - dims.stage.w) / 2)}
              y={m2px(stageY)}
              width={m2px(dims.stage.w)}
              height={m2px(dims.stage.h)}
              fill="#fef3c7"
              stroke="#f59e0b"
            />
            <Label x={m2px(W/2)} y={m2px(stageY + 1.5)}>Palco 28 x 10</Label>

            {/* Coxias laterais do palco */}
            <rect
              x={m2px((W - dims.stage.w) / 2 - dims.wings.left)}
              y={m2px(stageY)}
              width={m2px(dims.wings.left)}
              height={m2px(dims.wings.h)}
              fill="#fff7ed"
              stroke="#fb923c"
            />
            <rect
              x={m2px((W + dims.stage.w) / 2)}
              y={m2px(stageY)}
              width={m2px(dims.wings.right)}
              height={m2px(dims.wings.h)}
              fill="#fff7ed"
              stroke="#fb923c"
            />
            <Label x={m2px(W/2)} y={m2px(stageY + dims.wings.h + 1)}>Coxias laterais 4 m</Label>

            {/* Backstage */}
            <rect
              x={m2px((W - dims.backstage.w) / 2)}
              y={m2px(backstageY)}
              width={m2px(dims.backstage.w)}
              height={m2px(dims.backstage.h)}
              fill="#fffbeb"
              stroke="#fbbf24"
            />
            <Label x={m2px(W/2)} y={m2px(backstageY + 2.5)}>Backstage 28 x 5</Label>

            {/* Sala de controle (FOH) */}
            <rect
              x={m2px(controlX)}
              y={m2px(controlY)}
              width={m2px(dims.controlRoom.w)}
              height={m2px(dims.controlRoom.h)}
              fill="#eef2ff"
              stroke="#6366f1"
            />
            <Label x={m2px(controlX + dims.controlRoom.w/2)} y={m2px(controlY + 1.6)}>Sala técnica 6 x 3</Label>

            {/* Corredores e zonas da plateia */}
            {/* Corredores laterais */}
            <rect x={m2px(startX - seating.aisleSide)} y={m2px(audienceY)} width={m2px(seating.aisleSide)} height={m2px(dims.audience.h)} fill="#f1f5f9" />
            <rect x={m2px(rightBlockX + rightBlockW)} y={m2px(audienceY)} width={m2px(seating.aisleSide)} height={m2px(dims.audience.h)} fill="#f1f5f9" />
            {/* Corredores internos */}
            <rect x={m2px(leftInnerAisleX)} y={m2px(audienceY)} width={m2px(seating.aisleInner)} height={m2px(dims.audience.h)} fill="#e2e8f0" />
            <rect x={m2px(rightInnerAisleX)} y={m2px(audienceY)} width={m2px(seating.aisleInner)} height={m2px(dims.audience.h)} fill="#e2e8f0" />

            {/* Corredor frontal e fundo da plateia */}
            <rect x={m2px(0)} y={m2px(audienceY)} width={m2px(W)} height={m2px(seating.frontBuffer)} fill="#f1f5f9" />
            <rect x={m2px(0)} y={m2px(audienceY + seating.frontBuffer + rowsDepth)} width={m2px(W)} height={m2px(seating.rearCrossAisle)} fill="#f1f5f9" />

            {/* Assentos – desenhar 20 fileiras */}
            {Array.from({ length: seating.rows }).map((_, r) => {
              const y = seatsTopY + r * seating.rowPitch + seating.rowPitch / 2; // centro da fileira
              // Função para desenhar um bloco
              const drawBlock = (count, startXm) => {
                return Array.from({ length: count }).map((__, i) => {
                  const cx = startXm + seating.seatW * (i + 0.5);
                  return (
                    <circle key={`r${r}-c${startXm}-${i}`} cx={m2px(cx)} cy={m2px(y)} r={seatRadius} fill="#0f172a" opacity={0.65} />
                  );
                });
              };
              return (
                <g key={`row-${r}`}>
                  {/* Bloco esquerdo */}
                  {drawBlock(seating.leftBlock, leftBlockX)}
                  {/* Bloco central */}
                  {drawBlock(seating.centerBlock, centerBlockX)}
                  {/* Bloco direito */}
                  {drawBlock(seating.rightBlock, rightBlockX)}
                </g>
              );
            })}

            {/* Portas de saída de emergência (simplificadas) */}
            {/* Fundo (no lobby) – 4 portas de 2.0 m espaçadas */}
            {Array.from({ length: 4 }).map((_, i) => {
              const gap = (W - 4 * exitWidth) / 5; // 5 intervalos
              const x = gap + i * (exitWidth + gap);
              return (
                <rect key={`exit-back-${i}`} x={m2px(x)} y={m2px(lobbyY)} width={m2px(exitWidth)} height={m2px(0.4)} fill="#22c55e" />
              );
            })}
            {/* Próximo ao palco – 2 portas (uma em cada lado) */}
            <rect x={m2px(1.0)} y={m2px(stageY + 1.0)} width={m2px(exitWidth)} height={m2px(0.4)} fill="#22c55e" />
            <rect x={m2px(W - exitWidth - 1.0)} y={m2px(stageY + 1.0)} width={m2px(exitWidth)} height={m2px(0.4)} fill="#22c55e" />

            {/* Linhas de cota externas */}
            <DimLine x1={m2px(0)} y1={m2px(H) + 20} x2={m2px(W)} y2={m2px(H) + 20} label={`Largura total ${W} m`} />
            <DimLine x1={-20} y1={m2px(0)} x2={-20} y2={m2px(H)} label={`Profundidade total ${H} m`} />

            {/* Separações horizontais com cotas */}
            <DimLine x1={m2px(0)} y1={m2px(lobbyY + dims.lobby.h)} x2={m2px(W)} y2={m2px(lobbyY + dims.lobby.h)} label={`Lobby ${dims.lobby.h} m`} />
            <DimLine x1={m2px(0)} y1={m2px(audienceY + dims.audience.h)} x2={m2px(W)} y2={m2px(audienceY + dims.audience.h)} label={`Plateia ${dims.audience.h} m`} />
            <DimLine x1={m2px(0)} y1={m2px(stageY + dims.stage.h)} x2={m2px(W)} y2={m2px(stageY + dims.stage.h)} label={`Palco ${dims.stage.h} m`} />
            <DimLine x1={m2px(0)} y1={m2px(backstageY + dims.backstage.h)} x2={m2px(W)} y2={m2px(backstageY + dims.backstage.h)} label={`Backstage ${dims.backstage.h} m`} />

            {/* Legenda rápida */}
            <Label x={m2px(W) - 300} y={m2px(H) + 15} anchor="end">Legenda: azul (lobby), cinza (plateia), amarelo (palco/coxia), roxo (sala técnica), verde (saídas)</Label>
          </svg>
        </div>

        {/* Quadro de medidas e especificações */}
        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <div className="border rounded-2xl p-4">
            <h2 className="font-semibold mb-2">Resumo dimensional</h2>
            <ul className="text-sm leading-6 list-disc ml-4">
              <li>Edifício: {W} m (L) × {H} m (P)</li>
              <li>Lobby: {dims.lobby.w} × {dims.lobby.h} m; bilheteria/controle de acesso a definir</li>
              <li>Plateia: {dims.audience.w} × {dims.audience.h} m</li>
              <li>Assentos: 800 no total (20 fileiras × 40 assentos)</li>
              <li>Blocos: 12 (esq) + 16 (centro) + 12 (dir) por fileira</li>
              <li>Passagens: corredores laterais 1,50 m; internos 1,80 m; corredor frontal 2,00 m; corredor traseiro 2,00 m</li>
              <li>Passo entre fileiras: 0,95 m; largura de assento: 0,52 m</li>
              <li>Palco: {dims.stage.w} × {dims.stage.h} m; coxias laterais {dims.wings.left} m</li>
              <li>Backstage: {dims.backstage.w} × {dims.backstage.h} m</li>
              <li>Sala técnica (FOH): {dims.controlRoom.w} × {dims.controlRoom.h} m, envidraçada para a plateia</li>
            </ul>
          </div>
          <div className="border rounded-2xl p-4">
            <h2 className="font-semibold mb-2">Áreas aproximadas</h2>
            <ul className="text-sm leading-6 list-disc ml-4">
              {areas.map((a) => (
                <li key={a.label}>{a.label}: {a.value.toFixed(0)} m²</li>
              ))}
              <li>Área total construída ≈ {(
                dims.building.w * dims.building.h
              ).toFixed(0)} m²</li>
            </ul>
          </div>
        </div>

        <div className="border rounded-2xl p-4 mt-4">
          <h2 className="font-semibold mb-2">Observações técnicas</h2>
          <ul className="text-sm leading-6 list-disc ml-4">
            <li>Prever posições PCD na primeira e na última fileira (mín. 6 vagas distribuídas), com assentos companheiros.</li>
            <li>Inclinar o piso da plateia (rampa suave ou degraus de 12–16 cm) para melhorar a visibilidade; garantir rotas acessíveis.</li>
            <li>Implantar guarda-corpos, sinalização fotoluminescente, iluminação de balizamento e de emergência conforme normas aplicáveis.</li>
            <li>Dimensionar sanitários, copa, depósitos e casa de máquinas conforme ocupação (800 espectadores + equipe).</li>
            <li>HVAC e acústica: prever antecâmaras no lobby, portas acústicas no acesso à plateia, tratamento de palco e forro absorvente.</li>
            <li>As saídas de emergência e a soma das larguras de rotas de fuga devem ser validadas pelo Corpo de Bombeiros local.</li>
          </ul>
        </div>

        <p className="text-xs text-gray-500 mt-4">
          Esta é uma proposta base para discussão. Posso ajustar dimensões (formato do auditório, tamanho do palco, posição de acessos, número/posição de sanitários, camarins e depósitos) conforme seu terreno e necessidades.
        </p>
      </div>
    </div>
  );
}