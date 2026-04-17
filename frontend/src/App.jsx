import { useState, useEffect } from 'react'

function App() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [form, setForm] = useState({ centro_costos: '', item: '', cantidad: 1, monto_estimado: '' });

  const fetchSolicitudes = async () => {
    try {
      const res = await fetch('http://localhost:3001/solicitudes');
      if(res.ok) {
        const data = await res.json();
        setSolicitudes(data);
      }
    } catch(err) {
      console.error(err);
    }
  }

  useEffect(() => {
    fetchSolicitudes();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3001/solicitudes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({...form, cantidad: parseInt(form.cantidad), monto_estimado: parseFloat(form.monto_estimado)})
      });
      if(res.ok) {
        alert("Solicitud creada!");
        setForm({ centro_costos: '', item: '', cantidad: 1, monto_estimado: '' });
        fetchSolicitudes();
      } else {
        alert("Error creando solicitud");
      }
    } catch(err) {
      console.error(err);
    }
  };

  const handleApproval = async (id, estado, justificacion = '') => {
    try {
      const res = await fetch(`http://localhost:3001/solicitudes/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado, justificacion_rechazo: justificacion })
      });
      if(res.ok) {
        fetchSolicitudes();
      }
    } catch(err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold text-blue-800 mb-8">Educando S.A. - Compras</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Formulario HU-01 */}
        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Registrar Solicitud</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input className="border p-2 rounded" placeholder="Centro de Costos" value={form.centro_costos} onChange={e => setForm({...form, centro_costos: e.target.value})} required/>
            <input className="border p-2 rounded" placeholder="Item a comprar" value={form.item} onChange={e => setForm({...form, item: e.target.value})} required/>
            <div className="flex gap-4">
              <input type="number" className="border p-2 rounded w-1/3" placeholder="Cantidad" value={form.cantidad} onChange={e => setForm({...form, cantidad: e.target.value})} required min="1"/>
              <input type="number" step="0.01" className="border p-2 rounded w-2/3" placeholder="Monto Total Estimado ($)" value={form.monto_estimado} onChange={e => setForm({...form, monto_estimado: e.target.value})} required/>
            </div>
            <button type="submit" className="bg-blue-600 text-white p-2 rounded font-semibold hover:bg-blue-700">Crear Solicitud</button>
          </form>
        </div>

        {/* Bandeja del Jefe (HU-02) */}
        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Bandeja de Aprobaciones (Jefe)</h2>
          <ul className="space-y-3">
            {solicitudes.map(sol => (
              <li key={sol.id} className="p-3 border rounded flex flex-col gap-2 bg-gray-50">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-gray-800">{sol.item} (x{sol.cantidad})</p>
                    <p className="text-sm text-gray-500">Centro: {sol.centro_costos} | ${sol.monto_estimado}</p>
                  </div>
                  <span className={`px-3 py-1 rounded text-sm font-bold ${sol.estado === 'PENDIENTE' ? 'bg-yellow-200 text-yellow-800' : typeof sol.estado === 'string' && sol.estado.includes('REJECT') ? 'bg-red-200 text-red-800' : sol.estado === 'REQUIRES_FINANCES' ? 'bg-purple-200 text-purple-800' : 'bg-green-200 text-green-800'}`}>
                    {sol.estado}
                  </span>
                </div>
                {sol.estado === 'PENDIENTE' && (
                  <div className="flex justify-end gap-2 mt-2 pt-2 border-t">
                    <button onClick={() => handleApproval(sol.id, 'APPROVED')} className="bg-green-600 text-white px-3 py-1 text-sm rounded hover:bg-green-700">Aprobar</button>
                    <button onClick={() => {
                      const motivo = prompt("Ingrese motivo de rechazo:");
                      if(motivo) handleApproval(sol.id, 'REJECTED', motivo);
                    }} className="bg-red-600 text-white px-3 py-1 text-sm rounded hover:bg-red-700">Rechazar</button>
                  </div>
                )}
                {sol.justificacion_rechazo && (
                  <p className="text-xs text-red-600 italic">Motivo: {sol.justificacion_rechazo}</p>
                )}
              </li>
            ))}
            {solicitudes.length === 0 && <p className="text-gray-500 text-sm">No hay solicitudes cargadas.</p>}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default App
