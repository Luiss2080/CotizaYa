import type { Config } from './lib/modelo';

// Formularios y consultas propios de esta app.
export const config: Config = {
  uno: "cotización",
  resumen: {"etiqueta":"Saldo por cobrar","dinero":true,"sql":"SELECT COALESCE((SELECT SUM(cantidad*precio) FROM items WHERE cotizacion_id = c.id),0) - COALESCE((SELECT SUM(monto) FROM pagos WHERE cotizacion_id = c.id),0) AS v FROM cotizaciones c WHERE c.id = ?"},
  campos: [{"etiqueta":"Cliente","tipo":"texto"},{"etiqueta":"Teléfono","tipo":"texto?"},{"etiqueta":"Trabajo a cotizar","tipo":"texto"}],
  insertar: [{"sql":"INSERT INTO clientes (nombre, telefono) VALUES (?, ?)","args":[0,1]},{"sql":"INSERT INTO cotizaciones (cliente_id, concepto, fecha) VALUES (?, ?, ?)","args":["prev",2,"hoy"]}],
  listar: "SELECT c.id, c.concepto || ' · ' || k.nombre AS titulo, c.estado || ' · ' || c.fecha AS detalle FROM cotizaciones c JOIN clientes k ON k.id = c.cliente_id ORDER BY c.id DESC",
  secciones: [{"titulo":"Ítems","campos":[{"etiqueta":"Descripción","tipo":"texto"},{"etiqueta":"Cantidad","tipo":"positivo"},{"etiqueta":"Precio unitario (Bs)","tipo":"positivo"}],"insertar":{"sql":"INSERT INTO items (cotizacion_id, descripcion, cantidad, precio) VALUES (?, ?, ?, ?)","args":["id",0,1,2]},"listar":"SELECT id, descripcion AS titulo, cantidad || ' x Bs ' || precio AS detalle FROM items WHERE cotizacion_id = ? ORDER BY id"},{"titulo":"Anticipos y pagos","campos":[{"etiqueta":"Monto (Bs)","tipo":"positivo"}],"insertar":{"sql":"INSERT INTO pagos (cotizacion_id, monto, fecha) VALUES (?, ?, ?)","args":["id",0,"hoy"]},"listar":"SELECT id, 'Bs ' || monto AS titulo, fecha AS detalle FROM pagos WHERE cotizacion_id = ? ORDER BY id DESC"}],
};
