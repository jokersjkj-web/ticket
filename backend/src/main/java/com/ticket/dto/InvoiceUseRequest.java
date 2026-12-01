package com.ticket.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class InvoiceUseRequest {

    @NotNull(message = "本次使用金额不能为空")
    @DecimalMin(value = "0.01", message = "本次使用金额必须大于 0")
    @Digits(integer = 10, fraction = 2, message = "使用金额最多保留两位小数")
    private BigDecimal useAmount;

    @Size(max = 200, message = "使用备注不能超过 200 个字符")
    private String remark;
}
