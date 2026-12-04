// Ajuda nos filtros por data das páginas do Arquivo.

// Date -> "aaaa-mm-dd" no fuso do navegador (mesmo formato do campo type="date")
export function dataTexto(data: Date): string {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

// true quando a data está entre "de" e "até" (campos vazios não limitam)
export function dentroDoPeriodo(data: Date, de: string, ate: string): boolean {
  const dia = dataTexto(data);
  if (de && dia < de) {
    return false;
  }
  if (ate && dia > ate) {
    return false;
  }
  return true;
}
