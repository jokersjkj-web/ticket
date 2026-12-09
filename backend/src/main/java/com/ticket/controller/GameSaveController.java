package com.ticket.controller;

import cn.dev33.satoken.stp.StpUtil;
import com.ticket.common.ApiResponse;
import com.ticket.dto.GameSaveRequest;
import com.ticket.logic.GameSaveLogic;
import com.ticket.vo.GameSaveVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/game/save")
@RequiredArgsConstructor
public class GameSaveController {

    private final GameSaveLogic gameSaveLogic;

    @GetMapping
    public ApiResponse<GameSaveVO> load(@RequestParam(defaultValue = "pixel-rpg") String gameCode) {
        return ApiResponse.ok(gameSaveLogic.load(StpUtil.getLoginIdAsLong(), gameCode));
    }

    @PutMapping
    public ApiResponse<GameSaveVO> save(@Valid @RequestBody GameSaveRequest request) {
        return ApiResponse.ok(gameSaveLogic.save(StpUtil.getLoginIdAsLong(), request));
    }

    @DeleteMapping
    public ApiResponse<Void> delete(@RequestParam(defaultValue = "pixel-rpg") String gameCode) {
        gameSaveLogic.delete(StpUtil.getLoginIdAsLong(), gameCode);
        return ApiResponse.ok();
    }
}
