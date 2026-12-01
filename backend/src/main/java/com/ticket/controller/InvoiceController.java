package com.ticket.controller;

import cn.dev33.satoken.stp.StpUtil;
import com.ticket.common.ApiResponse;
import com.ticket.dto.InvoiceQuickUsageRequest;
import com.ticket.dto.InvoiceSaveRequest;
import com.ticket.dto.InvoiceUseRequest;
import com.ticket.entity.InvoiceImage;
import com.ticket.logic.InvoiceLogic;
import com.ticket.vo.InvoiceListVO;
import com.ticket.vo.InvoiceUsageLogVO;
import com.ticket.vo.InvoiceVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceLogic invoiceLogic;

    @GetMapping
    public ApiResponse<InvoiceListVO> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String usageStatus) {
        return ApiResponse.ok(invoiceLogic.list(StpUtil.getLoginIdAsLong(), keyword, category, usageStatus));
    }

    @PostMapping
    public ApiResponse<InvoiceVO> create(@Valid @RequestBody InvoiceSaveRequest request) {
        return ApiResponse.ok(invoiceLogic.create(StpUtil.getLoginIdAsLong(), request));
    }

    @PutMapping("/{id}")
    public ApiResponse<InvoiceVO> update(@PathVariable Long id, @Valid @RequestBody InvoiceSaveRequest request) {
        return ApiResponse.ok(invoiceLogic.update(StpUtil.getLoginIdAsLong(), id, request));
    }

    @PostMapping("/{id}/use")
    public ApiResponse<InvoiceVO> useAmount(@PathVariable Long id, @Valid @RequestBody InvoiceUseRequest request) {
        return ApiResponse.ok(invoiceLogic.useAmount(StpUtil.getLoginIdAsLong(), id, request));
    }

    @PatchMapping("/{id}/usage")
    public ApiResponse<InvoiceVO> quickMarkUsage(
            @PathVariable Long id,
            @Valid @RequestBody InvoiceQuickUsageRequest request) {
        return ApiResponse.ok(invoiceLogic.quickMarkUsage(StpUtil.getLoginIdAsLong(), id, request));
    }

    @GetMapping("/{id}/usage-logs")
    public ApiResponse<List<InvoiceUsageLogVO>> listUsageLogs(@PathVariable Long id) {
        return ApiResponse.ok(invoiceLogic.listUsageLogs(StpUtil.getLoginIdAsLong(), id));
    }

    @DeleteMapping("/{id}/usage-logs/{logId}")
    public ApiResponse<InvoiceVO> revertUsageLog(@PathVariable Long id, @PathVariable Long logId) {
        return ApiResponse.ok(invoiceLogic.revertUsageLog(StpUtil.getLoginIdAsLong(), id, logId));
    }

    @PostMapping(value = "/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<InvoiceVO> uploadImage(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {
        return ApiResponse.ok(invoiceLogic.uploadImage(StpUtil.getLoginIdAsLong(), id, file));
    }

    @GetMapping("/{id}/image")
    public ResponseEntity<byte[]> getImage(@PathVariable Long id) {
        InvoiceImage image = invoiceLogic.getImage(StpUtil.getLoginIdAsLong(), id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(image.getContentType()))
                .cacheControl(CacheControl.maxAge(5, TimeUnit.MINUTES).cachePrivate())
                .body(image.getImageData());
    }

    @DeleteMapping("/{id}/image")
    public ApiResponse<Void> deleteImage(@PathVariable Long id) {
        invoiceLogic.deleteImage(StpUtil.getLoginIdAsLong(), id);
        return ApiResponse.ok();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        invoiceLogic.delete(StpUtil.getLoginIdAsLong(), id);
        return ApiResponse.ok();
    }
}
