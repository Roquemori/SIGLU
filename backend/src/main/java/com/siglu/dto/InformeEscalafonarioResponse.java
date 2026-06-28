package com.siglu.dto;

import java.time.LocalDate;
import java.util.List;

/**
 * DTO completo del Informe Escalafonario
 * Directiva Administrativa N°236-MINSA/2017/OGGRH
 */
public record InformeEscalafonarioResponse(

    // ── SECCIÓN 1: Filiación e Identificación Personal ──
    String  dni,
    String  apellidoPaterno,
    String  apellidoMaterno,
    String  nombres,
    String  cargo,              // puesto_trabajo.nombre del contrato activo
    String  ubicacionLaboral,   // area.nombre del contrato activo
    String  condicionLaboral,   // tipo_contrato.nombre del contrato activo
    String  regimenLaboral,     // contrato.regimen_laboral
    String  regimenPensionario, // contrato.regimen_pensionario
    // campos adicionales de filiación
    LocalDate fechaNacimiento,
    String  sexo,
    String  estadoCivil,
    String  correoPersonal,
    String  telefono,

    // ── SECCIÓN 2: Contratos y Nombramientos ──
    LocalDate fechaIngresoAdminPublica,  // fecha_inicio del primer contrato
    LocalDate fechaIngresoMinsa,         // fecha_inicio del primer contrato con DIRESA
    LocalDate fechaNombramiento,         // fecha_inicio del contrato activo
    String    tiempoServiciosAcumulados, // calculado en años/meses/días
    List<ContratoResumen> contratos,

    // ── SECCIÓN 3: Estudios y Capacitación ──
    List<EducacionResumen>    estudios,
    List<CapacitacionResumen> capacitaciones,

    // ── SECCIÓN 4-11: Documentos clasificados por sección ──
    List<DocumentoSeccion> documentosPorSeccion,

    // ── SECCIÓN 11: Término de Carrera ──
    LocalDate fechaCese,
    String    motivoCese,
    Boolean   activo

) {
    public record ContratoResumen(
        Long      id,
        String    tipoContrato,
        String    puesto,
        String    area,
        String    regimenLaboral,
        String    regimenPensionario,
        LocalDate fechaInicio,
        LocalDate fechaFin,
        LocalDate fechaCese,
        String    motivoSalida,
        Boolean   estado
    ) {}

    public record EducacionResumen(
        String    nivel,
        String    institucion,
        String    tituloObtenido,
        LocalDate fechaInicio,
        LocalDate fechaFin
    ) {}

    public record CapacitacionResumen(
        String    nombre,
        String    institucion,
        Integer   horas,
        LocalDate fecha
    ) {}

    public record DocumentoSeccion(
        String             seccion,
        List<DocumentoItem> documentos
    ) {}

    public record DocumentoItem(
        Long      id,
        String    tipoDocumento,
        String    nombreArchivo,
        String    mimeType,
        Long      tamanoBytes,
        String    usuarioSubida,
        LocalDate fechaSubida
    ) {}
}
