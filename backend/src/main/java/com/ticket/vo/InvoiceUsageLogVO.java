package com.ticket.vo;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class InvoiceUsageLogVO {

    private Long id;
    private Long invoiceId;
    private BigDecimal usedAmount;
    private String remark;
    private LocalDateTime createdAt;
}
