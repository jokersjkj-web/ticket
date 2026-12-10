package com.ticket.logic;

import com.ticket.common.BusinessException;
import com.ticket.dto.InvoiceQuickUsageRequest;
import com.ticket.dto.InvoiceSaveRequest;
import com.ticket.dto.InvoiceUseRequest;
import com.ticket.entity.Invoice;
import com.ticket.entity.InvoiceImage;
import com.ticket.entity.InvoiceUsageLog;
import com.ticket.entity.InvoiceUsageStatus;
import com.ticket.service.InvoiceImageService;
import com.ticket.service.InvoiceService;
import com.ticket.service.InvoiceUsageLogService;
import com.ticket.vo.InvoiceListVO;
import com.ticket.vo.InvoiceUsageLogVO;
import com.ticket.vo.InvoiceVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class InvoiceLogic {

    private static final BigDecimal ZERO = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
    private static final long MAX_IMAGE_BYTES = 3L * 1024 * 1024;
    private static final Set<String> ALLOWED_IMAGE_TYPES = Set.of(
            "image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"
    );

    private final InvoiceService invoiceService;
    private final InvoiceUsageLogService invoiceUsageLogService;
    private final InvoiceImageService invoiceImageService;

    public InvoiceListVO list(Long userId, String keyword, String usageStatus) {
        List<Invoice> invoices = invoiceService.listByCondition(userId, keyword, usageStatus);
        List<Long> invoiceIds = invoices.stream().map(Invoice::getId).toList();
        Set<Long> invoiceIdsWithImage = invoiceImageService.findInvoiceIdsWithImage(userId, invoiceIds);

        int unusedCount = 0;
        int partialCount = 0;
        int usedCount = 0;
        BigDecimal totalQuantity = ZERO;
        BigDecimal totalUsed = ZERO;

        List<InvoiceVO> items = new java.util.ArrayList<>(invoices.size());
        for (Invoice invoice : invoices) {
            InvoiceVO vo = this.toInvoiceVO(invoice, invoiceIdsWithImage.contains(invoice.getId()));
            items.add(vo);

            totalQuantity = totalQuantity.add(vo.getTotalQuantity());
            totalUsed = totalUsed.add(vo.getUsedQuantity());

            if (InvoiceUsageStatus.UNUSED.name().equals(vo.getUsageStatus())) {
                unusedCount++;
            } else if (InvoiceUsageStatus.PARTIAL.name().equals(vo.getUsageStatus())) {
                partialCount++;
            } else {
                usedCount++;
            }
        }

        InvoiceListVO.Summary summary = new InvoiceListVO.Summary();
        summary.setTotalCount(items.size());
        summary.setUnusedCount(unusedCount);
        summary.setPartialCount(partialCount);
        summary.setUsedCount(usedCount);
        summary.setTotalQuantity(totalQuantity);
        summary.setUsedQuantity(totalUsed);
        summary.setRemainingQuantity(totalQuantity.subtract(totalUsed));

        InvoiceListVO result = new InvoiceListVO();
        result.setSummary(summary);
        result.setItems(items);
        return result;
    }

    public InvoiceVO create(Long userId, InvoiceSaveRequest request) {
        LocalDateTime now = LocalDateTime.now();
        Invoice invoice = new Invoice();
        invoice.setUserId(userId);
        invoice.setInvoiceNo(request.getInvoiceNo().trim());
        invoice.setProductName(request.getProductName().trim());
        invoice.setSpecification(request.getSpecification() == null ? "" : request.getSpecification().trim());
        invoice.setUnit(this.normalizeUnit(request.getUnit()));
        invoice.setTotalQuantity(request.getTotalQuantity().setScale(2, RoundingMode.HALF_UP));
        invoice.setUsedQuantity(ZERO);
        invoice.setUsageStatus(InvoiceUsageStatus.UNUSED.name());
        invoice.setRemark(request.getRemark() == null ? "" : request.getRemark().trim());
        invoice.setCreatedAt(now);
        invoice.setUpdatedAt(now);
        invoiceService.save(invoice);
        return this.toInvoiceVO(invoice, false);
    }

    public InvoiceVO update(Long userId, Long id, InvoiceSaveRequest request) {
        Invoice invoice = this.requireOwnedInvoice(id, userId);
        BigDecimal newTotal = request.getTotalQuantity().setScale(2, RoundingMode.HALF_UP);
        BigDecimal usedQuantity = invoice.getUsedQuantity() == null ? ZERO : invoice.getUsedQuantity();
        String unit = this.normalizeUnit(request.getUnit());
        if (newTotal.compareTo(usedQuantity) < 0) {
            throw new BusinessException("总数量不能小于已出数量（已出 " + usedQuantity.stripTrailingZeros().toPlainString() + " " + unit + "）");
        }

        invoice.setInvoiceNo(request.getInvoiceNo().trim());
        invoice.setProductName(request.getProductName().trim());
        invoice.setSpecification(request.getSpecification() == null ? "" : request.getSpecification().trim());
        invoice.setUnit(unit);
        invoice.setTotalQuantity(newTotal);
        invoice.setUsageStatus(InvoiceUsageStatus.resolve(newTotal, usedQuantity).name());
        invoice.setRemark(request.getRemark() == null ? "" : request.getRemark().trim());
        invoice.setUpdatedAt(LocalDateTime.now());
        invoiceService.updateById(invoice);
        return this.toInvoiceVO(invoice, invoiceImageService.existsByInvoice(id, userId));
    }

    @Transactional(rollbackFor = Exception.class)
    public InvoiceVO useQuantity(Long userId, Long id, InvoiceUseRequest request) {
        Invoice invoice = this.requireOwnedInvoice(id, userId);
        BigDecimal usedQuantity = invoice.getUsedQuantity() == null ? ZERO : invoice.getUsedQuantity();
        BigDecimal remaining = invoice.getTotalQuantity().subtract(usedQuantity);
        BigDecimal delta = request.getQuantity().setScale(2, RoundingMode.HALF_UP);

        if (remaining.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("该记录数量已全部出完");
        }
        if (delta.compareTo(remaining) > 0) {
            String unit = this.normalizeUnit(invoice.getUnit());
            throw new BusinessException("本次出库数量不能超过剩余数量（剩余 " + remaining.stripTrailingZeros().toPlainString() + " " + unit + "）");
        }

        LocalDateTime now = LocalDateTime.now();
        BigDecimal updatedUsed = usedQuantity.add(delta).setScale(2, RoundingMode.HALF_UP);
        invoice.setUsedQuantity(updatedUsed);
        invoice.setUsageStatus(InvoiceUsageStatus.resolve(invoice.getTotalQuantity(), updatedUsed).name());
        invoice.setUsedAt(now);
        invoice.setUpdatedAt(now);
        invoiceService.updateById(invoice);

        InvoiceUsageLog log = new InvoiceUsageLog();
        log.setInvoiceId(invoice.getId());
        log.setUserId(userId);
        log.setQuantity(delta);
        log.setRemark(request.getRemark() == null ? "" : request.getRemark().trim());
        log.setCreatedAt(now);
        invoiceUsageLogService.save(log);

        return this.toInvoiceVO(invoice, invoiceImageService.existsByInvoice(id, userId));
    }

    @Transactional(rollbackFor = Exception.class)
    public InvoiceVO quickMarkUsage(Long userId, Long id, InvoiceQuickUsageRequest request) {
        Invoice invoice = this.requireOwnedInvoice(id, userId);
        LocalDateTime now = LocalDateTime.now();

        if (Boolean.TRUE.equals(request.getMarkAllUsed())) {
            BigDecimal currentUsed = invoice.getUsedQuantity() == null ? ZERO : invoice.getUsedQuantity();
            BigDecimal remaining = invoice.getTotalQuantity().subtract(currentUsed);
            if (remaining.compareTo(BigDecimal.ZERO) > 0) {
                invoice.setUsedQuantity(invoice.getTotalQuantity());
                invoice.setUsageStatus(InvoiceUsageStatus.USED.name());
                invoice.setUsedAt(now);
                invoice.setUpdatedAt(now);
                invoiceService.updateById(invoice);

                InvoiceUsageLog log = new InvoiceUsageLog();
                log.setInvoiceId(invoice.getId());
                log.setUserId(userId);
                log.setQuantity(remaining.setScale(2, RoundingMode.HALF_UP));
                String remark = request.getRemark() == null || request.getRemark().isBlank()
                        ? "标记全部已出"
                        : request.getRemark().trim();
                log.setRemark(remark);
                log.setCreatedAt(now);
                invoiceUsageLogService.save(log);
            }
        } else {
            invoice.setUsedQuantity(ZERO);
            invoice.setUsageStatus(InvoiceUsageStatus.UNUSED.name());
            invoice.setUsedAt(null);
            invoice.setUpdatedAt(now);
            invoiceService.updateById(invoice);
            invoiceUsageLogService.removeByInvoice(invoice.getId(), userId);
        }

        return this.toInvoiceVO(invoice, invoiceImageService.existsByInvoice(id, userId));
    }

    public List<InvoiceUsageLogVO> listUsageLogs(Long userId, Long invoiceId) {
        this.requireOwnedInvoice(invoiceId, userId);
        List<InvoiceUsageLog> logs = invoiceUsageLogService.listByInvoice(invoiceId, userId);
        return logs.stream()
                .map(log -> new InvoiceUsageLogVO(
                        log.getId(),
                        log.getInvoiceId(),
                        log.getQuantity(),
                        log.getRemark(),
                        log.getCreatedAt()
                ))
                .toList();
    }

    @Transactional(rollbackFor = Exception.class)
    public InvoiceVO revertUsageLog(Long userId, Long invoiceId, Long logId) {
        Invoice invoice = this.requireOwnedInvoice(invoiceId, userId);
        InvoiceUsageLog log = invoiceUsageLogService.findOwned(logId, invoiceId, userId);
        if (log == null) {
            throw new BusinessException(404, "出库记录不存在");
        }

        invoiceUsageLogService.removeById(log.getId());

        // Recompute used quantity from remaining logs to avoid drift across repeated reverts.
        List<InvoiceUsageLog> remainingLogs = invoiceUsageLogService.listByInvoice(invoiceId, userId);
        BigDecimal newUsed = ZERO;
        for (InvoiceUsageLog item : remainingLogs) {
            newUsed = newUsed.add(item.getQuantity());
        }
        newUsed = newUsed.setScale(2, RoundingMode.HALF_UP);

        invoice.setUsedQuantity(newUsed);
        invoice.setUsageStatus(InvoiceUsageStatus.resolve(invoice.getTotalQuantity(), newUsed).name());
        invoice.setUsedAt(remainingLogs.isEmpty() ? null : remainingLogs.get(0).getCreatedAt());
        invoice.setUpdatedAt(LocalDateTime.now());
        invoiceService.updateById(invoice);
        return this.toInvoiceVO(invoice, invoiceImageService.existsByInvoice(invoiceId, userId));
    }

    @Transactional(rollbackFor = Exception.class)
    public InvoiceVO uploadImage(Long userId, Long invoiceId, MultipartFile file) {
        Invoice invoice = this.requireOwnedInvoice(invoiceId, userId);
        if (file == null || file.isEmpty()) {
            throw new BusinessException("请选择要上传的图片");
        }
        if (file.getSize() > MAX_IMAGE_BYTES) {
            throw new BusinessException("图片大小不能超过 3MB");
        }
        String contentType = file.getContentType() == null ? "" : file.getContentType().toLowerCase();
        if (!ALLOWED_IMAGE_TYPES.contains(contentType)) {
            throw new BusinessException("仅支持 JPG、PNG、WebP、GIF 格式图片");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new BusinessException("读取上传图片失败");
        }

        LocalDateTime now = LocalDateTime.now();
        String originalName = file.getOriginalFilename() == null ? "invoice.jpg" : file.getOriginalFilename();
        if (originalName.length() > 255) {
            originalName = originalName.substring(originalName.length() - 255);
        }

        InvoiceImage existing = invoiceImageService.findByInvoice(invoiceId, userId);
        if (existing != null) {
            existing.setFileName(originalName);
            existing.setContentType(contentType);
            existing.setFileSize((long) bytes.length);
            existing.setImageData(bytes);
            existing.setUpdatedAt(now);
            invoiceImageService.updateById(existing);
        } else {
            InvoiceImage image = new InvoiceImage();
            image.setInvoiceId(invoiceId);
            image.setUserId(userId);
            image.setFileName(originalName);
            image.setContentType(contentType);
            image.setFileSize((long) bytes.length);
            image.setImageData(bytes);
            image.setCreatedAt(now);
            image.setUpdatedAt(now);
            invoiceImageService.save(image);
        }

        return this.toInvoiceVO(invoice, true);
    }

    public InvoiceImage getImage(Long userId, Long invoiceId) {
        this.requireOwnedInvoice(invoiceId, userId);
        InvoiceImage image = invoiceImageService.findByInvoice(invoiceId, userId);
        if (image == null) {
            throw new BusinessException(404, "该发票暂未上传图片");
        }
        return image;
    }

    @Transactional(rollbackFor = Exception.class)
    public void deleteImage(Long userId, Long invoiceId) {
        this.requireOwnedInvoice(invoiceId, userId);
        invoiceImageService.removeByInvoice(invoiceId, userId);
    }

    @Transactional(rollbackFor = Exception.class)
    public void delete(Long userId, Long id) {
        Invoice invoice = this.requireOwnedInvoice(id, userId);
        invoiceUsageLogService.removeByInvoice(invoice.getId(), userId);
        invoiceImageService.removeByInvoice(invoice.getId(), userId);
        invoiceService.removeById(invoice.getId());
    }

    private Invoice requireOwnedInvoice(Long id, Long userId) {
        Invoice invoice = invoiceService.findOwned(id, userId);
        if (invoice == null) {
            throw new BusinessException(404, "发票不存在或无权访问");
        }
        return invoice;
    }

    private InvoiceVO toInvoiceVO(Invoice invoice, boolean hasImage) {
        BigDecimal total = invoice.getTotalQuantity().setScale(2, RoundingMode.HALF_UP);
        BigDecimal used = (invoice.getUsedQuantity() == null ? ZERO : invoice.getUsedQuantity())
                .setScale(2, RoundingMode.HALF_UP);
        InvoiceVO vo = new InvoiceVO();
        vo.setId(invoice.getId());
        vo.setInvoiceNo(invoice.getInvoiceNo());
        vo.setProductName(invoice.getProductName());
        vo.setSpecification(invoice.getSpecification());
        vo.setUnit(this.normalizeUnit(invoice.getUnit()));
        vo.setTotalQuantity(total);
        vo.setUsedQuantity(used);
        vo.setRemainingQuantity(total.subtract(used).setScale(2, RoundingMode.HALF_UP));
        vo.setUsageStatus(InvoiceUsageStatus.resolve(total, used).name());
        vo.setUsedAt(invoice.getUsedAt());
        vo.setRemark(invoice.getRemark());
        vo.setHasImage(hasImage);
        vo.setCreatedAt(invoice.getCreatedAt());
        vo.setUpdatedAt(invoice.getUpdatedAt());
        return vo;
    }

    private String normalizeUnit(String unit) {
        if (unit == null || unit.isBlank()) {
            return "个";
        }
        return unit.trim();
    }
}
