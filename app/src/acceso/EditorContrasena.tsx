import { useState, type FormEvent } from 'react';
import { MENSAJES, problemaContrasena, type ErrorContrasena, type GestorContrasena } from './contrasena';

/** Ventana de Ajustes › Perfil y cuenta para cambiar la contraseña del profesor. */
export default function EditorContrasena({ gestor, usuario, onCerrar }: { gestor: GestorContrasena; usuario?: string | null; onCerrar: () => void }) {
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [repetida, setRepetida] = useState('');
  const [ver, setVer] = useState(false);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [listo, setListo] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!actual) { setError('Escribe tu contraseña actual.'); return; }
    const p = problemaContrasena(nueva, repetida, actual, usuario);
    if (p) { setError(p); return; }
    setOcupado(true); setError('');
    try { await gestor.cambiar(actual, nueva); setListo(true); setActual(''); setNueva(''); setRepetida(''); }
    catch (x) { setError(MENSAJES[(x as Error).message as ErrorContrasena] ?? MENSAJES.red); }
    finally { setOcupado(false); }
  };

  const tipo = ver ? 'text' : 'password';
  return (
    <div className="pe-fondo" onClick={(e) => e.target === e.currentTarget && !ocupado && onCerrar()}>
      <div className="pe-ventana" role="dialog" aria-modal="true" aria-label="Cambiar contraseña">
        <h2>🔒 Cambiar contraseña</h2>
        {listo ? (
          <>
            <p className="pe-nota ru-bien" role="status">Contraseña actualizada ✓. Desde ahora inicia sesión con la contraseña nueva; la anterior ya no funciona. Tu sesión sigue abierta.</p>
            <div className="pe-botones"><button className="btn" onClick={onCerrar} autoFocus>Listo</button></div>
          </>
        ) : (
          <form onSubmit={enviar}>
            {/* Campo oculto para que el gestor de contraseñas del navegador asocie la contraseña a la cuenta. */}
            {usuario && <input type="text" name="username" autoComplete="username" value={usuario} readOnly hidden />}
            <label className="pe-campo">Contraseña actual
              <input type={tipo} autoComplete="current-password" value={actual} maxLength={200} autoFocus onChange={(e) => setActual(e.target.value)} />
            </label>
            <label className="pe-campo">Contraseña nueva
              <input type={tipo} autoComplete="new-password" value={nueva} maxLength={72} onChange={(e) => setNueva(e.target.value)} />
            </label>
            <label className="pe-campo">Repite la contraseña nueva
              <input type={tipo} autoComplete="new-password" value={repetida} maxLength={72} onChange={(e) => setRepetida(e.target.value)} />
            </label>
            <label className="pe-ver"><input type="checkbox" checked={ver} onChange={(e) => setVer(e.target.checked)} /> Mostrar contraseñas</label>
            <p className="pe-nota">Al menos 8 caracteres, con letras y números, distinta de la actual y sin tu nombre de usuario.</p>
            {error && <p className="err" role="alert">{error}</p>}
            <div className="pe-botones">
              <button className="btn" disabled={ocupado}>{ocupado ? 'Cambiando…' : 'Cambiar contraseña'}</button>
              <button type="button" className="btn sec" disabled={ocupado} onClick={onCerrar}>Cancelar</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
