package com.ticket.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("invoice")
public class Invoice {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private String invoiceNo;

    private String title;

    private String sellerName;

    private String category;

    private BigDecimal amount;

    private BigDecimal usedAmount;

    private String usageStatus;

    private LocalDate invoiceDate;

    private LocalDateTime usedAt;

    private String remark;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
