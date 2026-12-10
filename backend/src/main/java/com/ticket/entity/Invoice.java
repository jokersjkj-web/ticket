package com.ticket.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("invoice_record")
public class Invoice {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private String invoiceNo;

    private String productName;

    private String specification;

    private String unit;

    private BigDecimal totalQuantity;

    private BigDecimal usedQuantity;

    private String usageStatus;

    private LocalDateTime usedAt;

    private String remark;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
