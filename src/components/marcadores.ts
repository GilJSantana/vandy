export interface Parte {
  texto: string;
  marcador: boolean;
}

/** Separa "Pedido mínimo de [R$ VALOR]." em trechos, marcando os [ASSIM]. */
export function separarMarcadores(texto: string): Parte[] {
  return texto
    .split(/(\[[^\]]+\])/)
    .filter(Boolean)
    .map((parte) => ({ texto: parte, marcador: /^\[[^\]]+\]$/.test(parte) }));
}
