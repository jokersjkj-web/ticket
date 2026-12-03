package com.ticket.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("sys_user_profile")
public class SysUserProfile {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private String phone;

    private String email;

    private String bio;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
