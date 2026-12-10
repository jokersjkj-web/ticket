package com.ticket.vo;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class InvoiceVO {

    private Long id;
    private String invoiceNo;
    private String productName;
    private String specification;
    private String unit;
    private BigDecimal totalQuantity;
    private BigDecimal usedQuantity;
    private BigDecimal remainingQuantity;
    private String usageStatus;
    private LocalDateTime usedAt;
    private String remark;
    private boolean hasImage;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
