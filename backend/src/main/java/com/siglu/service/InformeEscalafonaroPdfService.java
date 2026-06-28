package com.siglu.service;

import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.colors.DeviceRgb;
import com.itextpdf.kernel.geom.PageSize;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.*;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import com.siglu.dto.InformeEscalafonarioResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import java.util.Map;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;

@Slf4j
@Service
public class InformeEscalafonaroPdfService {

    private static final DateTimeFormatter FMT    = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DeviceRgb AZUL_MINSA     = new DeviceRgb(24,  95, 165);
    private static final DeviceRgb AZUL_HEADER    = new DeviceRgb(13,  54,  99);
    private static final DeviceRgb GRIS_FILA      = new DeviceRgb(240, 244, 250);
    private static final DeviceRgb VERDE_ACTIVO   = new DeviceRgb(22, 101,  52);
    private static final DeviceRgb ROJO_INACTIVO  = new DeviceRgb(153, 27,  27);

    public byte[] generarPdf(InformeEscalafonarioResponse i) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PdfWriter   writer   = new PdfWriter(out);
            PdfDocument pdf      = new PdfDocument(writer);
            Document    document = new Document(pdf, PageSize.A4);
            document.setMargins(36, 36, 36, 36);

            // ══ ENCABEZADO INSTITUCIONAL ══
            addHeader(document);

            // ══ NÚMERO DE INFORME ══
            document.add(new Paragraph("INFORME ESCALAFONARIO N° _____ - " +
                    java.time.Year.now().getValue() + "-SERL-EIE-OARH-OGGRH/DIRESA AA")
                    .setFontSize(9).setBold()
                    .setTextAlignment(TextAlignment.CENTER)
                    .setUnderline());
            document.add(new Paragraph(" ").setFontSize(4));

            // ══ 1. FILIACIÓN E IDENTIFICACIÓN PERSONAL ══
            addSeccion(document, "1. FILIACIÓN E IDENTIFICACIÓN PERSONAL");
            Table t1 = tabla2col();
            addFila(t1, "1.1 Apellidos y Nombres",
                    i.apellidoPaterno() + " " + nvl(i.apellidoMaterno()) + ", " + i.nombres(), false);
            addFila(t1, "1.2 Documento de Identidad (DNI)", i.dni(), true);
            addFila(t1, "1.3 Cargo",       nvl(i.cargo()), false);
            addFila(t1, "1.4 Ubicación Laboral", nvl(i.ubicacionLaboral()), true);
            addFila(t1, "1.5 Condición Laboral", nvl(i.condicionLaboral()), false);
            addFila(t1, "1.6 Régimen Laboral",   nvl(i.regimenLaboral()), true);
            addFila(t1, "1.8 Nivel Remunerativo", "—", false);
            addFila(t1, "1.9 Régimen de Pensiones", nvl(i.regimenPensionario()), true);
            document.add(t1);
            document.add(new Paragraph(" ").setFontSize(4));

            // ══ 2. CONTRATOS Y NOMBRAMIENTOS ══
            addSeccion(document, "2. CONTRATOS Y NOMBRAMIENTOS");
            Table t2 = tabla2col();
            addFila(t2, "2.1 Fecha de Ingreso a la Administración Pública",
                    i.fechaIngresoAdminPublica() != null ? i.fechaIngresoAdminPublica().format(FMT) : "—", false);
            addFila(t2, "2.2 Fecha de Ingreso al Pliego N°11 - MINSA",
                    i.fechaIngresoMinsa() != null ? i.fechaIngresoMinsa().format(FMT) : "—", true);
            addFila(t2, "2.3 Fecha de Nombramiento / Contrato Vigente",
                    i.fechaNombramiento() != null ? i.fechaNombramiento().format(FMT) : "—", false);
            addFila(t2, "2.4 Tiempo de Servicios Acumulados (AA/MM/DD)",
                    nvl(i.tiempoServiciosAcumulados()), true);
            document.add(t2);

            // Historial de contratos
            if (i.contratos() != null && !i.contratos().isEmpty()) {
                document.add(new Paragraph("Historial de contratos:")
                        .setFontSize(8).setItalic().setMarginTop(4).setMarginBottom(2));
                Table th = new Table(UnitValue.createPercentArray(new float[]{3,4,4,3,2,2}))
                        .useAllAvailableWidth().setFontSize(7);
                for (String h : new String[]{"Tipo Contrato","Puesto","Área","Régimen","F.Inicio","Estado"}) {
                    th.addHeaderCell(hCell(h));
                }
                boolean alt = false;
                for (var c : i.contratos()) {
                    DeviceRgb bg = alt ? GRIS_FILA : null;
                    addTCell(th, nvl(c.tipoContrato()), bg);
                    addTCell(th, nvl(c.puesto()), bg);
                    addTCell(th, nvl(c.area()), bg);
                    addTCell(th, nvl(c.regimenLaboral()), bg);
                    addTCell(th, c.fechaInicio() != null ? c.fechaInicio().format(FMT) : "—", bg);
                    Cell estadoCell = new Cell().setFontSize(7)
                            .add(new Paragraph(Boolean.TRUE.equals(c.estado()) ? "Activo" : "Finalizado")
                                    .setBold()
                                    .setFontColor(Boolean.TRUE.equals(c.estado()) ? VERDE_ACTIVO : ROJO_INACTIVO));
                    if (bg != null) estadoCell.setBackgroundColor(bg);
                    th.addCell(estadoCell);
                    alt = !alt;
                }
                document.add(th);
            }
            document.add(new Paragraph(" ").setFontSize(4));

            // ══ 3. ESTUDIOS Y CAPACITACIÓN ══
            addSeccion(document, "3. ESTUDIOS Y CAPACITACIÓN");
            if (i.estudios() != null && !i.estudios().isEmpty()) {
                document.add(new Paragraph("3.1 – 3.4 Nivel Educativo")
                        .setFontSize(8).setItalic().setMarginBottom(2));
                Table te = new Table(UnitValue.createPercentArray(new float[]{3,4,4,2,2}))
                        .useAllAvailableWidth().setFontSize(7);
                for (String h : new String[]{"Nivel","Institución","Título Obtenido","F.Inicio","F.Fin"}) {
                    te.addHeaderCell(hCell(h));
                }
                boolean alt = false;
                for (var e : i.estudios()) {
                    DeviceRgb bg = alt ? GRIS_FILA : null;
                    addTCell(te, nvl(e.nivel()), bg);
                    addTCell(te, nvl(e.institucion()), bg);
                    addTCell(te, nvl(e.tituloObtenido()), bg);
                    addTCell(te, e.fechaInicio() != null ? e.fechaInicio().format(FMT) : "—", bg);
                    addTCell(te, e.fechaFin()    != null ? e.fechaFin().format(FMT)    : "—", bg);
                    alt = !alt;
                }
                document.add(te);
            } else {
                document.add(sinRegistros());
            }

            if (i.capacitaciones() != null && !i.capacitaciones().isEmpty()) {
                document.add(new Paragraph("3.5 Capacitación Complementaria")
                        .setFontSize(8).setItalic().setMarginTop(4).setMarginBottom(2));
                Table tc = new Table(UnitValue.createPercentArray(new float[]{5,4,2,2}))
                        .useAllAvailableWidth().setFontSize(7);
                for (String h : new String[]{"Nombre del Curso","Institución","Horas","Fecha"}) {
                    tc.addHeaderCell(hCell(h));
                }
                boolean alt = false;
                for (var c : i.capacitaciones()) {
                    DeviceRgb bg = alt ? GRIS_FILA : null;
                    addTCell(tc, nvl(c.nombre()), bg);
                    addTCell(tc, nvl(c.institucion()), bg);
                    addTCell(tc, c.horas() != null ? c.horas().toString() : "—", bg);
                    addTCell(tc, c.fecha() != null ? c.fecha().format(FMT) : "—", bg);
                    alt = !alt;
                }
                document.add(tc);
            }
            document.add(new Paragraph(" ").setFontSize(4));

            // ══ 4-10. DOCUMENTOS POR SECCIÓN ══
            String[] nombresSecciones = {
                "4. DESPLAZAMIENTO",
                "5. ASCENSOS, CATEGORIZACIONES, ADECUACIONES",
                "7. LICENCIAS",
                "8. BONIFICACIONES Y BENEFICIOS",
                "9. RECONOCIMIENTO DE TIEMPO DE SERVICIO",
                "10. MÉRITOS Y DEMÉRITOS"
            };
            String[] seccionesMap = {"VI","IX","VII","X","XI","XIII"};

            Map<String, InformeEscalafonarioResponse.DocumentoSeccion> seccionMap = new java.util.HashMap<>();
            if (i.documentosPorSeccion() != null) {
                for (var ds : i.documentosPorSeccion()) seccionMap.put(ds.seccion(), ds);
            }

            // Renderizar todas las secciones de documentos
            if (i.documentosPorSeccion() != null && !i.documentosPorSeccion().isEmpty()) {
                addSeccion(document, "DOCUMENTOS DEL LEGAJO POR SECCIÓN");
                for (var seccion : i.documentosPorSeccion()) {
                    document.add(new Paragraph("Sección " + seccion.seccion())
                            .setFontSize(8).setBold().setFontColor(AZUL_MINSA)
                            .setMarginTop(6).setMarginBottom(2));
                    Table td = new Table(UnitValue.createPercentArray(new float[]{4,5,2,2}))
                            .useAllAvailableWidth().setFontSize(7);
                    for (String h : new String[]{"Tipo Documento","Nombre Archivo","Tamaño","Fecha Subida"}) {
                        td.addHeaderCell(hCell(h));
                    }
                    boolean alt = false;
                    for (var doc : seccion.documentos()) {
                        DeviceRgb bg = alt ? GRIS_FILA : null;
                        addTCell(td, nvl(doc.tipoDocumento()), bg);
                        addTCell(td, nvl(doc.nombreArchivo()), bg);
                        addTCell(td, doc.tamanoBytes() != null
                                ? formatBytes(doc.tamanoBytes()) : "—", bg);
                        addTCell(td, doc.fechaSubida() != null
                                ? doc.fechaSubida().format(FMT) : "—", bg);
                        alt = !alt;
                    }
                    document.add(td);
                }
            }

            // ══ 11. TÉRMINO DE LA CARRERA ══
            document.add(new Paragraph(" ").setFontSize(4));
            addSeccion(document, "11. TÉRMINO DE LA CARRERA ADMINISTRATIVA Y LIQUIDACIÓN");
            Table t11 = tabla2col();
            addFila(t11, "11.1 Fecha de Cese",
                    i.fechaCese() != null ? i.fechaCese().format(FMT) : "—", false);
            addFila(t11, "Motivo de Cese", nvl(i.motivoCese()), true);
            document.add(t11);

            // ══ FIRMA ══
            document.add(new Paragraph(" "));
            document.add(new Paragraph("Yurimaguas, _____ de _____________ de " +
                    java.time.Year.now().getValue())
                    .setFontSize(9).setTextAlignment(TextAlignment.CENTER));
            document.add(new Paragraph(" "));

            Table firmas = new Table(UnitValue.createPercentArray(new float[]{1,1}))
                    .useAllAvailableWidth().setFontSize(8);
            firmas.addCell(new Cell().setBorder(com.itextpdf.layout.borders.Border.NO_BORDER)
                    .add(new Paragraph("Vº Bº Del Director General de la OGGRH")
                            .setTextAlignment(TextAlignment.CENTER)));
            firmas.addCell(new Cell().setBorder(com.itextpdf.layout.borders.Border.NO_BORDER)
                    .add(new Paragraph("Firma del Jefe del Sub Equipo de Legajos")
                            .setTextAlignment(TextAlignment.CENTER)));
            document.add(firmas);

            document.close();
            return out.toByteArray();
        } catch (Exception e) {
            log.error("Error generando Informe Escalafonario PDF", e);
            throw new RuntimeException("Error al generar PDF: " + e.getMessage());
        }
    }

    // ── Helpers ──

    private void addHeader(Document doc) {
        doc.add(new Paragraph(
                "DIRECTIVA ADMINISTRATIVA N°236 - MINSA/2017/OGGRH\n" +
                "DIRECTIVA ADMINISTRATIVA QUE ESTABLECE LAS NORMAS Y PROCEDIMIENTOS\n" +
                "PARA LA ADMINISTRACIÓN DE LOS LEGAJOS PERSONALES DE LOS TRABAJADORES\n" +
                "DEL MINISTERIO DE SALUD - MINSA")
                .setFontSize(7).setTextAlignment(TextAlignment.CENTER)
                .setFontColor(ColorConstants.DARK_GRAY));
        doc.add(new Paragraph("ANEXO N° 05")
                .setFontSize(10).setBold().setTextAlignment(TextAlignment.CENTER)
                .setMarginTop(4));
    }

    private void addSeccion(Document doc, String titulo) {
        doc.add(new Paragraph(titulo)
                .setFontSize(9).setBold().setUnderline()
                .setFontColor(AZUL_HEADER)
                .setMarginTop(8).setMarginBottom(3));
    }

    private Table tabla2col() {
        return new Table(UnitValue.createPercentArray(new float[]{4, 6}))
                .useAllAvailableWidth().setFontSize(8);
    }

    private void addFila(Table t, String label, String valor, boolean alt) {
        t.addCell(new Cell()
                .setBackgroundColor(alt ? GRIS_FILA : null)
                .add(new Paragraph(label).setFontSize(8).setBold()));
        t.addCell(new Cell()
                .setBackgroundColor(alt ? GRIS_FILA : null)
                .add(new Paragraph(valor != null ? valor : "—").setFontSize(8)));
    }

    private Cell hCell(String text) {
        return new Cell()
                .setBackgroundColor(AZUL_MINSA)
                .add(new Paragraph(text).setFontSize(7).setBold()
                        .setFontColor(ColorConstants.WHITE))
                .setTextAlignment(TextAlignment.CENTER);
    }

    private void addTCell(Table t, String text, DeviceRgb bg) {
        Cell c = new Cell().setFontSize(7)
                .add(new Paragraph(text != null ? text : "—"));
        if (bg != null) c.setBackgroundColor(bg);
        t.addCell(c);
    }

    private Paragraph sinRegistros() {
        return new Paragraph("Sin registros").setFontSize(8)
                .setItalic().setFontColor(ColorConstants.GRAY).setMarginLeft(8);
    }

    private String nvl(String s) { return s != null ? s : "—"; }

    private String formatBytes(long bytes) {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return String.format("%.1f KB", bytes / 1024.0);
        return String.format("%.1f MB", bytes / (1024.0 * 1024));
    }
}