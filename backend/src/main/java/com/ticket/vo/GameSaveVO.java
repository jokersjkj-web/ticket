package com.ticket.vo;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GameSaveVO {

    private String gameCode;
    private String saveData;
    private LocalDateTime updatedAt;
}
