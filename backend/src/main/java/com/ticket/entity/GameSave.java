package com.ticket.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("game_save")
public class GameSave {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private String gameCode;

    private String saveData;

    private LocalDateTime updatedAt;
}
