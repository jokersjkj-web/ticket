package com.ticket.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class InvoiceQuickUsageRequest {

    @NotNull(message = "目标状态不能为空")
    private Boolean markAllUsed;

    @Size(max = 200, message = "备注不能超过 200 个字符")
    private String remark;
}
