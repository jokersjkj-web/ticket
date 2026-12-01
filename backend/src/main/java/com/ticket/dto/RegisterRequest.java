package com.ticket.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {

    @NotBlank(message = "用户名不能为空")
    @Size(min = 3, max = 32, message = "用户名长度需在 3 到 32 位之间")
    @Pattern(regexp = "^[a-zA-Z0-9_.-]+$", message = "用户名仅支持字母、数字及 _ . -")
    private String username;

    @NotBlank(message = "密码不能为空")
    @Size(min = 6, max = 64, message = "密码长度需在 6 到 64 位之间")
    private String password;

    @Size(max = 32, message = "昵称不能超过 32 个字符")
    private String nickname;
}
