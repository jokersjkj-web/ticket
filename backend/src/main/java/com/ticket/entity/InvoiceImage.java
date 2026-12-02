package com.ticket.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("invoice_record_image")
public class InvoiceImage {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long invoiceId;

    private Long userId;

    private String fileName;

    private String contentType;

    private Long fileSize;

    private byte[] imageData;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
