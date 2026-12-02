package com.ticket.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class InvoiceUseRequest {

    @NotNull(message = "本次使用数量不能为空")
    @DecimalMin(value = "0.01", message = "本次使用数量必须大于 0")
    @Digits(integer = 10, fraction = 2, message = "数量最多保留两位小数")
    private BigDecimal quantity;

    @Size(max = 200, message = "备注不能超过 200 个字符")
    private String remark;
}
