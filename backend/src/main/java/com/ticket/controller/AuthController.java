package com.ticket.controller;

import cn.dev33.satoken.stp.StpUtil;
import com.ticket.common.ApiResponse;
import com.ticket.dto.LoginRequest;
import com.ticket.dto.PasswordChangeRequest;
import com.ticket.dto.ProfileUpdateRequest;
import com.ticket.dto.RegisterRequest;
import com.ticket.logic.AuthLogic;
import com.ticket.vo.AuthVO;
import com.ticket.vo.UserInfoVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthLogic authLogic;

    @PostMapping("/register")
    public ApiResponse<AuthVO> register(@Valid @RequestBody RegisterRequest request) {
        return ApiResponse.ok(authLogic.register(request));
    }

    @PostMapping("/login")
    public ApiResponse<AuthVO> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.ok(authLogic.login(request));
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout() {
        StpUtil.logout();
        return ApiResponse.ok();
    }

    @GetMapping("/me")
    public ApiResponse<UserInfoVO> me() {
        return ApiResponse.ok(authLogic.currentUser(StpUtil.getLoginIdAsLong()));
    }

    @PutMapping("/profile")
    public ApiResponse<UserInfoVO> updateProfile(@Valid @RequestBody ProfileUpdateRequest request) {
        return ApiResponse.ok(authLogic.updateProfile(StpUtil.getLoginIdAsLong(), request));
    }

    @PutMapping("/password")
    public ApiResponse<Void> changePassword(@Valid @RequestBody PasswordChangeRequest request) {
        authLogic.changePassword(StpUtil.getLoginIdAsLong(), request);
        return ApiResponse.ok();
    }
}
