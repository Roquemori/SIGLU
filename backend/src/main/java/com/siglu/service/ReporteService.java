package com.siglu.service;

import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.geom.PageSize;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import com.siglu.dto.PageResponse;
import com.siglu.dto.ReporteRequest;
import com.siglu.dto.ReporteResponse;
import com.siglu.repository.ReporteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReporteService {

    private final ReporteRepository reporteRepository;
    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    /* ── Consulta paginada ── */
    @Transactional(readOnly = true)
    public PageResponse<ReporteResponse> generarReporte(ReporteRequest request, Pageable pageable) {
        Page<ReporteResponse> page = reporteRepository.generarReporte(
                request.area(),
                request.estado(),
                request.tipoContratoId(),
                request.fechaInicio(),
                request.fechaFin(),
                pageable
        );
        return new PageResponse<>(
                page.getContent(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.isLast()
        );
    }

    /* ── Obtener todos los registros para exportación ── */
    @Transactional(readOnly = true)
    private List<ReporteResponse> obtenerTodos(ReporteRequest request) {
        Pageable all = PageRequest.of(0, Integer.MAX_VALUE, Sort.by("apellidoPaterno").ascending());
        return reporteRepository.generarReporte(
                request.area(), request.estado(), request.tipoContratoId(),
                request.fechaInicio(), request.fechaFin(), all
        ).getContent();
    }

    /* ══════════════════════════════════════════
       EXPORTAR EXCEL (Apache POI)
    ══════════════════════════════════════════ */
    public byte[] exportarExcel(ReporteRequest request) {
        List<ReporteResponse> datos = obtenerTodos(request);

        try (XSSFWorkbook wb = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            Sheet sheet = wb.createSheet("Reporte Legajos");

            /* ── Estilos ── */
            CellStyle titleStyle = wb.createCellStyle();
            Font titleFont = wb.createFont();
            titleFont.setBold(true);
            titleFont.setFontHeightInPoints((short) 14);
            titleFont.setColor(IndexedColors.WHITE.getIndex());
            titleStyle.setFont(titleFont);
            titleStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
            titleStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            titleStyle.setAlignment(HorizontalAlignment.CENTER);

            CellStyle headerStyle = wb.createCellStyle();
            Font headerFont = wb.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.ROYAL_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            headerStyle.setBorderBottom(BorderStyle.THIN);
            headerStyle.setAlignment(HorizontalAlignment.CENTER);

            CellStyle dataStyle = wb.createCellStyle();
            dataStyle.setBorderBottom(BorderStyle.THIN);
            dataStyle.setBorderLeft(BorderStyle.THIN);
            dataStyle.setBorderRight(BorderStyle.THIN);

            CellStyle altStyle = wb.createCellStyle();
            altStyle.cloneStyleFrom(dataStyle);
            altStyle.setFillForegroundColor(IndexedColors.LIGHT_CORNFLOWER_BLUE.getIndex());
            altStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            CellStyle activoStyle = wb.createCellStyle();
            activoStyle.cloneStyleFrom(dataStyle);
            Font activoFont = wb.createFont();
            activoFont.setColor(IndexedColors.GREEN.getIndex());
            activoFont.setBold(true);
            activoStyle.setFont(activoFont);

            CellStyle inactivoStyle = wb.createCellStyle();
            inactivoStyle.cloneStyleFrom(dataStyle);
            Font inactivoFont = wb.createFont();
            inactivoFont.setColor(IndexedColors.RED.getIndex());
            inactivoStyle.setFont(inactivoFont);

            /* ── Fila título ── */
            Row titleRow = sheet.createRow(0);
            titleRow.setHeightInPoints(24);
            org.apache.poi.ss.usermodel.Cell titleCell = titleRow.createCell(0);
            titleCell.setCellValue("REPORTE DE LEGAJOS — DIRESA ALTO AMAZONAS");
            titleCell.setCellStyle(titleStyle);
            sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, 7));

            /* ── Fila subtítulo (fecha generación) ── */
            Row subRow = sheet.createRow(1);
            org.apache.poi.ss.usermodel.Cell subCell = subRow.createCell(0);
            subCell.setCellValue("Generado: " + LocalDate.now().format(FMT) +
                    (request.area() != null && !request.area().isBlank() ? "  |  Área: " + request.area() : "") +
                    (request.estado() != null ? "  |  Estado: " + (request.estado() ? "Activos" : "Inactivos") : ""));
            sheet.addMergedRegion(new CellRangeAddress(1, 1, 0, 7));

            /* ── Encabezados ── */
            String[] headers = {"#", "DNI", "Nombres", "Apellidos", "Área", "Tipo Contrato", "Puesto", "F. Inicio", "Estado"};
            Row headerRow = sheet.createRow(3);
            headerRow.setHeightInPoints(18);
            for (int i = 0; i < headers.length; i++) {
                org.apache.poi.ss.usermodel.Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            /* ── Datos ── */
            int rowNum = 4;
            int idx = 1;
            for (ReporteResponse r : datos) {
                Row row = sheet.createRow(rowNum++);
                CellStyle cs = (idx % 2 == 0) ? altStyle : dataStyle;

                setCell(row, 0, String.valueOf(idx++), cs);
                setCell(row, 1, r.dni(),           cs);
                setCell(row, 2, r.nombres(),        cs);
                setCell(row, 3, r.apellidoPaterno() + " " + nvl(r.apellidoMaterno()), cs);
                setCell(row, 4, nvl(r.area()),      cs);
                setCell(row, 5, nvl(r.tipoContrato()), cs);
                setCell(row, 6, nvl(r.puesto()),    cs);
                setCell(row, 7, r.fechaInicio() != null ? r.fechaInicio().format(FMT) : "—", cs);

                org.apache.poi.ss.usermodel.Cell estadoCell = row.createCell(8);
                estadoCell.setCellValue(Boolean.TRUE.equals(r.estado()) ? "Activo" : "Inactivo");
                estadoCell.setCellStyle(Boolean.TRUE.equals(r.estado()) ? activoStyle : inactivoStyle);
            }

            /* ── Anchos de columna ── */
            int[] widths = {8, 12, 22, 22, 18, 18, 20, 12, 10};
            for (int i = 0; i < widths.length; i++) {
                sheet.setColumnWidth(i, widths[i] * 256);
            }

            /* ── Fila total ── */
            Row totalRow = sheet.createRow(rowNum + 1);
            CellStyle totalStyle = wb.createCellStyle();
            Font totalFont = wb.createFont();
            totalFont.setBold(true);
            totalStyle.setFont(totalFont);
            org.apache.poi.ss.usermodel.Cell totalCell = totalRow.createCell(0);
            totalCell.setCellValue("Total de registros: " + datos.size());
            totalCell.setCellStyle(totalStyle);

            wb.write(out);
            return out.toByteArray();
        } catch (Exception e) {
            log.error("Error generando Excel", e);
            throw new RuntimeException("Error al generar Excel: " + e.getMessage());
        }
    }

    /* ══════════════════════════════════════════
       EXPORTAR PDF (iText7)
    ══════════════════════════════════════════ */
    public byte[] exportarPdf(ReporteRequest request) {
        List<ReporteResponse> datos = obtenerTodos(request);

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PdfWriter writer   = new PdfWriter(out);
            PdfDocument pdf    = new PdfDocument(writer);
            Document document  = new Document(pdf, PageSize.A4.rotate());
            document.setMargins(30, 30, 30, 30);

            /* Título */
            document.add(new Paragraph("REPORTE DE LEGAJOS")
                    .setFontSize(16).setBold()
                    .setTextAlignment(TextAlignment.CENTER)
                    .setFontColor(new com.itextpdf.kernel.colors.DeviceRgb(24, 95, 165)));

            document.add(new Paragraph("DIRESA Alto Amazonas — Generado: " + LocalDate.now().format(FMT))
                    .setFontSize(9)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setFontColor(ColorConstants.GRAY));

            document.add(new Paragraph(" "));

            /* Tabla */
            float[] colWidths = {2f, 3f, 6f, 5f, 4f, 4f, 5f, 3f, 3f};
            Table table = new Table(UnitValue.createPercentArray(colWidths)).useAllAvailableWidth();

            /* Encabezados */
            String[] headers = {"#", "DNI", "Nombres", "Apellidos", "Área", "Tipo Contrato", "Puesto", "F. Inicio", "Estado"};
            com.itextpdf.kernel.colors.Color headerBg = new com.itextpdf.kernel.colors.DeviceRgb(24, 95, 165);
            for (String h : headers) {
                table.addHeaderCell(new Cell()
                        .add(new Paragraph(h).setBold().setFontSize(8).setFontColor(ColorConstants.WHITE))
                        .setBackgroundColor(headerBg)
                        .setTextAlignment(TextAlignment.CENTER));
            }

            /* Filas */
            com.itextpdf.kernel.colors.Color altBg = new com.itextpdf.kernel.colors.DeviceRgb(235, 243, 255);
            int idx = 1;
            for (ReporteResponse r : datos) {
                com.itextpdf.kernel.colors.Color bg = (idx % 2 == 0) ? altBg : ColorConstants.WHITE;
                boolean activo = Boolean.TRUE.equals(r.estado());

                addPdfCell(table, String.valueOf(idx++), bg, 8, TextAlignment.CENTER);
                addPdfCell(table, r.dni(), bg, 8, TextAlignment.CENTER);
                addPdfCell(table, r.nombres(), bg, 8, TextAlignment.LEFT);
                addPdfCell(table, r.apellidoPaterno() + " " + nvl(r.apellidoMaterno()), bg, 8, TextAlignment.LEFT);
                addPdfCell(table, nvl(r.area()), bg, 8, TextAlignment.LEFT);
                addPdfCell(table, nvl(r.tipoContrato()), bg, 8, TextAlignment.CENTER);
                addPdfCell(table, nvl(r.puesto()), bg, 8, TextAlignment.LEFT);
                addPdfCell(table, r.fechaInicio() != null ? r.fechaInicio().format(FMT) : "—", bg, 8, TextAlignment.CENTER);

                /* Estado con color */
                com.itextpdf.kernel.colors.Color estadoColor = activo
                        ? new com.itextpdf.kernel.colors.DeviceRgb(22, 101, 52)
                        : new com.itextpdf.kernel.colors.DeviceRgb(153, 27, 27);
                table.addCell(new Cell()
                        .add(new Paragraph(activo ? "Activo" : "Inactivo")
                                .setFontSize(8).setBold().setFontColor(estadoColor))
                        .setBackgroundColor(bg)
                        .setTextAlignment(TextAlignment.CENTER));
            }

            document.add(table);

            /* Total */
            document.add(new Paragraph("\nTotal de registros: " + datos.size())
                    .setFontSize(9).setBold()
                    .setTextAlignment(TextAlignment.RIGHT));

            document.close();
            return out.toByteArray();
        } catch (Exception e) {
            log.error("Error generando PDF", e);
            throw new RuntimeException("Error al generar PDF: " + e.getMessage());
        }
    }

    /* ── Helpers ── */
    private void setCell(Row row, int col, String value, CellStyle style) {
        org.apache.poi.ss.usermodel.Cell cell = row.createCell(col);
        cell.setCellValue(value != null ? value : "");
        cell.setCellStyle(style);
    }

    private void addPdfCell(Table table, String text, com.itextpdf.kernel.colors.Color bg,
                            float fontSize, TextAlignment align) {
        table.addCell(new Cell()
                .add(new Paragraph(text != null ? text : "").setFontSize(fontSize))
                .setBackgroundColor(bg)
                .setTextAlignment(align));
    }

    private String nvl(String val) { return val != null ? val : "—"; }
}