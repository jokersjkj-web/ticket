package com.ticket.logic;

import cn.dev33.satoken.stp.StpUtil;
import com.ticket.common.BusinessException;
import com.ticket.dto.LoginRequest;
import com.ticket.dto.RegisterRequest;
import com.ticket.entity.SysUser;
import com.ticket.service.SysUserService;
import com.ticket.vo.AuthVO;
import com.ticket.vo.UserInfoVO;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class AuthLogic {

    private final SysUserService sysUserService;
    private final PasswordEncoder passwordEncoder;

    public AuthVO register(RegisterRequest request) {
        String username = request.getUsername().trim().toLowerCase();
        if (sysUserService.findByUsername(username) != null) {
            throw new BusinessException("该用户名已被注册");
        }

        LocalDateTime now = LocalDateTime.now();
        SysUser user = new SysUser();
        user.setUsername(username);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setNickname(StringUtils.hasText(request.getNickname()) ? request.getNickname().trim() : username);
        user.setCreatedAt(now);
        user.setUpdatedAt(now);
        sysUserService.save(user);

        StpUtil.login(user.getId());
        return new AuthVO(
                StpUtil.getTokenValue(),
                new UserInfoVO(user.getId(), user.getUsername(), user.getNickname())
        );
    }

    public AuthVO login(LoginRequest request) {
        String username = request.getUsername().trim().toLowerCase();
        SysUser user = sysUserService.findByUsername(username);
        if (user == null || !passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BusinessException("用户名或密码错误");
        }

        StpUtil.login(user.getId());
        return new AuthVO(
                StpUtil.getTokenValue(),
                new UserInfoVO(user.getId(), user.getUsername(), user.getNickname())
        );
    }

    public UserInfoVO currentUser(Long userId) {
        SysUser user = sysUserService.getById(userId);
        if (user == null) {
            throw new BusinessException(404, "用户不存在");
        }
        return new UserInfoVO(user.getId(), user.getUsername(), user.getNickname());
    }
}
