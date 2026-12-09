package com.ticket.logic;

import com.ticket.dto.GameSaveRequest;
import com.ticket.entity.GameSave;
import com.ticket.service.GameSaveService;
import com.ticket.vo.GameSaveVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class GameSaveLogic {

    private final GameSaveService gameSaveService;

    public GameSaveVO load(Long userId, String gameCode) {
        GameSave save = gameSaveService.findByUserAndCode(userId, gameCode.trim());
        if (save == null) {
            return null;
        }
        return new GameSaveVO(save.getGameCode(), save.getSaveData(), save.getUpdatedAt());
    }

    @Transactional(rollbackFor = Exception.class)
    public GameSaveVO save(Long userId, GameSaveRequest request) {
        String code = request.getGameCode().trim();
        LocalDateTime now = LocalDateTime.now();
        GameSave record = gameSaveService.findByUserAndCode(userId, code);
        if (record == null) {
            record = new GameSave();
            record.setUserId(userId);
            record.setGameCode(code);
        }
        record.setSaveData(request.getSaveData());
        record.setUpdatedAt(now);
        gameSaveService.saveOrUpdate(record);
        return new GameSaveVO(record.getGameCode(), record.getSaveData(), record.getUpdatedAt());
    }

    @Transactional(rollbackFor = Exception.class)
    public void delete(Long userId, String gameCode) {
        gameSaveService.deleteByUserAndCode(userId, gameCode.trim());
    }
}
