import { createElement as h, useMemo, useState, useRef, useLayoutEffect, type MouseEvent, type KeyboardEvent, type PointerEvent } from "react";
import { getLocation, rowsFor, placesFor, locationLabel, type SeatChoice, type Location } from "./locations";

type MapPlace = Location & { x: number; y: number };
const zoomLevels = [1, 1.5, 2, 3, 5, 8];

// Projeta os lugares da maquete em um mapa superior. A curva conserva a forma
// semicircular; nos demais setores a primeira fileira fica próxima do campo.
export function makeSeatMap(sector: number) {
  const points: MapPlace[] = [];
  for (let row = 1; row <= rowsFor(sector); row++) {
    for (const p of placesFor(sector, row)) {
      points.push({ ...p, x: p.eye[0], y: sector === 1 ? p.eye[2] : Math.abs(p.eye[2]) });
    }
  }
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const minX = Math.min(...xs) - 1.3, minY = Math.min(...ys) - 1.3;
  const width = Math.max(...xs) + 1.3 - minX, height = Math.max(...ys) + 1.3 - minY;
  const seatPath = points.map(({x,y}) => `M${(x-.21).toFixed(2)},${(y-.21).toFixed(2)}h.42v.42h-.42z`).join("");
  return { points, minX, minY, width, height, seatPath };
}

// Um único caminho SVG desenha todos os assentos e conserva corredores reais
// da maquete, sem milhares de botões no DOM. O clique encontra o lugar mais próximo.
export function SeatPicker({ sector, choice, onChange, suffix = "" }: {
  sector: number; choice?: SeatChoice; onChange: (choice: SeatChoice) => void; suffix?: string;
}) {
  const map = useMemo(() => makeSeatMap(sector), [sector]);
  const selected = getLocation(sector, choice);
  const dot = map.points.find(p => p.row === selected.row && p.place === selected.place)!;
  const [zoomIndex, setZoomIndex] = useState(0);
  const [hover, setHover] = useState<MapPlace | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const zoom = zoomLevels[zoomIndex];
  const base = Math.min(300, 170 * map.width / map.height);
  useLayoutEffect(() => {
    const container = viewport.current, el = svg.current;
    if (!container || !el) return;
    // Recentrar no lugar selecionado ao aproximar o mapa.
    const p = el.createSVGPoint(); p.x = dot.x; p.y = dot.y;
    const transform = el.getScreenCTM(); if (!transform) return;
    const screen = p.matrixTransform(transform), rect = container.getBoundingClientRect();
    container.scrollLeft += screen.x - rect.left - rect.width / 2;
    container.scrollTop += screen.y - rect.top - rect.height / 2;
  }, [zoomIndex, sector, collapsed]);
  function pointAt(event: MouseEvent<SVGSVGElement> | PointerEvent<SVGSVGElement>) {
    const el = event.currentTarget, transform = el.getScreenCTM();
    if (!transform) return null;
    const p = el.createSVGPoint(); p.x = event.clientX; p.y = event.clientY;
    const target = p.matrixTransform(transform.inverse());
    let best: MapPlace | null = null, distance = Infinity;
    for (const place of map.points) {
      const d = (place.x - target.x)**2 + (place.y - target.y)**2;
      if (d < distance) { best = place; distance = d; }
    }
    return distance <= 1.45 ? best : null;
  }
  function keyboard(event: KeyboardEvent<SVGSVGElement>) {
    let row = selected.row, place = selected.place;
    if (event.key === "ArrowLeft") place--;
    else if (event.key === "ArrowRight") place++;
    else if (event.key === "ArrowUp") row--;
    else if (event.key === "ArrowDown") row++;
    else return;
    event.preventDefault();
    row = Math.min(rowsFor(sector), Math.max(1,row));
    const options = placesFor(sector,row);
    if (row !== selected.row) place = Math.round(place / placesFor(sector,selected.row).length * options.length);
    onChange({ row, place: Math.max(1,Math.min(options.length,place)) });
  }
  const button = (text: string, label: string, action: () => void, disabled = false) =>
    h("button", { type:"button", title:label, "aria-label":label+suffix, onClick:action, disabled },text);
  return h("div", { className: "seat-picker" },
    h("div", { className:"seat-picker-title" },
      h("div",null,h("small",null,"MAPA DE LUGARES"),h("strong",{"aria-live":"polite"},locationLabel(selected))),
      button(collapsed ? "+" : "−", collapsed?"Expandir mapa":"Recolher mapa", () => setCollapsed(!collapsed))
    ),
    !collapsed && h("div",{className:"seat-picker-body"},
      h("div",{className:"seat-map-toolbar"}, h("span",null, sector === 1 ? "CAMPO →" : "↑ CAMPO"),
        h("div",{className:"seat-map-zoom"},
          button("−","Afastar mapa",()=>setZoomIndex(Math.max(0,zoomIndex-1)),zoomIndex===0),
          h("span",null,zoom+"×"),
          button("+","Aproximar mapa",()=>setZoomIndex(Math.min(zoomLevels.length-1,zoomIndex+1)),zoomIndex===zoomLevels.length-1),
          button("⊙","Ver todos os lugares",()=>setZoomIndex(0))
        )
      ),
      h("div",{className:"seat-map-viewport",ref:viewport},
        h("svg",{
          ref:svg,className:"seat-map-svg",role:"application",tabIndex:0,
          "aria-label":"Mapa de lugares"+suffix,
          "aria-description":"Clique em um lugar ou navegue pelas setas do teclado.",
          viewBox:`${map.minX} ${map.minY} ${map.width} ${map.height}`,
          style:{width:`${base*zoom}px`,height:`${base*zoom*map.height/map.width}px`},
          onClick:(event:MouseEvent<SVGSVGElement>)=>{const p=pointAt(event);if(p)onChange({row:p.row,place:p.place});},
          onPointerMove:(event:PointerEvent<SVGSVGElement>)=>{if(event.pointerType==="mouse")setHover(pointAt(event));},
          onPointerLeave:()=>setHover(null),onKeyDown:keyboard
        },
          h("path",{d:map.seatPath,fill:"#a0a5ad"}),
          hover && h("circle",{cx:hover.x,cy:hover.y,r:.48,fill:"#ffe6ed",pointerEvents:"none"}),
          h("circle",{cx:dot.x,cy:dot.y,r:.67,fill:"#d81032",stroke:"white",strokeWidth:.17,pointerEvents:"none"}),
          h("circle",{cx:dot.x,cy:dot.y,r:1.15,fill:"none",stroke:"#ff4d69",strokeWidth:.16,pointerEvents:"none"})
        )
      ),
      h("div",{className:"seat-map-legend"},h("span",null,h("i",{className:"seat-dot"}),"Disponível"),h("span",null,h("i",{className:"seat-dot selected-dot"}),"Selecionado"),
        h("span",{className:"seat-hover"},hover?locationLabel(hover):"Clique no mapa"))
    ),
    h("small",{className:"seat-note"},"Posições ilustrativas da maquete • não são assentos oficiais.")
  );
}
