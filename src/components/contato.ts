/** WhatsApp guardado como 55 + DDD + 9 dígitos de celular (validado no schema do conteúdo). */
export const FORMATO_WHATSAPP = /^55[1-9]{2}9\d{8}$/;

/** "5511991926890" → "(11) 99192-6890". */
export function formatarWhatsapp(numero: string): string {
  if (!FORMATO_WHATSAPP.test(numero)) throw new Error('WhatsApp fora do formato 55DDD9XXXXXXXX');
  return `(${numero.slice(2, 4)}) ${numero.slice(4, 9)}-${numero.slice(9)}`;
}

/** Link do WhatsApp com a mensagem inicial já escrita. */
export function linkWhatsapp(numero: string, mensagem: string): string {
  if (!FORMATO_WHATSAPP.test(numero)) throw new Error('WhatsApp fora do formato 55DDD9XXXXXXXX');
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}

/** Formulário da home com o tipo de negócio pré-selecionado (QueroRevender lê ?negocio=). */
export function linkFormulario(negocio: string): string {
  return `/?negocio=${encodeURIComponent(negocio)}#quero-revender`;
}
