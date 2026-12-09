package com.ticket.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class GameSaveRequest {

    @NotBlank(message = "游戏标识不能为空")
    @Size(max = 32, message = "游戏标识不能超过 32 个字符")
    private String gameCode;

    @NotBlank(message = "存档内容不能为空")
    @Size(max = 60000, message = "存档数据过大")
    private String saveData;
}
