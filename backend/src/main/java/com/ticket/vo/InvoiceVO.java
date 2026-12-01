package com.ticket.vo;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class InvoiceVO {

    private Long id;
    private String invoiceNo;
    private String title;
    private String sellerName;
    private String category;
    private BigDecimal amount;
    private BigDecimal usedAmount;
    private BigDecimal remainingAmount;
    private String usageStatus;
    private LocalDate invoiceDate;
    private LocalDateTime usedAt;
    private String remark;
    private boolean hasImage;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
