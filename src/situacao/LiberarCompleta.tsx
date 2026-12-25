import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PLANTA_COMPLETA } from '../config';

/** Quem comprou a Planta de Situação Completa (neste navegador). */
export const CHAVE_COMPRA = 'kp_planta_completa';

export function comprou() {
  try { return localStorage.getItem(CHAVE_COMPRA) === '1'; } catch { return false; }
}

async function sha256(texto: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
}

/** Oferta + campo do código, mostrado quando a pessoa liga um item da versão completa sem ter comprado. */
export default function LiberarCompleta({ item, aoLiberar }: { item: string; aoLiberar: () => void }) {
  const [codigo, setCodigo] = useState('');
  const [aviso, setAviso] = useState('');
  const conferir = async () => {
    const limpo = codigo.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!limpo) { setAviso('Digite o código que veio no PDF da compra.'); return; }
    try {
      if ((await sha256(limpo)) === PLANTA_COMPLETA.hashCodigo) {
        try { localStorage.setItem(CHAVE_COMPRA, '1'); } catch { /* sem armazenamento: vale só nesta visita */ }
        setAviso(''); aoLiberar();
      } else setAviso('Código não reconhecido. Confira as letras no PDF da compra.');
    } catch { setAviso('Não foi possível conferir o código neste navegador.'); }
  };
  return (
    <div className="situacao-extra-corpo">
      <p>{item} faz parte da <b>Planta de Situação Completa</b>: cota até a esquina e contorno do lote, por {PLANTA_COMPLETA.preco} (pagamento único). Os próximos itens entram sem custo extra.</p>
      <a className="button button-primary" href={PLANTA_COMPLETA.link} target="_blank" rel="noopener">Comprar · {PLANTA_COMPLETA.preco} <ArrowRight size={16} /></a>
      <div className="situacao-extra-linha">
        <label>Já comprei: tenho o código
          <input value={codigo} placeholder="Ex.: ABC-DEFG-HIJK" maxLength={20} onChange={(e) => setCodigo(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void conferir(); } }} />
        </label>
        <button type="button" className="button button-outline situacao-extra-liberar" onClick={() => void conferir()}>Liberar</button>
      </div>
      {aviso && <p className="completa-aviso">{aviso}</p>}
    </div>
  );
}
