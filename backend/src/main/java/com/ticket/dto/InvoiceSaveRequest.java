package com.ticket.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class InvoiceSaveRequest {

    @NotBlank(message = "发票号码不能为空")
    @Size(max = 64, message = "发票号码不能超过 64 个字符")
    private String invoiceNo;

    @NotBlank(message = "产品名称不能为空")
    @Size(max = 120, message = "产品名称不能超过 120 个字符")
    private String productName;

    @Size(max = 120, message = "规格不能超过 120 个字符")
    private String specification;

    @Size(max = 32, message = "单位不能超过 32 个字符")
    private String unit;

    @NotNull(message = "数量不能为空")
    @DecimalMin(value = "0.01", message = "数量必须大于 0")
    @Digits(integer = 10, fraction = 2, message = "数量最多保留两位小数")
    private BigDecimal totalQuantity;

    @Size(max = 500, message = "备注不能超过 500 个字符")
    private String remark;
}
