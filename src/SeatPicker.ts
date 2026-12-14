import { createElement as h } from "react";
import { getLocation, rowsFor, placesFor, locationLabel, type SeatChoice } from "./locations";

// A seleção da fileira preserva a posição lateral relativa quando muda a quantidade de lugares.
export function SeatPicker({ sector, choice, onChange, suffix = "" }: {
  sector: number; choice?: SeatChoice; onChange: (choice: SeatChoice) => void; suffix?: string;
}) {
  const selected = getLocation(sector, choice);
  const places = placesFor(sector, selected.row);
  return h("div", { className: "seat-picker" },
    h("div", { className: "seat-picker-title" }, "ESCOLHA SUA POSIÇÃO", h("span", null, locationLabel(selected))),
    h("div", { className: "seat-picker-controls" },
      h("label", null, "Fileira", h("select", {
        "aria-label": "Fileira" + suffix, value: selected.row,
        onChange: (event: { target: { value: string } }) => {
          const row = Number(event.target.value);
          const count = placesFor(sector, row).length;
          const place = Math.max(1, Math.round(selected.place / places.length * count));
          onChange({ row, place });
        }
      }, ...Array.from({ length: rowsFor(sector) }, (_, k) => h("option", { key: k, value: k + 1 }, k + 1)))),
      h("label", null, "Lugar", h("select", {
        "aria-label": "Lugar" + suffix, value: selected.place,
        onChange: (event: { target: { value: string } }) => onChange({ row: selected.row, place: Number(event.target.value) }),
      }, ...places.map(p => h("option", { key: p.place, value: p.place }, p.place)))),
    ),
    h("div", { className: "seat-rail", role: "group", "aria-label": "Lugares na fileira" + suffix },
      ...places.map(p => h("button", {
        key: p.place, type: "button", title: locationLabel(p), "aria-label": "Selecionar lugar " + p.place + suffix,
        "aria-pressed": p.place === selected.place, className: p.place === selected.place ? "chosen" : "",
        onClick: () => onChange({ row: p.row, place: p.place }),
      }, p.place))
    ),
    h("small", { className: "seat-note" }, "Posições ilustrativas da maquete • não são assentos oficiais.")
  );
}
