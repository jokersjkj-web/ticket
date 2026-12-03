package com.ticket.logic;

import cn.dev33.satoken.stp.StpUtil;
import com.ticket.common.BusinessException;
import com.ticket.dto.LoginRequest;
import com.ticket.dto.PasswordChangeRequest;
import com.ticket.dto.ProfileUpdateRequest;
import com.ticket.dto.RegisterRequest;
import com.ticket.entity.SysUser;
import com.ticket.entity.SysUserProfile;
import com.ticket.service.SysUserProfileService;
import com.ticket.service.SysUserService;
import com.ticket.vo.AuthVO;
import com.ticket.vo.UserInfoVO;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class AuthLogic {

    private final SysUserService sysUserService;
    private final SysUserProfileService sysUserProfileService;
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
        return new AuthVO(StpUtil.getTokenValue(), this.buildUserInfo(user, null));
    }

    public AuthVO login(LoginRequest request) {
        String username = request.getUsername().trim().toLowerCase();
        SysUser user = sysUserService.findByUsername(username);
        if (user == null || !passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BusinessException("用户名或密码错误");
        }

        StpUtil.login(user.getId());
        SysUserProfile profile = sysUserProfileService.findByUserId(user.getId());
        return new AuthVO(StpUtil.getTokenValue(), this.buildUserInfo(user, profile));
    }

    public UserInfoVO currentUser(Long userId) {
        SysUser user = sysUserService.getById(userId);
        if (user == null) {
            throw new BusinessException(404, "用户不存在");
        }
        SysUserProfile profile = sysUserProfileService.findByUserId(userId);
        return this.buildUserInfo(user, profile);
    }

    @Transactional(rollbackFor = Exception.class)
    public UserInfoVO updateProfile(Long userId, ProfileUpdateRequest request) {
        SysUser user = sysUserService.getById(userId);
        if (user == null) {
            throw new BusinessException(404, "用户不存在");
        }

        LocalDateTime now = LocalDateTime.now();
        user.setNickname(request.getNickname().trim());
        user.setUpdatedAt(now);
        sysUserService.updateById(user);

        SysUserProfile profile = sysUserProfileService.findByUserId(userId);
        if (profile == null) {
            profile = new SysUserProfile();
            profile.setUserId(userId);
            profile.setCreatedAt(now);
        }
        profile.setPhone(request.getPhone() == null ? "" : request.getPhone().trim());
        profile.setEmail(request.getEmail() == null ? "" : request.getEmail().trim());
        profile.setBio(request.getBio() == null ? "" : request.getBio().trim());
        profile.setUpdatedAt(now);
        sysUserProfileService.saveOrUpdate(profile);

        return this.buildUserInfo(user, profile);
    }

    @Transactional(rollbackFor = Exception.class)
    public void changePassword(Long userId, PasswordChangeRequest request) {
        SysUser user = sysUserService.getById(userId);
        if (user == null) {
            throw new BusinessException(404, "用户不存在");
        }
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new BusinessException("原密码不正确");
        }
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        user.setUpdatedAt(LocalDateTime.now());
        sysUserService.updateById(user);
    }

    private UserInfoVO buildUserInfo(SysUser user, SysUserProfile profile) {
        UserInfoVO vo = new UserInfoVO();
        vo.setId(user.getId());
        vo.setUsername(user.getUsername());
        vo.setNickname(user.getNickname());
        vo.setPhone(profile == null ? "" : profile.getPhone());
        vo.setEmail(profile == null ? "" : profile.getEmail());
        vo.setBio(profile == null ? "" : profile.getBio());
        vo.setCreatedAt(user.getCreatedAt());
        return vo;
    }
}
