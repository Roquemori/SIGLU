-- =============================================================================
-- SIGLU - Sistema de Gestión de Legajos de Usuarios
-- PostgreSQL 17
-- =============================================================================

SET statement_timeout                  = 0;
SET lock_timeout                       = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout                = 0;
SET client_encoding                    = 'UTF8';
SET standard_conforming_strings        = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies  = false;
SET xmloption              = content;
SET client_min_messages    = warning;
SET row_security           = off;

SET default_tablespace        = '';
SET default_table_access_method = heap;

-- =============================================================================
-- DOMINIOS REUTILIZABLES
-- =============================================================================

CREATE DOMAIN public.dni_pe AS varchar(8)
    CHECK (VALUE ~ '^\d{8}$');

CREATE DOMAIN public.sexo_tipo AS char(1)
    CHECK (VALUE IN ('M', 'F'));

CREATE DOMAIN public.estado_civil_tipo AS varchar(20)
    CHECK (VALUE IN ('SOLTERO', 'CASADO', 'CONVIVIENTE', 'DIVORCIADO', 'VIUDO'));

-- =============================================================================
-- TABLA: rol
-- =============================================================================
CREATE TABLE public.rol (
    id          bigint       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre      varchar(50)  NOT NULL,
    descripcion text,
    created_at  timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by  bigint,
    updated_by  bigint,
    CONSTRAINT uq_rol_nombre UNIQUE (nombre)
);

ALTER TABLE public.rol OWNER TO siglu;

-- =============================================================================
-- TABLA: usuario
-- =============================================================================
CREATE TABLE public.usuario (
    id             bigint       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre_usuario varchar(50)  NOT NULL,
    correo         varchar(150) NOT NULL,
    -- bcrypt produce siempre 60 caracteres; char(60) es correcto aquí
    password_hash  char(60)     NOT NULL,
    rol_id         bigint       NOT NULL,
    activo         boolean      NOT NULL DEFAULT true,
    ultimo_acceso  timestamptz,
    created_at     timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by     bigint,
    updated_by     bigint,
    CONSTRAINT uq_usuario_nombre_usuario UNIQUE (nombre_usuario),
    CONSTRAINT uq_usuario_correo         UNIQUE (correo),
    CONSTRAINT fk_usuario_rol FOREIGN KEY (rol_id)
        REFERENCES public.rol (id) ON DELETE RESTRICT
);

ALTER TABLE public.usuario OWNER TO siglu;

CREATE INDEX idx_usuario_rol    ON public.usuario USING btree (rol_id);
CREATE INDEX idx_usuario_activo ON public.usuario USING btree (activo);

-- =============================================================================
-- TABLA: area
-- =============================================================================
CREATE TABLE public.area (
    id         bigint       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre     varchar(200) NOT NULL,
    codigo     varchar(50),
    padre_id   bigint,
    created_at timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by bigint,
    updated_by bigint,
    CONSTRAINT uq_area_nombre UNIQUE (nombre),
    CONSTRAINT fk_area_padre FOREIGN KEY (padre_id)
        REFERENCES public.area (id) ON DELETE SET NULL
);

ALTER TABLE public.area OWNER TO siglu;

-- =============================================================================
-- TABLA: puesto_trabajo
-- =============================================================================
CREATE TABLE public.puesto_trabajo (
    id         bigint       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre     varchar(150) NOT NULL,
    codigo     varchar(30),
    created_at timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by bigint,
    updated_by bigint,
    CONSTRAINT uq_puesto_trabajo_nombre UNIQUE (nombre)
);

ALTER TABLE public.puesto_trabajo OWNER TO siglu;

-- =============================================================================
-- TABLA: tipo_contrato
-- =============================================================================
CREATE TABLE public.tipo_contrato (
    id         bigint       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre     varchar(100) NOT NULL,
    codigo     varchar(20),
    created_at timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by bigint,
    updated_by bigint,
    CONSTRAINT uq_tipo_contrato_nombre UNIQUE (nombre)
);

ALTER TABLE public.tipo_contrato OWNER TO siglu;

-- =============================================================================
-- TABLA: motivo_salida
-- =============================================================================
CREATE TABLE public.motivo_salida (
    id         bigint       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre     varchar(100) NOT NULL,
    created_at timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by bigint,
    updated_by bigint,
    CONSTRAINT uq_motivo_salida_nombre UNIQUE (nombre)
);

ALTER TABLE public.motivo_salida OWNER TO siglu;

-- =============================================================================
-- TABLA: tipo_documento
-- Cambio: seccion varchar(5) para almacenar los números romanos reales
--         (I, II, III … XV) sin alias ni relleno con espacios
-- =============================================================================
CREATE TABLE public.tipo_documento (
    id         bigint       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre     varchar(100) NOT NULL,
    codigo     varchar(20),
    seccion    varchar(5)   NOT NULL,
    orden      smallint     NOT NULL DEFAULT 0,
    created_at timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by bigint,
    updated_by bigint,
    CONSTRAINT uq_tipo_documento_nombre UNIQUE (nombre)
);

ALTER TABLE public.tipo_documento OWNER TO siglu;

-- =============================================================================
-- TABLA: colaborador
-- =============================================================================
CREATE TABLE public.colaborador (
    id               bigint                  GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    -- dni_pe valida formato 8 dígitos numéricos
    dni              public.dni_pe           NOT NULL,
    nombres          varchar(100)            NOT NULL,
    apellido_paterno varchar(100)            NOT NULL,
    apellido_materno varchar(100),
    fecha_nacimiento date,
    sexo             public.sexo_tipo,
    estado_civil     public.estado_civil_tipo,
    nacionalidad     varchar(50)             NOT NULL DEFAULT 'PERUANA',
    correo_personal  varchar(150),
    telefono         varchar(20),
    direccion        text,
    activo           boolean                 NOT NULL DEFAULT true,
    created_at       timestamptz             NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       timestamptz             NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by       bigint,
    updated_by       bigint,
    CONSTRAINT uq_colaborador_dni UNIQUE (dni)
);

ALTER TABLE public.colaborador OWNER TO siglu;

CREATE INDEX idx_colaborador_dni    ON public.colaborador USING btree (dni);
CREATE INDEX idx_colaborador_activo ON public.colaborador USING btree (activo);

-- =============================================================================
-- TABLA: contrato
-- CHECK de consistencia: si está cesado debe tener fecha_cese y motivo_salida
-- =============================================================================
CREATE TABLE public.contrato (
    id                 bigint         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    colaborador_id     bigint         NOT NULL,
    tipo_contrato_id   bigint         NOT NULL,
    puesto_trabajo_id  bigint         NOT NULL,
    area_id            bigint         NOT NULL,
    fecha_inicio       date           NOT NULL,
    fecha_fin          date,
    sueldo_base        numeric(15, 2),
    -- Valores del sector salud público peruano
    regimen_laboral    varchar(50)
        CONSTRAINT ck_contrato_regimen_laboral
            CHECK (regimen_laboral IN (
                'D.LEG. 728', 'D.LEG. 1057 (CAS)', 'D.LEG. 276',
                'LEY 30057 (SERVIR)', 'OTRO'
            )),
    regimen_pensionario varchar(50)
        CONSTRAINT ck_contrato_regimen_pensionario
            CHECK (regimen_pensionario IN ('ONP', 'AFP', 'NINGUNO', 'OTRO')),
    estado             boolean        NOT NULL DEFAULT true,
    motivo_salida_id   bigint,
    fecha_cese         date,
    created_at         timestamptz    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at         timestamptz    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by         bigint,
    updated_by         bigint,
    -- Si el contrato está inactivo, fecha_cese y motivo son obligatorios
    CONSTRAINT ck_contrato_cese_consistente
        CHECK (estado = true OR (fecha_cese IS NOT NULL AND motivo_salida_id IS NOT NULL)),
    CONSTRAINT ck_contrato_fechas
        CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_inicio),
    CONSTRAINT fk_contrato_colaborador    FOREIGN KEY (colaborador_id)   REFERENCES public.colaborador   (id) ON DELETE RESTRICT,
    CONSTRAINT fk_contrato_tipo_contrato  FOREIGN KEY (tipo_contrato_id) REFERENCES public.tipo_contrato (id),
    CONSTRAINT fk_contrato_puesto_trabajo FOREIGN KEY (puesto_trabajo_id)REFERENCES public.puesto_trabajo(id),
    CONSTRAINT fk_contrato_area           FOREIGN KEY (area_id)          REFERENCES public.area          (id),
    CONSTRAINT fk_contrato_motivo_salida  FOREIGN KEY (motivo_salida_id) REFERENCES public.motivo_salida (id)
);

ALTER TABLE public.contrato OWNER TO siglu;

CREATE INDEX idx_contrato_colaborador    ON public.contrato USING btree (colaborador_id);
CREATE INDEX idx_contrato_estado         ON public.contrato USING btree (estado);
CREATE INDEX idx_contrato_area           ON public.contrato USING btree (area_id);
CREATE INDEX idx_contrato_tipo_contrato  ON public.contrato USING btree (tipo_contrato_id);
CREATE INDEX idx_contrato_puesto_trabajo ON public.contrato USING btree (puesto_trabajo_id);

-- =============================================================================
-- TABLA: documento
-- fecha_subida eliminada: es redundante con created_at
-- =============================================================================
CREATE TABLE public.documento (
    id                bigint       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    colaborador_id    bigint       NOT NULL,
    tipo_documento_id bigint       NOT NULL,
    nombre_archivo    varchar(255) NOT NULL,
    ruta_archivo      text         NOT NULL,
    tamano_bytes      bigint,
    mime_type         varchar(100),
    usuario_subida_id bigint       NOT NULL,
    activo            boolean      NOT NULL DEFAULT true,
    created_at        timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by        bigint,
    updated_by        bigint,
    CONSTRAINT fk_documento_colaborador    FOREIGN KEY (colaborador_id)    REFERENCES public.colaborador    (id) ON DELETE RESTRICT,
    CONSTRAINT fk_documento_tipo_documento FOREIGN KEY (tipo_documento_id) REFERENCES public.tipo_documento (id),
    CONSTRAINT fk_documento_usuario_subida FOREIGN KEY (usuario_subida_id) REFERENCES public.usuario        (id)
);

ALTER TABLE public.documento OWNER TO siglu;

CREATE INDEX idx_documento_colaborador    ON public.documento USING btree (colaborador_id);
CREATE INDEX idx_documento_tipo           ON public.documento USING btree (tipo_documento_id);
CREATE INDEX idx_documento_usuario_subida ON public.documento USING btree (usuario_subida_id);

-- =============================================================================
-- TABLA: educacion
-- =============================================================================
CREATE TABLE public.educacion (
    id              bigint       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    colaborador_id  bigint       NOT NULL,
    nivel           varchar(50)  NOT NULL,
    institucion     varchar(200),
    titulo_obtenido varchar(200),
    fecha_inicio    date,
    fecha_fin       date,
    created_at      timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by      bigint,
    updated_by      bigint,
    CONSTRAINT ck_educacion_fechas
        CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_inicio),
    CONSTRAINT fk_educacion_colaborador FOREIGN KEY (colaborador_id)
        REFERENCES public.colaborador (id) ON DELETE CASCADE
);

ALTER TABLE public.educacion OWNER TO siglu;

CREATE INDEX idx_educacion_colaborador ON public.educacion USING btree (colaborador_id);

-- =============================================================================
-- TABLA: capacitacion
-- =============================================================================
CREATE TABLE public.capacitacion (
    id                  bigint       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    colaborador_id      bigint       NOT NULL,
    curso_nombre        varchar(200) NOT NULL,
    institucion         varchar(200),
    horas               smallint,
    fecha_inicio        date,
    fecha_fin           date,
    certificado_archivo text,
    created_at          timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          bigint,
    updated_by          bigint,
    CONSTRAINT ck_capacitacion_horas
        CHECK (horas IS NULL OR horas > 0),
    CONSTRAINT ck_capacitacion_fechas
        CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_inicio),
    CONSTRAINT fk_capacitacion_colaborador FOREIGN KEY (colaborador_id)
        REFERENCES public.colaborador (id) ON DELETE CASCADE
);

ALTER TABLE public.capacitacion OWNER TO siglu;

CREATE INDEX idx_capacitacion_colaborador ON public.capacitacion USING btree (colaborador_id);

-- =============================================================================
-- TABLA: evaluacion
-- =============================================================================
CREATE TABLE public.evaluacion (
    id             bigint       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    colaborador_id bigint       NOT NULL,
    fecha          date         NOT NULL,
    tipo           varchar(50),
    resultado      varchar(100),
    observaciones  text,
    created_at     timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by     bigint,
    updated_by     bigint,
    CONSTRAINT fk_evaluacion_colaborador FOREIGN KEY (colaborador_id)
        REFERENCES public.colaborador (id) ON DELETE CASCADE
);

ALTER TABLE public.evaluacion OWNER TO siglu;

CREATE INDEX idx_evaluacion_colaborador ON public.evaluacion USING btree (colaborador_id);

-- =============================================================================
-- TABLA: familiar
-- dni usa varchar(8) para evitar relleno con espacios propio de char
-- =============================================================================
CREATE TABLE public.familiar (
    id               bigint       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    colaborador_id   bigint       NOT NULL,
    nombres          varchar(100) NOT NULL,
    apellidos        varchar(100),
    parentesco       varchar(50)  NOT NULL,
    fecha_nacimiento date,
    dni              varchar(8),
    activo           boolean      NOT NULL DEFAULT true,
    created_at       timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by       bigint,
    updated_by       bigint,
    CONSTRAINT fk_familiar_colaborador FOREIGN KEY (colaborador_id)
        REFERENCES public.colaborador (id) ON DELETE CASCADE
);

ALTER TABLE public.familiar OWNER TO siglu;

CREATE INDEX idx_familiar_colaborador ON public.familiar USING btree (colaborador_id);

-- =============================================================================
-- TABLA: merito_demerito
-- =============================================================================
CREATE TABLE public.merito_demerito (
    id                bigint       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    colaborador_id    bigint       NOT NULL,
    tipo              varchar(10)  NOT NULL,
    fecha             date         NOT NULL,
    descripcion       text,
    resolucion_numero varchar(50),
    created_at        timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by        bigint,
    updated_by        bigint,
    CONSTRAINT ck_md_tipo CHECK (tipo IN ('MERITO', 'DEMERITO')),
    CONSTRAINT fk_merito_demerito_colaborador FOREIGN KEY (colaborador_id)
        REFERENCES public.colaborador (id) ON DELETE CASCADE
);

ALTER TABLE public.merito_demerito OWNER TO siglu;

CREATE INDEX idx_merito_demerito_colaborador ON public.merito_demerito USING btree (colaborador_id);

-- =============================================================================
-- TABLA: historial_cambio
-- =============================================================================
CREATE TABLE public.historial_cambio (
    id             bigint       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tabla_afectada varchar(100) NOT NULL,
    registro_id    bigint       NOT NULL,
    usuario_id     bigint       NOT NULL,
    accion         varchar(11)  NOT NULL,
    valor_anterior text,
    valor_nuevo    text,
    fecha_cambio   timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ip_origen      varchar(45),
    CONSTRAINT ck_historial_accion
        CHECK (accion IN ('INSERT', 'UPDATE', 'DELETE', 'SOFT_DELETE')),
    CONSTRAINT fk_historial_usuario FOREIGN KEY (usuario_id)
        REFERENCES public.usuario (id) ON DELETE RESTRICT
);

ALTER TABLE public.historial_cambio OWNER TO siglu;

CREATE INDEX idx_historial_fecha         ON public.historial_cambio USING btree (fecha_cambio);
CREATE INDEX idx_historial_tabla_registro ON public.historial_cambio USING btree (tabla_afectada, registro_id);
CREATE INDEX idx_historial_usuario        ON public.historial_cambio USING btree (usuario_id);

-- =============================================================================
-- PERMISOS
-- =============================================================================
GRANT USAGE ON SCHEMA public TO siglu;

-- =============================================================================
-- DATOS MAESTROS — SEED INICIAL
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Roles
-- -----------------------------------------------------------------------------
INSERT INTO public.rol (nombre, descripcion, created_at, updated_at, created_by, updated_by) VALUES
    ('ADMIN',    'Acceso total: gestión de usuarios, reportes, configuración', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('OPERADOR', 'Gestión de legajos, documentos, actualización de datos',     CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('CONSULTA', 'Solo lectura de legajos y reportes',                         CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL);


-- -----------------------------------------------------------------------------
-- Usuario administrador inicial
-- IMPORTANTE: cambiar el hash de contraseña antes de pasar a producción
-- -----------------------------------------------------------------------------
INSERT INTO public.usuario (nombre_usuario, correo, password_hash, rol_id, activo, ultimo_acceso, created_at, updated_at, created_by, updated_by) VALUES
    ('ADMIN', 'admin@siglu.gob.pe', '$2b$10$1gBs4OXcbY7rznlxwtl96uJidUiDV1B/uvnGzv2fOSJIjoj8qgpse', 1, true, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL);

-- -----------------------------------------------------------------------------
-- Áreas
-- Fuente: hoja "Sheet1" de NOMINA_ACTUALIZADA_03_06_26.xlsx
-- 10 establecimientos de salud; sin área padre (estructura plana)
-- -----------------------------------------------------------------------------
INSERT INTO public.area (nombre, codigo, padre_id, created_at, updated_at, created_by, updated_by) VALUES
    ('C.S. I-4 BALSAPUERTO',                           'CS-BALSAPUERTO',   NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('C.S. I-3 CARRETERA KM 1.5',                      'CS-KM15',          NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('C.S. I-3 CENTRO ESPEC. MATERNO INFAN. AGUAMIRO', 'CS-AGUAMIRO',      NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('C.S. I-3 GRAU KM.40',                            'CS-GRAU-KM40',     NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('C.S. I-3 INDEPENDENCIA',                         'CS-INDEPENDENCIA', NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('C.S. I-3 LA NATIVIDAD',                          'CS-LA-NATIVIDAD',  NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('C.S. I-3 LOMA',                                  'CS-LOMA',          NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('C.S. I-3 SAN GABRIEL DE VARADERO',               'CS-VARADERO',      NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('C.S. I-4 PAMPA HERMOZA DE YURIMAGUAS',           'CS-PAMPA-HERMOZA', NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('C.S. I-4 LAGUNAS',                               'CS-LAGUNAS',       NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL);

-- -----------------------------------------------------------------------------
-- Puestos de trabajo
-- Fuente: hoja "Hoja2" de NOMINA_ACTUALIZADA_03_06_26.xlsx
-- 18 puestos únicos (eliminado el duplicado de TECNOLOGO MEDICO)
-- -----------------------------------------------------------------------------
INSERT INTO public.puesto_trabajo (nombre, codigo, created_at, updated_at, created_by, updated_by) VALUES
    ('ASISTENTE ADMINISTRATIVO',   'PT-001', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('AUXILIAR ADMINISTRATIVO',    'PT-002', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('AUXILIAR ASISTENCIAL',       'PT-003', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('BIOLOGO',                    'PT-004', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('DIGITADOR',                  'PT-005', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('ENFERMERA/O',                'PT-006', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('ESPECIALISTA ADMINISTRATIVO','PT-007', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('MEDICO CIRUJANO',            'PT-008', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('MEDICO VETERINARIO',         'PT-009', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('NUTRICIONISTA',              'PT-010', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('OBSTETRA',                   'PT-011', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('ODONTOLOGO',                 'PT-012', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('PILOTO DE AMBULANCIA',       'PT-013', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('PSICOLOGO/A',                'PT-014', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('QUIMICO FARMACEUTICO',       'PT-015', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('TECNICO EN ENFERMERIA',      'PT-016', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('TECNICO EN LABORATORIO',     'PT-017', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('TECNOLOGO MEDICO',           'PT-018', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL);

-- -----------------------------------------------------------------------------
-- Tipos de contrato
-- Alineados con el CHECK ck_contrato_regimen_laboral de la tabla contrato
-- -----------------------------------------------------------------------------
INSERT INTO public.tipo_contrato (nombre, codigo, created_at, updated_at, created_by, updated_by) VALUES
    ('Contrato Administrativo de Servicios (CAS)', 'CAS',    CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Decreto Legislativo 276',                    'DL-276', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Decreto Legislativo 728',                    'DL-728', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Ley 30057 - SERVIR',                         'SERVIR', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Otro',                                       'OTRO',   CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL);

-- -----------------------------------------------------------------------------
-- Motivos de salida
-- Fuente: Directiva N°236-MINSA/2017/OGGRH, sección 6.3.2.2 (págs. 9-10)
-- -----------------------------------------------------------------------------
INSERT INTO public.motivo_salida (nombre, created_at, updated_at, created_by, updated_by) VALUES
    ('FALLECIMIENTO',                                       CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('RENUNCIA VOLUNTARIA',                                 CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('CESE POR LÍMITE DE EDAD',                            CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('CESE POR PÉRDIDA DE NACIONALIDAD',                   CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('CESE POR INCAPACIDAD PERMANENTE FÍSICA Y/O MENTAL',  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('CESE POR INEFICIENCIA O INEPTITUD COMPROBADA',       CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('DESTITUCIÓN',                                         CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('LIQUIDACIÓN POR BENEFICIOS SOCIALES',                CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('FIN DE CONTRATO CAS',                                CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('TÉRMINO DE CONTRATO',                                CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('OTRO',                                               CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL);

-- -----------------------------------------------------------------------------
-- Tipos de documento
-- Fuente: Anexo 03 - Índice General del Legajo Personal
--         Directiva N°236-MINSA/2017/OGGRH (págs. 20-22)
-- seccion varchar(5): número romano real (I, II, III … XV)
-- orden: posición dentro de la sección
-- -----------------------------------------------------------------------------
INSERT INTO public.tipo_documento (nombre, codigo, seccion, orden, created_at, updated_at, created_by, updated_by) VALUES

    -- SECCIÓN I — Filiación e Identificación Personal
    ('Ficha Resumen',                                    'SEC-I-01',   'I',    1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Ficha de Actualización de Personal',               'SEC-I-02',   'I',    2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Solicitud de Trabajo',                             'SEC-I-03',   'I',    3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Declaración Jurada de Bienes y Rentas',            'SEC-I-04',   'I',    4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Certificado de Salud',                             'SEC-I-05',   'I',    5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Certificado de Antecedentes Judiciales',           'SEC-I-06',   'I',    6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Certificado de Antecedentes Penales',              'SEC-I-07',   'I',    7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Partida de Nacimiento o Bautizo Legalizado',       'SEC-I-08',   'I',    8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Copia de DNI o Libreta Electoral',                 'SEC-I-09',   'I',    9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Copia de Libreta Militar',                         'SEC-I-10',   'I',   10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Certificado Domiciliario',                         'SEC-I-11',   'I',   11, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Partida de Matrimonio',                            'SEC-I-12',   'I',   12, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Partida de Nacimiento de Hijos - DNI',             'SEC-I-13',   'I',   13, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Otros (Sección I)',                                'SEC-I-99',   'I',   99, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),

    -- SECCIÓN II — Nivel Educativo
    ('Curriculum Vitae',                                 'SEC-II-01',  'II',   1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Certificado de Estudios Superiores',               'SEC-II-02',  'II',   2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Título(s) Profesional(es) / Colegiatura',          'SEC-II-03',  'II',   3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Habilidad Profesional',                            'SEC-II-04',  'II',   4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),

    -- SECCIÓN III — Capacitación
    ('Certificado / Diploma de Capacitación',            'SEC-III-01', 'III',  1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),

    -- SECCIÓN IV — Contratos y Nombramientos
    ('Resolución de Contrato / Renovación de Contrato',  'SEC-IV-01',  'IV',   1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución de Nombramiento',                       'SEC-IV-02',  'IV',   2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),

    -- SECCIÓN V — Renuncia y Liquidaciones
    ('Resolución de Régimen Pensionario',                'SEC-V-01',   'V',    1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución de Cese',                               'SEC-V-02',   'V',    2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución de Beneficios Sociales',                'SEC-V-03',   'V',    3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución de Pensión',                            'SEC-V-04',   'V',    4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución de Pago de Beneficios Sociales',        'SEC-V-05',   'V',    5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),

    -- SECCIÓN VI — Desplazamiento y Cargos Desempeñados
    ('Constancia de Trabajo Anterior',                   'SEC-VI-01',  'VI',   1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución de Asignación de Funciones',            'SEC-VI-02',  'VI',   2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución de Rotación / Transferencia / Permuta', 'SEC-VI-03',  'VI',   3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),

    -- SECCIÓN VII — Licencias
    ('Resolución de Licencia con Goce de Remuneraciones',  'SEC-VII-01', 'VII',  1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución de Licencia sin Goce de Remuneraciones',  'SEC-VII-02', 'VII',  2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),

    -- SECCIÓN VIII — Vacaciones
    ('Resolución de Programación / Postergación de Vacaciones', 'SEC-VIII-01', 'VIII', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),

    -- SECCIÓN IX — Ascensos
    ('Resolución de Ascenso / Recategorización / Promoción', 'SEC-IX-01', 'IX',   1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),

    -- SECCIÓN X — Remuneración Personal
    ('Certificado Anual de Haberes y Descuentos',                'SEC-X-01',  'X',    1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución de Bonificación Personal (Quinquenio)',         'SEC-X-02',  'X',    2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución de Reconocimiento de Tiempo de Servicios',      'SEC-X-03',  'X',    3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución de Compensación por Tiempo de Servicio',        'SEC-X-04',  'X',    4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),

    -- SECCIÓN XI — Remuneración Familiar
    ('Resolución de Bonificación Familiar (Matrimonio / Hijos)', 'SEC-XI-01', 'XI',   1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución de Ampliación del Núcleo Familiar',             'SEC-XI-02', 'XI',   2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución de Subsidio por Sepelio y Luto',                'SEC-XI-03', 'XI',   3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),

    -- SECCIÓN XII — Evaluaciones
    ('Ficha de Evaluación de Desempeño Laboral',                 'SEC-XII-01','XII',  1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),

    -- SECCIÓN XIII — Méritos
    ('Resolución / Documento de Felicitación',                   'SEC-XIII-01','XIII', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución / Documento de Agradecimiento',                 'SEC-XIII-02','XIII', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),

    -- SECCIÓN XIV — Deméritos
    ('Resolución de Amonestación',                               'SEC-XIV-01','XIV',  1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución de Suspensión',                                 'SEC-XIV-02','XIV',  2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución de Cese Temporal',                              'SEC-XIV-03','XIV',  3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución de Proceso Administrativo Disciplinario',       'SEC-XIV-04','XIV',  4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),
    ('Resolución de Destitución',                                'SEC-XIV-05','XIV',  5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL),

    -- SECCIÓN XV — Otros
    ('Otros (Sección XV)',                                       'SEC-XV-99', 'XV',  99, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL);

-- =============================================================================
-- FIN DEL SCRIPT
-- =============================================================================
