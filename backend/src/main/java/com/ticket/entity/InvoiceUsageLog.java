package com.ticket.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("invoice_outbound_log")
public class InvoiceUsageLog {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long invoiceId;

    private Long userId;

    private BigDecimal quantity;

    private String remark;

    private LocalDateTime createdAt;
}
