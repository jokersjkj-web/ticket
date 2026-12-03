package com.ticket.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ticket.entity.SysUserProfile;
import com.ticket.mapper.SysUserProfileMapper;
import org.springframework.stereotype.Service;

@Service
public class SysUserProfileService extends ServiceImpl<SysUserProfileMapper, SysUserProfile> {

    public SysUserProfile findByUserId(Long userId) {
        return this.getOne(new LambdaQueryWrapper<SysUserProfile>()
                .eq(SysUserProfile::getUserId, userId)
                .last("LIMIT 1"));
    }
}
