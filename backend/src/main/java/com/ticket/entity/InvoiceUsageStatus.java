package com.ticket.entity;

import java.math.BigDecimal;

public enum InvoiceUsageStatus {
    UNUSED,
    PARTIAL,
    USED;

    public static InvoiceUsageStatus resolve(BigDecimal totalAmount, BigDecimal usedAmount) {
        if (usedAmount == null || usedAmount.compareTo(BigDecimal.ZERO) <= 0) {
            return UNUSED;
        }
        if (usedAmount.compareTo(totalAmount) >= 0) {
            return USED;
        }
        return PARTIAL;
    }
}
