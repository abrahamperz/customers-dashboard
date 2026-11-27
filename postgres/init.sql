-- Schema + seed for the customers table. Runs automatically on first
-- container start (mounted into /docker-entrypoint-initdb.d). The backend's
-- test suite replays this same file against pg-mem, so it stays the single
-- source of truth for both the real database and the tests.

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'PENDING', 'BLOCKED')),
  created_at TIMESTAMPTZ NOT NULL
);

INSERT INTO customers (id, name, email, status, created_at) VALUES
  ('1', 'Juan Pérez', 'juan.perez@example.com', 'ACTIVE', '2024-01-15T10:00:00.000Z'),
  ('2', 'María González', 'maria.gonzalez@example.com', 'ACTIVE', '2024-02-03T09:30:00.000Z'),
  ('3', 'Carlos Muñoz', 'carlos.munoz@example.com', 'PENDING', '2024-02-20T14:15:00.000Z'),
  ('4', 'Ana Núñez', 'ana.nunez@example.com', 'BLOCKED', '2024-03-01T08:45:00.000Z'),
  ('5', 'Luis Fernández', 'luis.fernandez@example.com', 'ACTIVE', '2024-03-10T11:20:00.000Z'),
  ('6', 'Sofía Ramírez', 'sofia.ramirez@example.com', 'PENDING', '2024-03-18T16:00:00.000Z'),
  ('7', 'Diego Vázquez', 'diego.vazquez@example.com', 'ACTIVE', '2024-04-02T13:10:00.000Z'),
  ('8', 'Valentina Gómez', 'valentina.gomez@example.com', 'BLOCKED', '2024-04-14T10:50:00.000Z'),
  ('9', 'Javier Rodríguez', 'javier.rodriguez@example.com', 'ACTIVE', '2024-04-25T09:05:00.000Z'),
  ('10', 'Camila Jiménez', 'camila.jimenez@example.com', 'PENDING', '2024-05-05T15:30:00.000Z'),
  ('11', 'Andrés López', 'andres.lopez@example.com', 'ACTIVE', '2024-05-16T12:00:00.000Z'),
  ('12', 'Lucía Martínez', 'lucia.martinez@example.com', 'ACTIVE', '2024-05-28T08:20:00.000Z'),
  ('13', 'Pablo Sánchez', 'pablo.sanchez@example.com', 'BLOCKED', '2024-06-09T17:40:00.000Z'),
  ('14', 'Daniela Flórez', 'daniela.florez@example.com', 'ACTIVE', '2024-06-21T10:10:00.000Z'),
  ('15', 'Ricardo Peña', 'ricardo.pena@example.com', 'PENDING', '2024-07-02T14:35:00.000Z'),
  ('16', 'Isabel Cortés', 'isabel.cortes@example.com', 'ACTIVE', '2024-07-14T09:55:00.000Z'),
  ('17', 'Fernando Ibáñez', 'fernando.ibanez@example.com', 'ACTIVE', '2024-07-26T16:25:00.000Z'),
  ('18', 'Patricia Beltrán', 'patricia.beltran@example.com', 'BLOCKED', '2024-08-06T11:15:00.000Z'),
  ('19', 'Roberto Suárez', 'roberto.suarez@example.com', 'ACTIVE', '2024-08-18T13:45:00.000Z'),
  ('20', 'Gabriela Ortíz', 'gabriela.ortiz@example.com', 'PENDING', '2024-08-29T10:05:00.000Z'),
  ('21', 'Alejandro Cárdenas', 'alejandro.cardenas@example.com', 'ACTIVE', '2024-09-09T15:00:00.000Z'),
  ('22', 'Natalia Esquivel', 'natalia.esquivel@example.com', 'ACTIVE', '2024-09-20T09:40:00.000Z'),
  ('23', 'Hugo Zárate', 'hugo.zarate@example.com', 'BLOCKED', '2024-10-01T12:30:00.000Z'),
  ('24', 'Elena Villaseñor', 'elena.villasenor@example.com', 'PENDING', '2024-10-13T08:50:00.000Z'),
  ('25', 'Óscar Delgado', 'oscar.delgado@example.com', 'ACTIVE', '2024-10-24T17:20:00.000Z')
ON CONFLICT (id) DO NOTHING;
