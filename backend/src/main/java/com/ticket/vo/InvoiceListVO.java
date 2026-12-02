package com.ticket.vo;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class InvoiceListVO {

    private Summary summary;
    private List<InvoiceVO> items;

    @Data
    public static class Summary {
        private int totalCount;
        private int unusedCount;
        private int partialCount;
        private int usedCount;
        private BigDecimal totalQuantity;
        private BigDecimal usedQuantity;
        private BigDecimal remainingQuantity;
    }
}
