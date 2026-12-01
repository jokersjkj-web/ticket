package com.ticket.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class InvoiceSaveRequest {

    @NotBlank(message = "发票号码不能为空")
    @Size(max = 64, message = "发票号码不能超过 64 个字符")
    private String invoiceNo;

    @NotBlank(message = "发票名称/抬头不能为空")
    @Size(max = 120, message = "发票名称不能超过 120 个字符")
    private String title;

    @Size(max = 120, message = "开票方名称不能超过 120 个字符")
    private String sellerName;

    @NotBlank(message = "发票分类不能为空")
    @Size(max = 32, message = "发票分类不能超过 32 个字符")
    private String category;

    @NotNull(message = "发票总额度不能为空")
    @DecimalMin(value = "0.01", message = "发票总额度必须大于 0")
    @Digits(integer = 10, fraction = 2, message = "发票金额最多保留两位小数")
    private BigDecimal amount;

    @NotNull(message = "开票日期不能为空")
    private LocalDate invoiceDate;

    @Size(max = 500, message = "备注不能超过 500 个字符")
    private String remark;
}
