package com.ticket.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ticket.entity.GameSave;
import com.ticket.mapper.GameSaveMapper;
import org.springframework.stereotype.Service;

@Service
public class GameSaveService extends ServiceImpl<GameSaveMapper, GameSave> {

    public GameSave findByUserAndCode(Long userId, String gameCode) {
        return this.getOne(new LambdaQueryWrapper<GameSave>()
                .eq(GameSave::getUserId, userId)
                .eq(GameSave::getGameCode, gameCode)
                .last("LIMIT 1"));
    }

    public void deleteByUserAndCode(Long userId, String gameCode) {
        this.remove(new LambdaQueryWrapper<GameSave>()
                .eq(GameSave::getUserId, userId)
                .eq(GameSave::getGameCode, gameCode));
    }
}
