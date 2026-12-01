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

    public InvoiceListVO list(Long userId, String keyword, String category, String usageStatus) {
        List<Invoice> invoices = invoiceService.listByCondition(userId, keyword, category, usageStatus);
        List<Long> invoiceIds = invoices.stream().map(Invoice::getId).toList();
        Set<Long> invoiceIdsWithImage = invoiceImageService.findInvoiceIdsWithImage(userId, invoiceIds);

        int unusedCount = 0;
        int partialCount = 0;
        int usedCount = 0;
        BigDecimal totalAmount = ZERO;
        BigDecimal totalUsed = ZERO;

        List<InvoiceVO> items = new java.util.ArrayList<>(invoices.size());
        for (Invoice invoice : invoices) {
            InvoiceVO vo = this.toInvoiceVO(invoice, invoiceIdsWithImage.contains(invoice.getId()));
            items.add(vo);

            totalAmount = totalAmount.add(vo.getAmount());
            totalUsed = totalUsed.add(vo.getUsedAmount());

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
        summary.setTotalAmount(totalAmount);
        summary.setUsedAmount(totalUsed);
        summary.setRemainingAmount(totalAmount.subtract(totalUsed));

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
        invoice.setTitle(request.getTitle().trim());
        invoice.setSellerName(request.getSellerName() == null ? "" : request.getSellerName().trim());
        invoice.setCategory(request.getCategory().trim());
        invoice.setAmount(request.getAmount().setScale(2, RoundingMode.HALF_UP));
        invoice.setUsedAmount(ZERO);
        invoice.setUsageStatus(InvoiceUsageStatus.UNUSED.name());
        invoice.setInvoiceDate(request.getInvoiceDate());
        invoice.setRemark(request.getRemark() == null ? "" : request.getRemark().trim());
        invoice.setCreatedAt(now);
        invoice.setUpdatedAt(now);
        invoiceService.save(invoice);
        return this.toInvoiceVO(invoice, false);
    }

    public InvoiceVO update(Long userId, Long id, InvoiceSaveRequest request) {
        Invoice invoice = this.requireOwnedInvoice(id, userId);
        BigDecimal newAmount = request.getAmount().setScale(2, RoundingMode.HALF_UP);
        BigDecimal usedAmount = invoice.getUsedAmount() == null ? ZERO : invoice.getUsedAmount();
        if (newAmount.compareTo(usedAmount) < 0) {
            throw new BusinessException("发票总额度不能小于已使用额度（已用 ¥" + usedAmount + "）");
        }

        invoice.setInvoiceNo(request.getInvoiceNo().trim());
        invoice.setTitle(request.getTitle().trim());
        invoice.setSellerName(request.getSellerName() == null ? "" : request.getSellerName().trim());
        invoice.setCategory(request.getCategory().trim());
        invoice.setAmount(newAmount);
        invoice.setUsageStatus(InvoiceUsageStatus.resolve(newAmount, usedAmount).name());
        invoice.setInvoiceDate(request.getInvoiceDate());
        invoice.setRemark(request.getRemark() == null ? "" : request.getRemark().trim());
        invoice.setUpdatedAt(LocalDateTime.now());
        invoiceService.updateById(invoice);
        return this.toInvoiceVO(invoice, invoiceImageService.existsByInvoice(id, userId));
    }

    @Transactional(rollbackFor = Exception.class)
    public InvoiceVO useAmount(Long userId, Long id, InvoiceUseRequest request) {
        Invoice invoice = this.requireOwnedInvoice(id, userId);
        BigDecimal usedAmount = invoice.getUsedAmount() == null ? ZERO : invoice.getUsedAmount();
        BigDecimal remaining = invoice.getAmount().subtract(usedAmount);
        BigDecimal delta = request.getUseAmount().setScale(2, RoundingMode.HALF_UP);

        if (remaining.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("该发票额度已全部使用");
        }
        if (delta.compareTo(remaining) > 0) {
            throw new BusinessException("本次使用金额不能超过剩余可用额度（剩余 ¥" + remaining + "）");
        }

        LocalDateTime now = LocalDateTime.now();
        BigDecimal updatedUsed = usedAmount.add(delta).setScale(2, RoundingMode.HALF_UP);
        invoice.setUsedAmount(updatedUsed);
        invoice.setUsageStatus(InvoiceUsageStatus.resolve(invoice.getAmount(), updatedUsed).name());
        invoice.setUsedAt(now);
        invoice.setUpdatedAt(now);
        invoiceService.updateById(invoice);

        InvoiceUsageLog log = new InvoiceUsageLog();
        log.setInvoiceId(invoice.getId());
        log.setUserId(userId);
        log.setUsedAmount(delta);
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
            BigDecimal currentUsed = invoice.getUsedAmount() == null ? ZERO : invoice.getUsedAmount();
            BigDecimal remaining = invoice.getAmount().subtract(currentUsed);
            if (remaining.compareTo(BigDecimal.ZERO) > 0) {
                invoice.setUsedAmount(invoice.getAmount());
                invoice.setUsageStatus(InvoiceUsageStatus.USED.name());
                invoice.setUsedAt(now);
                invoice.setUpdatedAt(now);
                invoiceService.updateById(invoice);

                InvoiceUsageLog log = new InvoiceUsageLog();
                log.setInvoiceId(invoice.getId());
                log.setUserId(userId);
                log.setUsedAmount(remaining.setScale(2, RoundingMode.HALF_UP));
                String remark = request.getRemark() == null || request.getRemark().isBlank()
                        ? "标记全部已使用"
                        : request.getRemark().trim();
                log.setRemark(remark);
                log.setCreatedAt(now);
                invoiceUsageLogService.save(log);
            }
        } else {
            invoice.setUsedAmount(ZERO);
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
                        log.getUsedAmount(),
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
            throw new BusinessException(404, "使用记录不存在");
        }

        invoiceUsageLogService.removeById(log.getId());

        // Recompute used amount from remaining logs to avoid drift across concurrent or repeated reverts.
        List<InvoiceUsageLog> remainingLogs = invoiceUsageLogService.listByInvoice(invoiceId, userId);
        BigDecimal newUsed = ZERO;
        for (InvoiceUsageLog item : remainingLogs) {
            newUsed = newUsed.add(item.getUsedAmount());
        }
        newUsed = newUsed.setScale(2, RoundingMode.HALF_UP);

        invoice.setUsedAmount(newUsed);
        invoice.setUsageStatus(InvoiceUsageStatus.resolve(invoice.getAmount(), newUsed).name());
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
        BigDecimal amount = invoice.getAmount().setScale(2, RoundingMode.HALF_UP);
        BigDecimal usedAmount = (invoice.getUsedAmount() == null ? ZERO : invoice.getUsedAmount())
                .setScale(2, RoundingMode.HALF_UP);
        InvoiceVO vo = new InvoiceVO();
        vo.setId(invoice.getId());
        vo.setInvoiceNo(invoice.getInvoiceNo());
        vo.setTitle(invoice.getTitle());
        vo.setSellerName(invoice.getSellerName());
        vo.setCategory(invoice.getCategory());
        vo.setAmount(amount);
        vo.setUsedAmount(usedAmount);
        vo.setRemainingAmount(amount.subtract(usedAmount).setScale(2, RoundingMode.HALF_UP));
        vo.setUsageStatus(InvoiceUsageStatus.resolve(amount, usedAmount).name());
        vo.setInvoiceDate(invoice.getInvoiceDate());
        vo.setUsedAt(invoice.getUsedAt());
        vo.setRemark(invoice.getRemark());
        vo.setHasImage(hasImage);
        vo.setCreatedAt(invoice.getCreatedAt());
        vo.setUpdatedAt(invoice.getUpdatedAt());
        return vo;
    }
}
